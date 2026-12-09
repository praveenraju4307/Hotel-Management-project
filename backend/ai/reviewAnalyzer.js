/**
 * Aspect-Attributed Review Calibration Engine
 * Joins reviews with orders & order_items to isolate culinary drift
 * across Spice Calibration, Oil/Richness, Temperature/Freshness, and Service Speed.
 */

const ASPECT_LEXICON = {
  spice: {
    positive: ['balanced', 'authentic', 'flavorful', 'perfect spice', 'aromatic', 'flavourful', 'delicious', 'amazing', 'tasty', 'good', 'excellent', 'great', 'best'],
    negative: ['too spicy', 'very spicy', 'over spicy', 'burning', 'bland', 'less spicy', 'no spice', 'salty', 'too hot', 'mirch', 'teekha'],
  },
  oil: {
    positive: ['light', 'pure ghee', 'less oil', 'healthy', 'rich', 'creamy', 'buttery', 'smooth'],
    negative: ['oily', 'greasy', 'too much oil', 'heavy', 'too buttery', 'excess ghee', 'fatty'],
  },
  freshness: {
    positive: ['hot', 'fresh', 'crispy', 'crisp', 'warm', 'piping hot', 'soft', 'tender', 'melt'],
    negative: ['cold', 'lukewarm', 'soggy', 'stale', 'dry', 'hard', 'burnt', 'overcooked', 'undercooked'],
  },
  service: {
    positive: ['fast', 'quick', 'polite', 'robot', 'prompt', 'welcoming', 'clean', 'royal', 'friendly', 'hospitable'],
    negative: ['slow', 'late', 'delay', 'delayed', 'waiting', 'wait', 'rude', 'wrong order', 'cold arrival'],
  },
};

function scoreAspectFromText(text, fallbackRating, aspectKey) {
  const lower = (text || '').toLowerCase();
  const lex = ASPECT_LEXICON[aspectKey];
  if (!lex) return fallbackRating;

  let score = fallbackRating;
  let posHits = 0;
  let negHits = 0;

  for (const kw of lex.positive) {
    if (lower.includes(kw)) posHits++;
  }
  for (const kw of lex.negative) {
    if (lower.includes(kw)) negHits++;
  }

  if (negHits > 0) {
    score = Math.max(1.5, Math.min(score, 3.2 - (negHits - 1) * 0.5));
  } else if (posHits > 0) {
    score = Math.min(5.0, Math.max(score, 4.5 + Math.min(0.5, posHits * 0.2)));
  }
  return Number(score.toFixed(2));
}

function analyzeReviewsAndCalibration(db) {
  const reviews = db.prepare(`
    SELECT r.*, o.serving_agent, o.table_number, o.order_number
    FROM reviews r
    LEFT JOIN orders o ON r.order_id = o.id
    ORDER BY r.id DESC
  `).all();

  const chefs = db.prepare('SELECT * FROM chefs ORDER BY id ASC').all();
  const getOrderItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');

  if (reviews.length === 0) {
    return {
      totalReviews: 0,
      aspectScores: {
        spice: 4.9,
        oil: 4.8,
        freshness: 4.9,
        service: 4.9,
      },
      calibrationAlerts: [
        {
          id: 'baseline-ready',
          severity: 'ok',
          chefName: 'All Kitchen Stations',
          aspect: 'System Ready',
          title: 'Kitchen Calibration Baseline Active',
          detail: 'Submit guest ratings on delivered orders to detect real-time spice, oil, or temperature drift.',
        },
      ],
      chefPerformance: chefs.map(c => ({
        chef_id: c.id,
        name: c.name,
        avgRating: Number((c.rating || 4.9).toFixed(2)),
        reviewCount: 0,
        spiceDriftCount: 0,
        status: 'Calibrated',
      })),
      recentAnalyzedReviews: [],
    };
  }

  let spiceSum = 0;
  let oilSum = 0;
  let freshSum = 0;
  let serviceSum = 0;

  const chefBuckets = new Map();
  for (const c of chefs) {
    chefBuckets.set(c.name, {
      chef_id: c.id,
      name: c.name,
      ratings: [],
      spiceWarnings: [],
      oilWarnings: [],
      freshnessWarnings: [],
    });
  }

  const recentAnalyzedReviews = [];

  for (const rev of reviews) {
    const comment = rev.comment || '';
    const foodR = Number(rev.food_rating) || 5;
    const hospR = Number(rev.hospitality_rating) || 5;
    const chefR = Number(rev.chef_rating) || 5;

    const spiceScore = scoreAspectFromText(comment, foodR, 'spice');
    const oilScore = scoreAspectFromText(comment, foodR, 'oil');
    const freshScore = scoreAspectFromText(comment, foodR, 'freshness');
    const serviceScore = scoreAspectFromText(comment, hospR, 'service');

    spiceSum += spiceScore;
    oilSum += oilScore;
    freshSum += freshScore;
    serviceSum += serviceScore;

    const items = rev.order_id ? getOrderItems.all(rev.order_id) : [];
    const lower = comment.toLowerCase();

    const detectedAspects = [];
    if (spiceScore < 3.8 || ASPECT_LEXICON.spice.negative.some(k => lower.includes(k))) {
      detectedAspects.push({ aspect: 'Spice Drift', sentiment: 'warning' });
    } else if (ASPECT_LEXICON.spice.positive.some(k => lower.includes(k))) {
      detectedAspects.push({ aspect: 'Spice Balance', sentiment: 'positive' });
    }
    if (oilScore < 3.8 || ASPECT_LEXICON.oil.negative.some(k => lower.includes(k))) {
      detectedAspects.push({ aspect: 'Excess Richness/Oil', sentiment: 'warning' });
    }
    if (freshScore < 3.8 || ASPECT_LEXICON.freshness.negative.some(k => lower.includes(k))) {
      detectedAspects.push({ aspect: 'Temp / Texture Alert', sentiment: 'warning' });
    }
    if (serviceScore < 3.8 || ASPECT_LEXICON.service.negative.some(k => lower.includes(k))) {
      detectedAspects.push({ aspect: 'Delivery Speed Alert', sentiment: 'warning' });
    }

    // Attribute issues to chefs in the order items (or rev.chef_name)
    const targetChefs = new Set();
    for (const it of items) {
      if (it.chef_name) targetChefs.add(it.chef_name);
    }
    if (targetChefs.size === 0 && rev.chef_name) {
      targetChefs.add(rev.chef_name);
    }

    for (const cName of targetChefs) {
      if (!chefBuckets.has(cName)) {
        chefBuckets.set(cName, {
          chef_id: null,
          name: cName,
          ratings: [],
          spiceWarnings: [],
          oilWarnings: [],
          freshnessWarnings: [],
        });
      }
      const bucket = chefBuckets.get(cName);
      bucket.ratings.push(chefR);

      if (spiceScore < 3.8 || ASPECT_LEXICON.spice.negative.some(k => lower.includes(k))) {
        const matchedItem = items.find(i => i.chef_name === cName) || items[0];
        bucket.spiceWarnings.push(matchedItem ? `${matchedItem.spice_level} ${matchedItem.item_name}` : 'Seasoning calibration');
      }
      if (oilScore < 3.8 || ASPECT_LEXICON.oil.negative.some(k => lower.includes(k))) {
        bucket.oilWarnings.push('Ghee / oil richness');
      }
      if (freshScore < 3.8 || ASPECT_LEXICON.freshness.negative.some(k => lower.includes(k))) {
        bucket.freshnessWarnings.push('Plating temperature / crispness');
      }
    }

    if (recentAnalyzedReviews.length < 6) {
      recentAnalyzedReviews.push({
        id: rev.id,
        customer_name: rev.customer_name,
        chef_name: rev.chef_name,
        order_number: rev.order_number,
        food_rating: foodR,
        comment,
        aspects: detectedAspects,
      });
    }
  }

  const n = reviews.length;
  const aspectScores = {
    spice: Number((spiceSum / n).toFixed(2)),
    oil: Number((oilSum / n).toFixed(2)),
    freshness: Number((freshSum / n).toFixed(2)),
    service: Number((serviceSum / n).toFixed(2)),
  };

  const calibrationAlerts = [];
  const chefPerformance = [];

  for (const [, bucket] of chefBuckets.entries()) {
    const count = bucket.ratings.length;
    const avg = count > 0
      ? Number((bucket.ratings.reduce((a, b) => a + b, 0) / count).toFixed(2))
      : 4.9;

    let status = 'Calibrated';
    if (bucket.spiceWarnings.length > 0) {
      status = 'Needs Spice Calibration';
      calibrationAlerts.push({
        id: `spice-${bucket.name}`,
        severity: 'high',
        chefName: bucket.name,
        aspect: 'Spice Calibration',
        title: `${bucket.name}: Spice Calibration Drift`,
        detail: `${bucket.spiceWarnings.length} review(s) flagged heat imbalance on ${bucket.spiceWarnings[0]}. Recommend adjusting chili ladle portioning.`,
      });
    }
    if (bucket.oilWarnings.length > 0) {
      status = status === 'Calibrated' ? 'Check Richness' : status;
      calibrationAlerts.push({
        id: `oil-${bucket.name}`,
        severity: 'medium',
        chefName: bucket.name,
        aspect: 'Ghee & Richness',
        title: `${bucket.name}: Richness / Oil Feedback`,
        detail: `Guests noted excess richness/oil (${bucket.oilWarnings.length} mention). Auto-suggest "Less Oil" finish for heavy gravies.`,
      });
    }
    if (bucket.freshnessWarnings.length > 0) {
      calibrationAlerts.push({
        id: `fresh-${bucket.name}`,
        severity: 'medium',
        chefName: bucket.name,
        aspect: 'Thermal Hold',
        title: `${bucket.name}: Plating Temp / Crispness Alert`,
        detail: `Thermal decay noticed during pass handoff. Enable AI Smart Batching in KDS to synchronize fire offsets.`,
      });
    }

    chefPerformance.push({
      chef_id: bucket.chef_id,
      name: bucket.name,
      avgRating: avg,
      reviewCount: count,
      spiceDriftCount: bucket.spiceWarnings.length,
      status,
    });
  }

  if (aspectScores.service < 4.0) {
    calibrationAlerts.push({
      id: 'service-latency',
      severity: 'medium',
      chefName: 'Serving Fleet (Robot / Waitstaff)',
      aspect: 'Dispatch Speed',
      title: 'Serving Turnaround Alert',
      detail: `Service aspect score dipped to ${aspectScores.service}/5. Switch Banquet/Garden tables to Royal Waitstaff priority.`,
    });
  }

  if (calibrationAlerts.length === 0) {
    calibrationAlerts.push({
      id: 'all-calibrated',
      severity: 'ok',
      chefName: 'All Master Chefs',
      aspect: 'Optimal Quality',
      title: 'All Kitchen Stations Well-Calibrated',
      detail: `Analyzed ${n} verified guest review(s). Spice (${aspectScores.spice}★), Freshness (${aspectScores.freshness}★), and Service (${aspectScores.service}★) are within target range.`,
    });
  }

  return {
    totalReviews: n,
    aspectScores,
    calibrationAlerts,
    chefPerformance,
    recentAnalyzedReviews,
  };
}

module.exports = { analyzeReviewsAndCalibration };
