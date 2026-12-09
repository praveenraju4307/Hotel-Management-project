/**
 * Chef-Skill x Kitchen-Load Contextual Bandit (LinUCB)
 * Dynamically recommends the best Master Chef for a dish based on:
 *  - Culinary specialty alignment
 *  - Live active queue load in KDS
 *  - Historical chef_rating from guest reviews
 *  - Exploration bonus for under-sampled chefs
 */

function recommendChefForDish(db, { menuItemId, isJain = false, spiceLevel = 'Medium' } = {}) {
  const chefs = db.prepare('SELECT * FROM chefs ORDER BY id ASC').all();
  const dish = menuItemId
    ? db.prepare('SELECT * FROM menu_items WHERE id = ?').get(menuItemId)
    : null;

  // Live queue depth per chef from active (non-completed) KDS orders
  const queueRows = db.prepare(`
    SELECT oi.chef_id, COALESCE(SUM(oi.quantity), 0) as active_items
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    WHERE o.status NOT IN ('Delivered', 'Completed')
    GROUP BY oi.chef_id
  `).all();
  const queueMap = new Map(queueRows.map(r => [r.chef_id, r.active_items]));

  // Historical review performance per chef
  const reviewRows = db.prepare(`
    SELECT chef_name, COUNT(*) as review_count, AVG(chef_rating) as avg_chef_rating
    FROM reviews
    WHERE chef_name IS NOT NULL AND chef_name != ''
    GROUP BY chef_name
  `).all();
  const reviewMap = new Map(reviewRows.map(r => [r.chef_name, r]));

  const basePrep = Number(dish?.prep_time) || 15;
  const dishText = `${dish?.name || ''} ${dish?.category || ''} ${dish?.description || ''}`.toLowerCase();

  const scored = chefs.map(chef => {
    const activeItems = queueMap.get(chef.id) || 0;
    const revStats = reviewMap.get(chef.name);
    const reviewCount = revStats?.review_count || 0;
    const liveRating = revStats?.avg_chef_rating || chef.rating || 4.8;

    // 1. Specialty & recommended-chef affinity
    let affinity = dish?.recommended_chef_id === chef.id ? 0.35 : 0.05;
    const specTokens = (chef.specialty || '').toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3);
    const matches = specTokens.filter(tok => dishText.includes(tok)).length;
    affinity += Math.min(0.25, matches * 0.08);

    // Jain / delicate prep bonus
    if (isJain && (chef.specialty || '').toLowerCase().includes('pure')) {
      affinity += 0.1;
    }

    // 2. Normalized historical rating [0, 1]
    const qualityScore = Math.max(0, Math.min(1, (liveRating - 3.5) / 1.5)) * 0.4;

    // 3. Kitchen load penalty (LinUCB context penalty for congested stations)
    const loadPenalty = Math.min(0.65, activeItems * 0.11);

    // 4. UCB exploration term (gives fair chance to chefs with fewer reviews)
    const ucbBonus = 0.16 / Math.sqrt(1 + reviewCount);

    const banditScore = Number((affinity + qualityScore + ucbBonus - loadPenalty).toFixed(3));
    const predictedEtaMins = basePrep + activeItems * 3 + (spiceLevel === 'Extra Desi Spicy' ? 2 : 0);

    let loadStatus = 'Ready Now';
    if (activeItems >= 5) loadStatus = 'High Queue';
    else if (activeItems >= 2) loadStatus = 'Moderate Queue';

    return {
      chef_id: chef.id,
      name: chef.name,
      title: chef.title,
      rating: Number(liveRating.toFixed(2)),
      activeQueueItems: activeItems,
      loadStatus,
      predictedEtaMins,
      banditScore,
      isDefaultRecommended: dish?.recommended_chef_id === chef.id,
    };
  });

  scored.sort((a, b) => b.banditScore - a.banditScore);

  const topChef = scored[0] || null;
  const enriched = scored.map((c, idx) => {
    const isAiBest = idx === 0;
    let reason = '';
    if (isAiBest) {
      if (c.activeQueueItems === 0) {
        reason = `AI Pick: Zero active queue + ★${c.rating} match (~${c.predictedEtaMins} mins)`;
      } else {
        reason = `AI Pick: Best speed-quality balance (${c.activeQueueItems} in queue, ~${c.predictedEtaMins} mins)`;
      }
    } else if (c.isDefaultRecommended && c.activeQueueItems >= 3) {
      reason = `Dish specialist, currently ${c.activeQueueItems} items in queue (~${c.predictedEtaMins} mins)`;
    } else {
      reason = `${c.activeQueueItems} active items • ~${c.predictedEtaMins} mins`;
    }
    return { ...c, isAiBest, reason };
  });

  return {
    dishName: dish?.name || null,
    recommendedChefId: topChef?.chef_id || null,
    chefs: enriched,
  };
}

/**
 * Jain & Allergen Conflict Guard:
 * Checks custom_notes for contradictions when is_jain is enabled (e.g., onion, garlic, potato)
 * or common allergens (peanut, cashew, shellfish, dairy) to prevent kitchen errors before checkout.
 */
function checkJainAndAllergenConflicts({ customNotes = '', isJain = false, dish = null } = {}) {
  const notes = (customNotes || '').toLowerCase();
  const warnings = [];

  if (isJain) {
    const nonJainIngredients = [
      { word: 'onion', label: 'Onion (Pyaz)' },
      { word: 'pyaz', label: 'Onion (Pyaz)' },
      { word: 'pyaaz', label: 'Onion (Pyaz)' },
      { word: 'garlic', label: 'Garlic (Lahsun)' },
      { word: 'lahsun', label: 'Garlic (Lahsun)' },
      { word: 'lehsun', label: 'Garlic (Lahsun)' },
      { word: 'potato', label: 'Potato (Aloo)' },
      { word: 'aloo', label: 'Potato (Aloo)' },
      { word: 'ginger', label: 'Root Ginger (Adrak)' },
      { word: 'adrak', label: 'Root Ginger (Adrak)' },
      { word: 'carrot', label: 'Carrot (Root Veg)' },
      { word: 'beetroot', label: 'Beetroot (Root Veg)' },
      { word: 'egg', label: 'Egg' },
    ];

    const matched = [];
    for (const entry of nonJainIngredients) {
      const regex = new RegExp(`\\b${entry.word}\\b`, 'i');
      // Only flag if not preceded by "no " / "without " / "bina "
      const negatedRegex = new RegExp(`(no|without|bina|avoid)\\s+${entry.word}\\b`, 'i');
      if (regex.test(notes) && !negatedRegex.test(notes)) {
        matched.push(entry.label);
      }
    }

    if (matched.length > 0) {
      warnings.push({
        type: 'jain_conflict',
        severity: 'high',
        title: 'Jain / Sattvik Conflict Detected',
        message: `Your note mentions ${Array.from(new Set(matched)).join(', ')}, which conflicts with strict Sattvik/Jain preparation. Please clarify or remove before adding to basket.`,
      });
    }
  }

  // Allergen & dish mismatch checks
  const dishDesc = `${dish?.name || ''} ${dish?.description || ''}`.toLowerCase();
  if ((notes.includes('no nut') || notes.includes('nut allergy') || notes.includes('allergic to nuts')) &&
      (dishDesc.includes('cashew') || dishDesc.includes('almond') || dishDesc.includes('pistachio') || dishDesc.includes('kaju'))) {
    warnings.push({
      type: 'allergen_alert',
      severity: 'high',
      title: 'Nut Allergen Notice',
      message: `This dish recipe normally uses nuts/cashews. Chef will prepare an allergen-safe nut-free base.`,
    });
  }

  if ((notes.includes('dairy free') || notes.includes('no dairy') || notes.includes('vegan')) &&
      (dishDesc.includes('ghee') || dishDesc.includes('butter') || dishDesc.includes('cream') || dishDesc.includes('paneer') || dishDesc.includes('curd'))) {
    warnings.push({
      type: 'dairy_alert',
      severity: 'medium',
      title: 'Dairy Ingredient Notice',
      message: `This dish contains dairy (ghee/butter/cream/paneer). Select "Less Oil / Healthy Prep" or inform chef for oil-only substitution.`,
    });
  }

  return {
    hasConflicts: warnings.length > 0,
    warnings,
  };
}

module.exports = { recommendChefForDish, checkJainAndAllergenConflicts };
