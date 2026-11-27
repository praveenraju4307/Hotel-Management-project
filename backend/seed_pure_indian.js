const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'heritage_hotel.db');
const db = new Database(dbPath);

console.log('Refreshing database with Pure Indian Style Menu & Chefs...');

// Clean existing menu_items and chefs to upgrade
db.exec(`
  DELETE FROM order_items;
  DELETE FROM menu_items;
  DELETE FROM chefs;
`);

// 1. Seed 5 Traditional Grand Master Chefs
const insertChef = db.prepare(`
  INSERT INTO chefs (id, name, title, experience, specialty, rating, avatar, status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

insertChef.run(
  1,
  'Chef Sanjeev Varma',
  'Grand Master Chef & Royal Tandoor Maestro',
  '24 Years Experience',
  'Clay Oven Char-grills, Breads & Shahi Awadhi Recipes',
  4.96,
  'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=400&q=80',
  'Active in Kitchen'
);

insertChef.run(
  2,
  'Chef Ananya Sen',
  'Executive Chef - Mughlai & Dum Biryani Connoisseur',
  '19 Years Experience',
  'Slow-Handi Dum Biryanis, Ratanjot Rogan Josh & Velvety Makhani',
  4.94,
  'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?auto=format&fit=crop&w=400&q=80',
  'Active in Kitchen'
);

insertChef.run(
  3,
  'Chef Maharaj Ramdayal',
  'Raj-Gharana Master Chef - Thalis & Pure Sattvik',
  '26 Years Experience',
  'Maharaja Bronze Thalis, Dal Baati Churma, Pure Desi Ghee & Jain Delicacies',
  4.98,
  'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=400&q=80',
  'Active in Kitchen'
);

insertChef.run(
  4,
  'Chef Raghavan Iyer',
  'Master Chef - South Indian Temple Feasts',
  '21 Years Experience',
  'Traditional Banana Leaf Sadya, Chettinad Spices, Idli-Vada & Curd Rice',
  4.91,
  'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=400&q=80',
  'Active in Kitchen'
);

insertChef.run(
  5,
  'Chef Priya Sharma',
  'Shahi Halwai & Royal Mithai Artisan',
  '16 Years Experience',
  'Pure Desi Ghee Shahi Tukda, Kesar Angoori Rasmalai, Moong Dal Halwa & Kulfi',
  4.95,
  'https://images.unsplash.com/photo-1607631568010-a87245c0daf8?auto=format&fit=crop&w=400&q=80',
  'Active in Kitchen'
);

// 2. Seed Pure Indian Traditional Dishes
const insertMenu = db.prepare(`
  INSERT INTO menu_items (name, category, price, description, is_veg, is_jain_possible, recommended_chef_id, rating, prep_time, spice_default, image_url)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const pureIndianDishes = [
  // --- शुभारंभ (Starters & Chaat) ---
  [
    'Dilli 6 Shahi Samosa Chaat (समोसा चाट)',
    'शुभारंभ (Starters)',
    180,
    'Crispy golden potato & pea samosa crushed with spiced chickpeas, tangy saunth tamarind, mint chutney, sweetened beaten curd, sev and roasted bhuna jeera.',
    1, 1, 1, 4.88, 10, 'Medium',
    'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Paneer Tikka Angaara (भट्टी का पनीर टिक्का)',
    'शुभारंभ (Starters)',
    340,
    'Fresh Malai paneer cubes marinated in smoked mustard oil, roasted besan, Kashmiri deghi mirch and char-grilled on skewers in clay tandoor.',
    1, 1, 1, 4.95, 15, 'Medium',
    'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Hara Bhara Shahi Kebab (हरा भरा कबाब)',
    'शुभारंभ (Starters)',
    280,
    'Tender patties of garden spinach, green peas, and fresh coriander pan-seared in desi ghee, crowned with golden roasted cashews.',
    1, 1, 3, 4.85, 12, 'Mild',
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Dahi Ke Shahi Kebab (दही के कबाब)',
    'शुभारंभ (Starters)',
    310,
    'Crisp delicate crust enclosing melt-in-mouth spiced hung curd, crushed peppercorns, fresh ginger and coriander.',
    1, 1, 1, 4.90, 12, 'Mild',
    'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Amritsari Bhatti Murgh Tikka (अमृतसरी मुर्ग टिक्का)',
    'शुभारंभ (Starters)',
    420,
    'Succulent boneless chicken chunks marinated in hung curd, freshly pounded ajwain, coriander seeds, ginger and roasted over charcoal embers.',
    0, 0, 1, 4.92, 18, 'Spicy',
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Lucknowi Galouti Kebab (गलौटी कबाब)',
    'शुभारंभ (Starters)',
    480,
    'Legendary Awadhi royal preparation of finely ground mutton infused with 32 secret herbal spices, pan-grilled on mahi tawa with pure ghee.',
    0, 0, 2, 4.97, 20, 'Medium',
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80'
  ],

  // --- शाही मुख्य भोजन (Royal Curries) ---
  [
    'Dal Makhani Shahi Darbar (दाल मखनी)',
    'शाही मुख्य भोजन (Curries)',
    340,
    'Whole black urad lentils and kidney beans slow simmered for 24 hours on slow clay oven embers, laced with churned white butter (safed makhan) and fresh malai.',
    1, 1, 1, 4.98, 15, 'Mild',
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Paneer Butter Masala (पनीर बटर मसाला)',
    'शाही मुख्य भोजन (Curries)',
    380,
    'Soft homemade cottage cheese simmered in a silken, glossy tomato-cashew satin gravy perfumed with hand-rubbed kasuri methi and butter.',
    1, 1, 2, 4.95, 18, 'Medium',
    'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Palak Paneer Desi Ghee Tadka (पालक पनीर)',
    'शाही मुख्य भोजन (Curries)',
    360,
    'Fresh winter farm spinach puree gently cooked with garlic, roasted cumin, green chillies and pan-seared paneer cubes with a sizzling desi ghee tempering.',
    1, 1, 3, 4.88, 15, 'Medium',
    'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Amritsari Pindi Chole (पिंडी छोले)',
    'शाही मुख्य भोजन (Curries)',
    290,
    'Authentic dark kabuli chana simmered with dried amla, anardana (pomegranate seeds), ginger juliennes, carom seeds and green chilies.',
    1, 1, 1, 4.89, 15, 'Spicy',
    'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Shahi Rajputana Butter Chicken (शाही बटर चिकन)',
    'शाही मुख्य भोजन (Curries)',
    490,
    'Tender charcoal-roasted chicken steeped in a rich, fragrant tomato and cashew nut makhani gravy with royal cardamom and kasuri methi.',
    0, 0, 2, 4.97, 20, 'Medium',
    'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Kashmiri Nalli Rogan Josh (रोगन जोश)',
    'शाही मुख्य भोजन (Curries)',
    580,
    'Slow-braised baby lamb shanks simmered with authentic Himalayan ratanjot bark, ground mawal petals, Kashmiri dry ginger and fennel essence.',
    0, 0, 2, 4.96, 25, 'Spicy',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Banarasi Dum Aloo Shahi (बनारसी दम आलू)',
    'शाही मुख्य भोजन (Curries)',
    310,
    'Pricked baby potatoes stuffed with khoya and dry fruits, cooked in a slow-dum spiced yogurt, tomato and fennel gravy.',
    1, 1, 3, 4.86, 18, 'Medium',
    'https://images.unsplash.com/photo-1642821373181-696a54913e9a?auto=format&fit=crop&w=600&q=80'
  ],

  // --- पारंपरिक थाली (Traditional Royal Thalis) ---
  [
    'Maharaja Grand Royal Thali (महाराजा शाही थाली)',
    'पारंपरिक थाली (Thalis)',
    650,
    'The majestic imperial Indian feast on bronze (Kansa) platter: Paneer Butter Masala, Dal Makhani, Dum Aloo, Jeera Pulao, 2 Desi Ghee Phulkas, 1 Butter Naan, Boondi Raita, Samosa, Gulab Jamun, Papad and Chutney.',
    1, 1, 3, 4.99, 20, 'Medium',
    'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Rajasthani Dal Baati Churma Thali (दाल बाटी चूरमा)',
    'पारंपरिक थाली (Thalis)',
    520,
    'Traditional Marwari Raj-Gharana specialty: 4 crisp roasted wheat baatis steeped in pure cow ghee, 5-lentil Panchkuti dal, sweet jaggery churma, Gatte ki sabzi, and spicy garlic chutney.',
    1, 1, 3, 4.95, 20, 'Spicy',
    'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'South Indian Banana Leaf Feast (दक्षिण भारत महा भोज)',
    'पारंपरिक थाली (Thalis)',
    480,
    'Served traditionally on fresh green banana leaf: Sona Masoori Rice, Drumstick Sambar, Pepper Rasam, Malabar Avial, Cabbage Poriyal, Medu Vada, Appalam, Curd and Semiya Payasam.',
    1, 1, 4, 4.93, 18, 'Medium',
    'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Sattvik Vrat & Jain Bhojan Thali (सात्विक एवं जैन थाली)',
    'पारंपरिक थाली (Thalis)',
    460,
    'Strictly prepared without onion, garlic or root crops: Shahi Paneer (Jain style), Moong Dal Tadka, Lauki Kofta, Sabudana Vada, Desi Ghee Phulkas, Samak Rice, and Saffron Kheer.',
    1, 1, 3, 4.92, 18, 'Mild',
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'
  ],

  // --- दम बिरयानी एवं पुलाव (Dum Biryani & Rice) ---
  [
    'Lucknowi Awadhi Gosht Dum Biryani (अवधी मटन बिरयानी)',
    'दम बिरयानी (Biryani)',
    540,
    'Royal feast of long-grain aged Basmati rice and tender mutton cuts sealed in clay handi with saffron milk, kewra water and cooked on slow charcoal dum.',
    0, 0, 2, 4.98, 25, 'Medium',
    'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Nizami Shahi Subz Handi Biryani (निज़ामी वेज बिरयानी)',
    'दम बिरयानी (Biryani)',
    380,
    'Fresh farm vegetables, paneer cubes, golden caramelized shallots, mint and saffron basmati rice layered in earthen pot and slow cooked.',
    1, 1, 2, 4.91, 20, 'Medium',
    'https://images.unsplash.com/photo-1642821373181-696a54913e9a?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Kashmiri Saffron Jeera Pulao (केसर जीरा पुलाव)',
    'दम बिरयानी (Biryani)',
    260,
    'Fragrant aged Basmati rice tempered with royal shah jeera, golden cashews, raisins, and infused with saffron strands.',
    1, 1, 4, 4.87, 12, 'Mild',
    'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Temple Style Curd Rice (दही भात तड़का)',
    'दम बिरयानी (Biryani)',
    220,
    'Silky churned fresh yogurt rice tempered in pure desi ghee with mustard seeds, curry leaves, hing, green chillies and fresh pomegranate pearls.',
    1, 1, 4, 4.92, 10, 'Mild',
    'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=600&q=80'
  ],

  // --- तंदूरी रोटी एवं कुलचा (Breads & Naan) ---
  [
    'Garlic & Butter Naan (मक्खन लहसुन नान)',
    'तंदूरी रोटी (Breads)',
    90,
    'Traditional fermented wheat bread slapped against the blazing walls of clay tandoor, brushed with garlic-infused butter and fresh cilantro.',
    1, 0, 1, 4.90, 8, 'Mild',
    'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Amritsari Aloo Pyaaz Kulcha (अमृतसरी कुलचा)',
    'तंदूरी रोटी (Breads)',
    140,
    'Crisp flaky multi-layered bread stuffed with crushed spiced potatoes, onions, carom seeds and anardana, baked crisp and served with dollop of white butter.',
    1, 0, 1, 4.92, 10, 'Medium',
    'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Desi Ghee Tandoori Roti (देसी घी तंदूरी रोटी)',
    'तंदूरी रोटी (Breads)',
    45,
    'Stone-ground whole wheat flatbread baked crisp in high-heat clay tandoor and brushed generously with pure desi ghee.',
    1, 1, 1, 4.88, 6, 'Mild',
    'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Lachha Paratha Shahi (शाही लच्छा पराठा)',
    'तंदूरी रोटी (Breads)',
    85,
    'Crisp, flaky, spiraled whole wheat paratha folded with pure desi ghee and carom seeds, roasted till golden brown.',
    1, 1, 1, 4.89, 8, 'Mild',
    'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Missi Roti Rajasthani (मिस्सी रोटी)',
    'तंदूरी रोटी (Breads)',
    75,
    'Traditional gram flour (besan) and wheat flatbread spiced with ajwain, chopped green chillies, onions, and kasuri methi.',
    1, 1, 3, 4.86, 8, 'Medium',
    'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=600&q=80'
  ],

  // --- शाही मिष्ठान (Traditional Sweets & Halwa) ---
  [
    'Shahi Gulab Jamun Desi Ghee (शाही गुलाब जामुन)',
    'शाही मिष्ठान (Sweets)',
    140,
    'Soft golden mawa dumplings fried in pure desi ghee, soaked in warm rose water and cardamom sugar syrup, topped with sliced pistachios.',
    1, 1, 5, 4.96, 5, 'Mild',
    'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Royal Shahi Tukda with Kesar Rabdi (शाही टुकड़ा)',
    'शाही मिष्ठान (Sweets)',
    190,
    'Crisp ghee-fried bread triangles soaked in saffron syrup, layered with slow-reduced thick malai rabdi, silver vark (leaf), and roasted almonds.',
    1, 1, 5, 4.97, 8, 'Mild',
    'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Moong Dal Halwa Desi Ghee (मूँग दाल हलवा)',
    'शाही मिष्ठान (Sweets)',
    210,
    'Traditional royal winter delicacy of coarsely ground yellow lentils slow-roasted in pure cow ghee for hours, enriched with milk, mawa, and cashews.',
    1, 1, 5, 4.98, 10, 'Mild',
    'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Kesar Pista Kulfi Falooda (केसर पिस्ता कुल्फी)',
    'शाही मिष्ठान (Sweets)',
    160,
    'Dense clotted saffron kulfi on wooden bamboo skewer served with chilled rose syrup falooda, sabja basil seeds and dry fruits.',
    1, 1, 5, 4.93, 5, 'Mild',
    'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Kolkata Angoori Rasmalai (अंगूरी रसमलाई)',
    'शाही मिष्ठान (Sweets)',
    170,
    'Mini melt-in-mouth chenna dumplings soaked in sweetened thickened saffron-pistachio cream perfumed with green cardamom.',
    1, 1, 5, 4.94, 5, 'Mild',
    'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=600&q=80'
  ],

  // --- देसी पेय (Traditional Beverages) ---
  [
    'Kullad Masala Chaas (कुल्हड़ मसाला छाछ)',
    'देसी पेय (Beverages)',
    90,
    'Traditional chilled buttermilk churned with roasted cumin seeds (bhuna jeera), rock salt, green chilies, ginger, and fresh mint in earthen clay pot.',
    1, 1, 3, 4.92, 5, 'Mild',
    'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Shahi Kesar Pista Lassi (शाही केसर लस्सी)',
    'देसी पेय (Beverages)',
    140,
    'Thick Punjabi sweet curd hand-churned in wooden madhani, served in chilled clay kullad with saffron syrup, crushed pistachio and a thick layer of malai.',
    1, 1, 5, 4.98, 5, 'Mild',
    'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Desi Kulhad Masala Chai (कुल्हड़ मसाला चाय)',
    'देसी पेय (Beverages)',
    70,
    'Freshly brewed whole milk tea with hand-crushed ginger, green cardamom, cloves, and cinnamon simmered over slow heat.',
    1, 1, 3, 4.96, 6, 'Mild',
    'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Royal Badam Thandai (शाही बादाम ठंडाई)',
    'देसी पेय (Beverages)',
    150,
    'Ancient traditional cooling concoction made from ground California almonds, fennel, melon seeds, black pepper, rose petals and mountain saffron in cold milk.',
    1, 1, 5, 4.95, 5, 'Mild',
    'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80'
  ]
];

for (const dish of pureIndianDishes) {
  insertMenu.run(...dish);
}

console.log(`Successfully seeded ${pureIndianDishes.length} Pure Indian Delicacies and 5 Master Chefs!`);
