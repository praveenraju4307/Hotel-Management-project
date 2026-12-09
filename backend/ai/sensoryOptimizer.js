/**
 * Sensory Equilibrium Basket Optimizer (5D Culinary Vector Engine)
 * Replaces static Apriori market-basket rules with live sensory balance math
 * driven by dish profiles + CustomizeModal selections (spice, oil, Jain).
 */

function clamp01(val) {
  return Math.max(0, Math.min(1, val));
}

function roundPct(val) {
  return Math.round(clamp01(val) * 100);
}

/**
 * Infer a 5D sensory vector [heat, richness, cooling, texture, satiety] in [0, 1]
 * from a menu_items row, or parse its stored sensory_profile JSON if present.
 */
function inferSensoryVector(dish) {
  if (dish.sensory_profile) {
    try {
      const parsed = typeof dish.sensory_profile === 'string'
        ? JSON.parse(dish.sensory_profile)
        : dish.sensory_profile;
      if (Array.isArray(parsed) && parsed.length === 5) {
        return parsed.map(v => clamp01(Number(v) || 0));
      }
    } catch (_) {
      // Fallback to rule-based inference below
    }
  }

  const name = (dish.name || '').toLowerCase();
  const cat = (dish.category || '').toLowerCase();
  const desc = (dish.description || '').toLowerCase();
  const spice = (dish.spice_default || 'Medium').toLowerCase();

  let heat = spice === 'extra desi spicy' ? 0.9
    : spice === 'spicy' ? 0.75
    : spice === 'mild' ? 0.2
    : 0.5;
  let richness = 0.5;
  let cooling = 0.2;
  let texture = 0.45;
  let satiety = 0.55;

  if (cat.includes('sweets') || cat.includes('drinks') || cat.includes('dessert') || cat.includes('beverage')) {
    heat = 0.05;
    richness = name.includes('lassi') || name.includes('butter') || name.includes('coffee') ? 0.45 : 0.65;
    cooling = name.includes('coffee') || name.includes('chai') ? 0.65 : 0.95;
    texture = name.includes('tukda') || name.includes('kulfi') || name.includes('crispy') ? 0.65 : 0.25;
    satiety = 0.35;
  } else if (cat.includes('thali') || cat.includes('meals')) {
    richness = 0.65;
    cooling = 0.6;
    texture = 0.65;
    satiety = 0.95;
  } else if (cat.includes('dosa') || name.includes('dosa') || name.includes('vada') || name.includes('idli')) {
    richness = name.includes('ghee') || name.includes('butter') ? 0.6 : 0.35;
    cooling = name.includes('curd') || name.includes('raita') || desc.includes('coconut') ? 0.5 : 0.3;
    texture = name.includes('idli') ? 0.35 : 0.85;
    satiety = 0.6;
  } else if (cat.includes('seafood') || cat.includes('sea food') || name.includes('prawn') || name.includes('salmon') || name.includes('lobster')) {
    richness = desc.includes('butter') || desc.includes('cream') || desc.includes('coconut') ? 0.65 : 0.4;
    cooling = desc.includes('lemon') || desc.includes('citrus') || desc.includes('herb') ? 0.5 : 0.25;
    texture = desc.includes('grill') || desc.includes('fry') || desc.includes('roast') || desc.includes('crispy') ? 0.8 : 0.45;
    satiety = 0.55;
  } else if (name.includes('biryani') || name.includes('pulao') || name.includes('khichdi')) {
    richness = 0.72;
    cooling = desc.includes('raita') || desc.includes('rose') ? 0.35 : 0.15;
    texture = 0.45;
    satiety = 0.88;
  } else if (name.includes('naan') || name.includes('roti') || name.includes('paratha') || name.includes('kulcha')) {
    heat = 0.12;
    richness = name.includes('butter') || name.includes('ghee') ? 0.6 : 0.35;
    cooling = 0.25;
    texture = 0.75;
    satiety = 0.65;
  } else if (name.includes('kebab') || name.includes('tikka') || name.includes('tandoori')) {
    richness = name.includes('malai') ? 0.7 : 0.42;
    cooling = name.includes('dahi') || desc.includes('yogurt') || desc.includes('mint') ? 0.45 : 0.2;
    texture = 0.85;
    satiety = 0.45;
  } else if (name.includes('dal') || name.includes('curry') || name.includes('paneer') || name.includes('chicken') || name.includes('mutton') || name.includes('gosht')) {
    richness = name.includes('makhani') || name.includes('butter') || name.includes('lababdar') || name.includes('korma') ? 0.85 : 0.65;
    cooling = 0.15;
    texture = 0.25;
    satiety = 0.75;
  }

  if (desc.includes('yogurt') || desc.includes('curd') || desc.includes('mint') || desc.includes('raita') || desc.includes('lemon')) {
    cooling = clamp01(cooling + 0.2);
  }
  if (desc.includes('ghee') || desc.includes('butter') || desc.includes('cream') || desc.includes('cashew')) {
    richness = clamp01(richness + 0.12);
  }

  return [
    Number(clamp01(heat).toFixed(2)),
    Number(clamp01(richness).toFixed(2)),
    Number(clamp01(cooling).toFixed(2)),
    Number(clamp01(texture).toFixed(2)),
    Number(clamp01(satiety).toFixed(2)),
  ];
}

/**
 * Apply live user customizations from CustomizeModal onto a dish's base sensory vector.
 */
function applyCustomizations(baseVec, { spice_level, oil_level } = {}) {
  let [h, r, c, t, s] = baseVec;

  const spice = (spice_level || 'Medium').toLowerCase();
  if (spice.includes('mild')) h -= 0.25;
  else if (spice.includes('extra')) h += 0.35;
  else if (spice.includes('spicy')) h += 0.2;

  const oil = (oil_level || '').toLowerCase();
  if (oil.includes('less oil') || oil.includes('healthy')) {
    r -= 0.25;
    c += 0.08;
  } else if (oil.includes('standard') || oil.includes('ghee') || oil.includes('butter')) {
    r += 0.15;
  } else if (oil.includes('crispy') || oil.includes('charred')) {
    t += 0.25;
    r += 0.05;
  }

  return [clamp01(h), clamp01(r), clamp01(c), clamp01(t), clamp01(s)];
}

function euclideanDist(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

function computeWeightedMean(itemsWithVecs) {
  const sum = [0, 0, 0, 0, 0];
  let totalQty = 0;
  for (const entry of itemsWithVecs) {
    const q = Math.max(1, Number(entry.quantity) || 1);
    totalQty += q;
    for (let i = 0; i < 5; i++) {
      sum[i] += entry.vec[i] * q;
    }
  }
  if (totalQty === 0) return [0, 0, 0, 0, 0];
  return sum.map(v => v / totalQty);
}

function isBeverageOrSweet(dish) {
  const cat = (dish.category || '').toLowerCase();
  const name = (dish.name || '').toLowerCase();
  return cat.includes('sweets') || cat.includes('drinks') || name.includes('lassi') || name.includes('coffee') || name.includes('kulfi') || name.includes('tukda');
}

function isThaliOrFullMeal(dish) {
  const cat = (dish.category || '').toLowerCase();
  const name = (dish.name || '').toLowerCase();
  return cat.includes('thali') || name.includes('thali') || name.includes('meals');
}

function isBreadOrCarrier(dish) {
  const name = (dish.name || '').toLowerCase();
  return name.includes('naan') || name.includes('roti') || name.includes('paratha') || name.includes('rice') || name.includes('appam') || name.includes('dosa');
}

/**
 * Recommend Smart Delivery Robot vs Royal Waitstaff based on table pavilion,
 * active robot traffic, and order fragility/weight.
 */
function recommendServingCarrier(db, cartItems, selectedTable) {
  const totalUnits = cartItems.reduce((acc, i) => acc + (Number(i.quantity) || 1), 0);
  const servingRobotsBusy = db.prepare(
    "SELECT COUNT(*) as c FROM orders WHERE status = 'Serving' AND serving_agent LIKE '%Robot%'"
  ).get().c;

  let tableInfo = null;
  if (selectedTable) {
    tableInfo = db.prepare('SELECT section, capacity FROM dining_tables WHERE table_number = ?').get(selectedTable);
  }

  const section = (tableInfo?.section || '').toLowerCase();
  const isOutdoorOrBanquet = section.includes('garden') || section.includes('terrace') || section.includes('banquet');
  const liquidOrHeavyCount = cartItems.filter(i => {
    const n = (i.name || '').toLowerCase();
    return n.includes('curry') || n.includes('dal') || n.includes('thali') || n.includes('lassi') || n.includes('soup') || n.includes('sizzler') || n.includes('rogan');
  }).length;

  let robotScore = 0.72;
  const reasons = [];

  if (totalUnits >= 5 || liquidOrHeavyCount >= 2) {
    robotScore -= 0.28;
    reasons.push(`${totalUnits} items (${liquidOrHeavyCount} delicate/gravy dishes) need steady table-side plating`);
  }
  if (isOutdoorOrBanquet) {
    robotScore -= 0.22;
    reasons.push(`${tableInfo.section} pavilion terrain favors personal staff navigation`);
  }
  if (servingRobotsBusy >= 2) {
    robotScore -= 0.25;
    reasons.push(`${servingRobotsBusy} delivery robots currently en route`);
  }

  if (robotScore >= 0.5) {
    return {
      recommended: 'Smart Delivery Robot 🤖',
      confidence: Math.round(robotScore * 100),
      reason: reasons[0] || `Clear indoor route & compact tray load (${totalUnits} items) — Robot Express saves ~3 mins`,
    };
  }

  return {
    recommended: 'Royal Waitstaff 🤵',
    confidence: Math.round((1 - robotScore) * 100),
    reason: reasons.join(' • '),
  };
}

/**
 * Main Sensory Equilibrium Basket Optimizer.
 */
function analyzeAndOptimizeBasket(db, cartItems = [], selectedTable = null) {
  const allMenu = db.prepare(`
    SELECT m.*, c.name as chef_name
    FROM menu_items m
    LEFT JOIN chefs c ON m.recommended_chef_id = c.id
  `).all();

  const menuById = new Map(allMenu.map(m => [m.id, m]));

  // Equilibrium target centroid for a balanced royal Indian meal
  const TARGET = [0.45, 0.50, 0.55, 0.55, 0.68];
  const MAX_DIST = Math.sqrt(5);

  if (!cartItems || cartItems.length === 0) {
    return {
      empty: true,
      harmonyScore: 0,
      basketProfile: { heat: 0, richness: 0, cooling: 0, texture: 0, satiety: 0 },
      diagnosis: 'Add your first dish to activate the 5D Sensory Equilibrium Optimizer.',
      dietaryLocks: { strictJain: false, strictVeg: false },
      recommendations: [],
      carrierRecommendation: null,
    };
  }

  const basketVecs = cartItems.map(item => {
    const dbItem = menuById.get(item.menu_item_id) || item;
    const base = inferSensoryVector(dbItem);
    const vec = applyCustomizations(base, item);
    return { item, dbItem, quantity: item.quantity || 1, vec };
  });

  const B = computeWeightedMean(basketVecs);
  const currentDist = euclideanDist(B, TARGET);
  const harmonyScore = Math.max(15, Math.min(99, Math.round((1 - currentDist / 1.15) * 100)));

  const D = TARGET.map((t, idx) => t - B[idx]);
  const strictJain = cartItems.some(i => Boolean(i.is_jain));
  const strictVeg = basketVecs.every(entry => Number(entry.dbItem?.is_veg ?? entry.item.is_veg ?? 1) === 1);

  const basketIds = new Set(cartItems.map(i => i.menu_item_id));
  const totalQty = basketVecs.reduce((a, b) => a + (Number(b.quantity) || 1), 0);
  const hasBeverageOrDessert = basketVecs.some(e => isBeverageOrSweet(e.dbItem));
  const hasCarrier = basketVecs.some(e => isBreadOrCarrier(e.dbItem));
  const hasOnlyDrinks = basketVecs.every(e => isBeverageOrSweet(e.dbItem));
  const hasThali = basketVecs.some(e => isThaliOrFullMeal(e.dbItem));

  // Build readable culinary diagnosis
  const diagnosisParts = [];
  if (B[0] >= 0.7) diagnosisParts.push(`High Spice Heat (${roundPct(B[0])}%)`);
  else if (B[0] <= 0.2 && !hasOnlyDrinks) diagnosisParts.push('Mild Palate');

  if (B[1] >= 0.72) diagnosisParts.push(`High Ghee/Richness (${roundPct(B[1])}%)`);
  if (B[2] <= 0.3 && !hasBeverageOrDessert) diagnosisParts.push('Needs Cooling Balance');
  if (B[3] <= 0.35) diagnosisParts.push('Needs Crisp Texture');

  const diagnosis = diagnosisParts.length > 0
    ? `${diagnosisParts.join(' • ')}`
    : 'Well-balanced meal profile — light finishing pairing suggested.';

  // Score candidate dishes (simulating both default and AI-tuned customizations)
  const candidates = [];
  for (const dish of allMenu) {
    if (basketIds.has(dish.id)) continue;
    if (strictVeg && dish.is_veg !== 1) continue;
    if (strictJain && dish.is_jain_possible !== 1) continue;
    if (isThaliOrFullMeal(dish)) continue; // Don't upsell a full Thali as a side balancer
    if (hasOnlyDrinks && !isBreadOrCarrier(dish) && isBeverageOrSweet(dish)) continue;

    const baseVec = inferSensoryVector(dish);

    // Choose optimal customization based on deficiency vector D
    const suggestedSpice = D[0] < -0.15 ? 'Mild' : D[0] > 0.2 ? 'Spicy' : (dish.spice_default || 'Medium');
    const suggestedOil = D[1] < -0.15
      ? 'Less Oil / Healthy Prep'
      : D[3] > 0.2
      ? 'Extra Crispy / Charred Tandoori'
      : 'Standard (Pure Ghee & Butter)';

    const tunedVec = applyCustomizations(baseVec, {
      spice_level: suggestedSpice,
      oil_level: suggestedOil,
    });

    // Simulate adding 1 unit of candidate to basket
    const newMean = B.map((bVal, idx) => (bVal * totalQty + tunedVec[idx]) / (totalQty + 1));
    const newDist = euclideanDist(newMean, TARGET);
    const distGain = currentDist - newDist;

    let courseBonus = 0;
    const reasons = [];
    if (!hasBeverageOrDessert && isBeverageOrSweet(dish) && B[0] >= 0.55) {
      courseBonus += 0.14;
      reasons.push(`cools ${roundPct(B[0])}% spice heat`);
    } else if (!hasCarrier && !hasThali && isBreadOrCarrier(dish) && !hasOnlyDrinks) {
      courseBonus += 0.12;
      reasons.push('completes curry/main pairing');
    } else if (D[2] > 0.2 && tunedVec[2] >= 0.7) {
      reasons.push('restores cooling & freshness');
    } else if (D[3] > 0.15 && tunedVec[3] >= 0.7) {
      reasons.push('adds crisp texture contrast');
    }

    if (D[1] < -0.15 && suggestedOil.includes('Less Oil')) {
      reasons.push('auto-set to Less Oil');
    }
    if (D[0] < -0.15 && suggestedSpice === 'Mild' && !isBeverageOrSweet(dish)) {
      reasons.push('auto-tuned Mild');
    }

    const totalScore = distGain + courseBonus;
    const newHarmonyScore = Math.max(harmonyScore, Math.min(99, Math.round((1 - newDist / 1.15) * 100)));

    candidates.push({
      score: totalScore,
      harmonyGain: Math.max(1, newHarmonyScore - harmonyScore),
      newHarmonyScore,
      reason: reasons.length > 0
        ? `Balances your basket: ${reasons.join(', ')}.`
        : 'Improves 5D sensory harmony across spice, richness & texture.',
      suggestedCustomization: {
        spice_level: isBeverageOrSweet(dish) ? 'Mild' : suggestedSpice,
        oil_level: isBeverageOrSweet(dish) ? 'Standard (Pure Ghee & Butter)' : suggestedOil,
        is_jain: strictJain && dish.is_jain_possible === 1,
      },
      item: {
        id: dish.id,
        name: dish.name,
        category: dish.category,
        price: dish.price,
        image_url: dish.image_url,
        is_veg: dish.is_veg,
        is_jain_possible: dish.is_jain_possible,
        chef_id: dish.recommended_chef_id || 1,
        chef_name: dish.chef_name || 'Grand Master Chef',
      },
    });
  }

  candidates.sort((a, b) => b.score - a.score);

  return {
    empty: false,
    harmonyScore,
    basketProfile: {
      heat: roundPct(B[0]),
      richness: roundPct(B[1]),
      cooling: roundPct(B[2]),
      texture: roundPct(B[3]),
      satiety: roundPct(B[4]),
    },
    deficiency: {
      heat: Number(D[0].toFixed(2)),
      richness: Number(D[1].toFixed(2)),
      cooling: Number(D[2].toFixed(2)),
      texture: Number(D[3].toFixed(2)),
      satiety: Number(D[4].toFixed(2)),
    },
    diagnosis,
    dietaryLocks: { strictJain, strictVeg },
    recommendations: candidates.slice(0, 2),
    carrierRecommendation: recommendServingCarrier(db, cartItems, selectedTable),
  };
}

module.exports = {
  inferSensoryVector,
  applyCustomizations,
  analyzeAndOptimizeBasket,
};
