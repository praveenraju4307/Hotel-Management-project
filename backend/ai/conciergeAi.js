/**
 * Hospitality Concierge & Intent AI Engine
 * 1. Smart Intent & Hinglish Menu Search
 * 2. Table Packing & Turn-Time Optimizer
 * 3. Stay-to-Dining Room Concierge Bundles
 */

const HINGLISH_SYNONYMS = {
  teekha: ['spicy', 'extra desi spicy', 'chili', 'chilli', 'pepper', 'vindaloo', 'chettinad', 'angaara'],
  tikha: ['spicy', 'extra desi spicy', 'chili', 'pepper'],
  masaledar: ['spicy', 'masala', 'curry', 'chettinad', 'rogan'],
  mirchi: ['spicy', 'chili', 'chilli'],
  halka: ['mild', 'light', 'idli', 'khichdi', 'curd', 'lassi', 'steam', 'clear'],
  light: ['mild', 'idli', 'dosa', 'curd', 'lassi', 'lemon', 'herb', 'steamed', 'grilled'],
  meetha: ['sweet', 'dessert', 'kulfi', 'tukda', 'jamun', 'payasam', 'halwa', 'phirni', 'mishti', 'sweets'],
  mithai: ['sweet', 'kulfi', 'tukda', 'jamun', 'payasam', 'sweets'],
  thanda: ['lassi', 'cold', 'kulfi', 'falooda', 'drink', 'ice'],
  machli: ['fish', 'salmon', 'pomfret', 'sea bass', 'hilsa', 'bhetki', 'tuna', 'cod', 'seafood'],
  jhinga: ['prawn', 'prawns', 'shrimp', 'scampi', 'lobster', 'crab'],
  samundari: ['seafood', 'sea food', 'prawn', 'fish', 'lobster', 'calamari', 'crab'],
  seafood: ['seafood', 'sea food', 'prawn', 'fish', 'salmon', 'lobster', 'calamari', 'crab', 'paella', 'scampi'],
  murgh: ['chicken', 'murgh', 'tikka', 'butter chicken'],
  gosht: ['mutton', 'lamb', 'gosht', 'rogan josh'],
  chawal: ['biryani', 'rice', 'pulao', 'meals', 'paella', 'risotto'],
  roti: ['naan', 'roti', 'paratha', 'kulcha', 'appam'],
  nashta: ['dosa', 'idli', 'vada', 'uttapam', 'coffee', 'chai', 'poha', 'dhokla'],
  chai: ['chai', 'coffee', 'tea'],
  sattvik: ['jain', 'paneer', 'dal', 'curd', 'idli', 'meals', 'thali'],
};

const STOP_WORDS = new Set([
  'i', 'want', 'show', 'me', 'find', 'give', 'some', 'any', 'food', 'dish', 'dishes',
  'under', 'below', 'less', 'than', 'within', 'rs', 'inr', 'rupees', 'for', 'with', 'in', 'and', 'or', 'please', 'ka', 'ke', 'ki', 'wala', 'chahiye', 'khana',
]);

function smartMenuSearch(db, rawQuery = '', vegOnly = false) {
  const q = (rawQuery || '').trim().toLowerCase();
  const allDishes = db.prepare(`
    SELECT m.*, c.name as chef_name, c.specialty as chef_specialty
    FROM menu_items m
    LEFT JOIN chefs c ON m.recommended_chef_id = c.id
    ORDER BY m.category, m.id
  `).all();

  if (!q) {
    const base = vegOnly ? allDishes.filter(d => d.is_veg === 1) : allDishes;
    return {
      query: rawQuery,
      detectedIntents: [],
      results: base.map(d => ({ ...d, aiMatchReason: null })),
    };
  }

  const intents = [];
  let maxPrice = null;
  let minPrice = null;
  let requireJain = false;
  let requireVeg = Boolean(vegOnly);
  let requireNonVeg = false;
  let preferMild = false;
  let preferSpicy = false;
  let preferLight = false;

  // Budget parsing: "under 400", "below 500", "< 350", "Rs 300"
  const underMatch = q.match(/(?:under|below|less\s+than|within|max|<=|<)\s*₹?\s*(\d+)/i);
  if (underMatch) {
    maxPrice = Number(underMatch[1]);
    intents.push(`Budget ≤ ₹${maxPrice}`);
  }
  const aboveMatch = q.match(/(?:above|over|more\s+than|>=|>)\s*₹?\s*(\d+)/i);
  if (aboveMatch) {
    minPrice = Number(aboveMatch[1]);
    intents.push(`Budget ≥ ₹${minPrice}`);
  }

  if (/\b(jain|sattvik|no onion|no garlic)\b/i.test(q)) {
    requireJain = true;
    requireVeg = true;
    intents.push('Jain / Sattvik Compatible');
  }
  if (/\b(pure veg|veg only|vegetarian)\b/i.test(q) && !requireJain) {
    requireVeg = true;
    intents.push('Pure Veg');
  }
  if (/\b(non veg|non-veg|meat|chicken|mutton|fish|prawn|seafood|lobster|salmon)\b/i.test(q)) {
    if (/\b(non veg|non-veg)\b/i.test(q)) {
      requireNonVeg = true;
      intents.push('Non-Veg / Coastal');
    }
  }
  if (/\b(light|mild|halka|kam mirch|soft|gentle|healthy)\b/i.test(q)) {
    preferMild = true;
    preferLight = true;
    intents.push('Light & Mild Spice');
  }
  if (/\b(spicy|teekha|tikha|hot|fiery|masaledar|extra spicy)\b/i.test(q)) {
    preferSpicy = true;
    intents.push('Spicy / Teekha');
  }

  // Extract content tokens (excluding numbers captured in budget and stopwords)
  const rawTokens = q
    .replace(/₹/g, '')
    .split(/[^a-z0-9\u0900-\u097F]+/i)
    .filter(tok => tok.length >= 2 && !STOP_WORDS.has(tok) && !/^\d+$/.test(tok));

  // Filter out pure intent modifier words if other dish keywords or intents exist
  const modifierWords = new Set(['jain', 'sattvik', 'veg', 'non', 'light', 'mild', 'spicy', 'teekha', 'tikha', 'halka']);
  const semanticTokens = rawTokens.filter(t => !modifierWords.has(t));

  // Expand Hinglish synonyms
  const expandedGroups = semanticTokens.map(tok => {
    const syns = HINGLISH_SYNONYMS[tok] || [];
    if (syns.length > 0 && !intents.some(i => i.includes(tok))) {
      intents.push(`Hinglish "${tok}" → ${syns.slice(0, 2).join('/')}`);
    }
    return [tok, ...syns];
  });

  const scored = [];
  for (const dish of allDishes) {
    if (requireVeg && dish.is_veg !== 1) continue;
    if (requireNonVeg && dish.is_veg === 1) continue;
    if (requireJain && dish.is_jain_possible !== 1) continue;
    if (maxPrice !== null && dish.price > maxPrice) continue;
    if (minPrice !== null && dish.price < minPrice) continue;

    const haystack = `${dish.name} ${dish.category} ${dish.description} ${dish.chef_name || ''} ${dish.spice_default || ''}`.toLowerCase();
    let score = 0;
    const matchReasons = [];

    // Direct / synonym keyword matching
    let matchedGroups = 0;
    for (const group of expandedGroups) {
      const hit = group.find(term => haystack.includes(term));
      if (hit) {
        matchedGroups++;
        score += (dish.name.toLowerCase().includes(hit) ? 4 : 2);
      }
    }

    // If user typed semantic dish words (e.g. "dosa", "machli") and none matched, skip unless query was purely intent filters
    if (expandedGroups.length > 0 && matchedGroups === 0) continue;

    if (preferMild) {
      const sp = (dish.spice_default || '').toLowerCase();
      if (sp === 'mild') {
        score += 3;
        matchReasons.push('Mild heat');
      } else if (sp === 'medium') {
        score += 1;
      } else {
        score -= 2;
      }
      if (preferLight && dish.sensory_profile) {
        try {
          const [heat, richness] = JSON.parse(dish.sensory_profile);
          if (richness <= 0.55) {
            score += 2;
            matchReasons.push('Light richness');
          }
          if (heat <= 0.45) score += 1;
        } catch (_) {}
      }
    }

    if (preferSpicy) {
      const sp = (dish.spice_default || '').toLowerCase();
      if (sp.includes('spicy')) {
        score += 3.5;
        matchReasons.push(`${dish.spice_default}`);
      } else if (sp === 'mild') {
        score -= 2;
      }
    }

    if (requireJain && dish.is_jain_possible === 1) {
      score += 2;
      matchReasons.push('Jain ready');
    }
    if (maxPrice !== null) {
      matchReasons.push(`₹${dish.price} ≤ ₹${maxPrice}`);
    }

    score += (dish.rating || 4.8) * 0.2;

    scored.push({
      ...dish,
      aiScore: Number(score.toFixed(2)),
      aiMatchReason: matchReasons.length > 0 ? matchReasons.join(' • ') : null,
    });
  }

  scored.sort((a, b) => b.aiScore - a.aiScore);

  return {
    query: rawQuery,
    detectedIntents: Array.from(new Set(intents)),
    results: scored,
  };
}

/**
 * Table Packing Optimizer & Turn-Time Predictor
 */
function recommendBestTable(db, guestsCount = 2) {
  const guests = Math.max(1, Number(guestsCount) || 2);
  const tables = db.prepare('SELECT * FROM dining_tables ORDER BY capacity ASC, id ASC').all();

  const candidates = tables.map((t) => {
    const fits = t.capacity >= guests;
    const isAvailable = t.status === 'Available';
    const wastedSeats = Math.max(0, t.capacity - guests);

    // Lower penalty = better fit
    let score = 0;
    if (fits) score += 50;
    if (isAvailable) score += 40;
    score -= wastedSeats * 6;
    if (!fits) score -= (guests - t.capacity) * 20;

    return {
      ...t,
      fits,
      isAvailable,
      wastedSeats,
      packScore: score,
    };
  });

  candidates.sort((a, b) => b.packScore - a.packScore);
  const best = candidates[0] || null;
  const predictedTurnMins = guests <= 2 ? 50 : guests <= 4 ? 70 : 95;

  return {
    guestsCount: guests,
    recommendedTable: best ? {
      table_number: best.table_number,
      capacity: best.capacity,
      section: best.section,
      status: best.status,
      wastedSeats: best.wastedSeats,
      reason: best.isAvailable && best.fits
        ? `Zero-waste fit (${best.capacity}-seat table for ${guests} guest${guests > 1 ? 's' : ''}) in ${best.section}`
        : `Closest available capacity match in ${best.section}`,
    } : null,
    predictedTurnMins,
  };
}

/**
 * Stay-to-Dining Concierge for Checked-In / Reserved Suites
 */
function getStayConciergeBundles(db, roomNumber = null) {
  const activeUnits = db.prepare(`
    SELECT * FROM hotel_room_units
    WHERE status IN ('Checked In', 'Reserved')
    ORDER BY id ASC
  `).all();

  const targetUnit = roomNumber
    ? activeUnits.find(u => u.room_number.toLowerCase() === roomNumber.toLowerCase()) || activeUnits[0]
    : activeUnits[0];

  const recentService = targetUnit
    ? db.prepare('SELECT * FROM room_service_requests WHERE room_number = ? ORDER BY id DESC LIMIT 5').all(targetUnit.room_number)
    : [];

  const hour = new Date().getHours();
  let dayPart = 'Evening Palace High Tea';
  if (hour >= 5 && hour < 11) dayPart = 'Morning Heritage Breakfast';
  else if (hour >= 11 && hour < 16) dayPart = 'Afternoon Royal Dining';
  else if (hour >= 21 || hour < 5) dayPart = 'Late-Night Comfort Suite Service';

  const bundles = [];

  if (hour >= 5 && hour < 11) {
    bundles.push({
      id: 'bundle-morning',
      title: 'Sunrise Filter Coffee & Warm Wake-Up Bundle',
      badge: 'Morning Concierge Pick',
      service_type: 'In-Room Dining 🍽️',
      items_summary: 'Kesar Masala Chai & Khari Biscuits + Morning Wake-Up Call with Warm Water',
      total_amount: 140,
      special_instructions: `AI Concierge Morning Bundle for ${targetUnit?.room_number || 'Suite'} — Serve piping hot with copper vessel warm water.`,
      reason: 'Timed for morning wake-up hours + complimentary warm water butler service.',
    });
  } else if (hour >= 11 && hour < 16) {
    bundles.push({
      id: 'bundle-lunch',
      title: 'In-Suite Royal Thali & Refreshment Bundle',
      badge: 'Afternoon Chef Pick',
      service_type: 'In-Room Dining 🍽️',
      items_summary: 'Royal Rajput Midnight Thali + Heritage Kesar Malai Lassi + Fresh Egyptian Cotton Towels',
      total_amount: 740,
      special_instructions: `AI Concierge Lunch Bundle — Deliver full thali with chilled Lassi and fresh bath towels.`,
      reason: 'Combines complete multi-course dining with afternoon housekeeping refresh.',
    });
  } else {
    bundles.push({
      id: 'bundle-evening',
      title: 'Royal Supper + Evening Turndown Aromatherapy',
      badge: '1-Tap Suite Bundle',
      service_type: 'In-Room Dining 🍽️',
      items_summary: 'Dum Mutton Biryani Pot for One + Kesar Masala Chai + Evening Turndown & Aromatherapy',
      total_amount: 760,
      special_instructions: 'AI Stay-to-Dining Bundle: Serve hot Biryani & Masala Chai with lavender evening turndown service.',
      reason: 'Pairs hot in-room dining with complimentary lavender turndown hospitality.',
    });
  }

  bundles.push({
    id: 'bundle-checkout-prep',
    title: 'Club Sandwich + Butler Luggage Express',
    badge: 'Express Stay Service',
    service_type: 'Royal Butler Bellhop 🛎️',
    items_summary: 'Maharaja Heritage Club Sandwich + Royal Butler Call & Luggage Assistance',
    total_amount: 340,
    special_instructions: 'AI Concierge Express Bundle — Quick sandwich + priority butler assistance.',
    reason: recentService.length > 0
      ? `Follows your ${recentService.length} prior request(s) in ${targetUnit?.room_number}`
      : 'Fast snack & priority luggage/butler coordination.',
  });

  return {
    dayPart,
    activeRoomsCount: activeUnits.length,
    targetRoom: targetUnit || null,
    recentServiceCount: recentService.length,
    bundles,
  };
}

module.exports = {
  smartMenuSearch,
  recommendBestTable,
  getStayConciergeBundles,
};
