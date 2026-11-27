const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'heritage_hotel.db');
const db = new Database(dbPath);

console.log('Adding Western Seafood Delicacies to database...');

// 1. Add Western Seafood Executive Chef if not exists
const existingChef = db.prepare('SELECT id FROM chefs WHERE id = 7 OR name LIKE ?').get('%Marco%');
if (!existingChef) {
  const insertChef = db.prepare(`
    INSERT INTO chefs (id, name, title, experience, specialty, rating, avatar, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertChef.run(
    7,
    'Chef Marco De Silva',
    'Executive Chef - Western Seafood & Mediterranean Grills',
    '21 Years Experience',
    'French Lobster Thermidor, Atlantic Salmon, Spanish Seafood Paella & Garlic Scampi',
    4.98,
    'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=400&q=80',
    'Active in Kitchen'
  );
}

// 2. Western Seafood Menu Items
const insertMenu = db.prepare(`
  INSERT INTO menu_items (name, category, price, description, is_veg, is_jain_possible, recommended_chef_id, rating, prep_time, spice_default, image_url)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const westernSeafoodDishes = [
  [
    'Classic French Lobster Thermidor (लॉबस्टर थर्मिडोर)',
    'वेस्टर्न सीफूड (Western Seafood)',
    950,
    'Whole Atlantic rock lobster meat gently cooked in a rich, creamy white wine and Dijon mustard velouté, stuffed back into the lobster shell, crowned with aged Gruyère and Parmesan cheese, broiled golden brown.',
    0, 0, 7, 4.99, 25, 'Mild',
    'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Pan-Seared Atlantic Salmon with Lemon Herb Butter (अटलांटिक सैल्मन)',
    'वेस्टर्न सीफूड (Western Seafood)',
    780,
    'Crisp-skin Norwegian salmon fillet pan-seared in extra virgin olive oil, bathed in a rich garlic herb butter sauce, served alongside grilled buttered asparagus spears and herb-roasted baby potatoes.',
    0, 0, 7, 4.97, 20, 'Mild',
    'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Spanish Seafood Paella Royal (स्पैनिश सीफूड पाएला)',
    'वेस्टर्न सीफूड (Western Seafood)',
    820,
    'Traditional Valencia saffron rice slow-cooked in shallow pan with jumbo tiger prawns, blue mussels, calamari rings, baby clams, sweet bell peppers, green peas, and fresh rosemary sprigs.',
    0, 0, 7, 4.96, 25, 'Medium',
    'https://images.unsplash.com/photo-1534080564583-6be75777b70a?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Garlic Butter Jumbo Tiger Prawn Scampi (गार्लिक बटर प्रॉन स्कैम्पी)',
    'वेस्टर्न सीफूड (Western Seafood)',
    680,
    'Succulent ocean tiger prawns sautéed in rich white wine garlic butter sauce with crushed red pepper flakes, fresh chopped Italian flat-leaf parsley, and toasted artisan garlic sourdough bread.',
    0, 0, 7, 4.95, 15, 'Medium',
    'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'British Beer-Battered Fish and Chips (फ़िश एंड चिप्स)',
    'वेस्टर्न सीफूड (Western Seafood)',
    520,
    'Crispy golden beer-battered wild Atlantic cod fillet served with double-cooked thick British steak chips, homemade caper tartar sauce, mushy mint peas, and charred lemon wedges.',
    0, 0, 7, 4.92, 18, 'Mild',
    'https://images.unsplash.com/photo-1579208575657-c595a05383b7?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Creamy Tuscan Garlic Butter Chilean Seabass (टस्कन सीबास फ़िश)',
    'वेस्टर्न सीफूड (Western Seafood)',
    840,
    'Tender Chilean seabass pan-seared to perfection, smothered in a luscious Tuscan cream sauce featuring sun-dried tomatoes, baby spinach leaves, roasted garlic, and freshly grated Parmigiano-Reggiano.',
    0, 0, 7, 4.98, 20, 'Mild',
    'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Mediterranean Char-Grilled Octopus Tentacles (ग्रिल्ड ऑक्टोपस)',
    'वेस्टर्न सीफूड (Western Seafood)',
    890,
    'Tender slow-poached giant octopus tentacles charred over smoky oak embers, dressed with cold-pressed Greek olive oil, smoked paprika, lemon zest, capers, and served over silken potato purée.',
    0, 0, 7, 4.95, 22, 'Medium',
    'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Maryland Jumbo Lump Crab Cakes (अमेरिकन क्रैब केक)',
    'वेस्टर्न सीफूड (Western Seafood)',
    690,
    'Authentic American East Coast patties made with sweet jumbo lump blue crab meat, lightly bound with panko and Dijon mustard, seared golden brown and served with zesty Creole remoulade sauce.',
    0, 0, 7, 4.93, 15, 'Medium',
    'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'New England Creamy Seafood Chowder in Bread Bowl (सीफूड चाउडर सूप)',
    'वेस्टर्न सीफूड (Western Seafood)',
    480,
    'Rich and velvety coastal cream soup packed with sea clams, shrimp, calamari, tender potatoes, celery, and smoked bacon lardons, served piping hot in a crusty hollowed sourdough bread bowl.',
    0, 0, 7, 4.91, 15, 'Mild',
    'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Italian Seafood Marinara Linguine Pasta (सीफूड लिंग्विनी पास्ता)',
    'वेस्टर्न सीफूड (Western Seafood)',
    640,
    'Artisanal al dente Italian linguine tossed in a fiery San Marzano tomato marinara sauce brimming with black mussels, clams, squid rings, and peeled jumbo prawns, drizzled with basil oil.',
    0, 0, 7, 4.94, 18, 'Medium',
    'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Crispy Calamari Fritti with Garlic Aioli (क्रिस्पी कैलमरी फ्रिट्टी)',
    'वेस्टर्न सीफूड (Western Seafood)',
    490,
    'Tender rings of squid lightly coated in seasoned semolina and flour crust, flash-fried till golden and ultra-crispy, served with lemon herb garlic aioli and warm marinara dipping sauce.',
    0, 0, 7, 4.90, 12, 'Mild',
    'https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Grilled Mediterranean Whole Sea Bass (ग्रिल्ड होल सी बास)',
    'वेस्टर्न सीफूड (Western Seafood)',
    790,
    'Whole fresh sea bass stuffed with fragrant thyme, rosemary sprigs and fresh lemon slices, char-grilled on open flame and brushed with Italian Salmoriglio lemon-oregano olive oil sauce.',
    0, 0, 7, 4.97, 25, 'Mild',
    'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80'
  ]
];

for (const dish of westernSeafoodDishes) {
  const exists = db.prepare('SELECT id FROM menu_items WHERE name = ?').get(dish[0]);
  if (!exists) {
    insertMenu.run(...dish);
  }
}

console.log(`Successfully added ${westernSeafoodDishes.length} Western Seafood Delicacies and Chef Marco De Silva!`);
