const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'heritage_hotel.db');
const db = new Database(dbPath);

console.log('Seeding Pan-Indian Menu (North, South, East, West, Sea Food & Dosa Corner)...');

// Clean existing items and chefs
db.exec(`
  DELETE FROM order_items;
  DELETE FROM menu_items;
  DELETE FROM chefs;
`);

// 1. Pan-Indian Master Chefs
const insertChef = db.prepare(`
  INSERT INTO chefs (id, name, title, experience, specialty, rating, avatar, status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

insertChef.run(
  1,
  'Chef Sanjeev Varma',
  'Master Chef - North Indian & Royal Tandoor',
  '24 Years Experience',
  'Clay Oven Tandoori Breads, Butter Chicken, Dal Makhani & Awadhi Kebabs',
  4.96,
  'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=400&q=80',
  'Active in Kitchen'
);

insertChef.run(
  2,
  'Chef Raghavan Iyer',
  'Grand Master Chef - South Indian & Dosa Maestro',
  '22 Years Experience',
  'Crispy Ghee Roast Dosas, Temple Feasts, Medu Vada & Coconut Chutneys',
  4.97,
  'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=400&q=80',
  'Active in Kitchen'
);

insertChef.run(
  3,
  'Chef Anthony D\'Souza',
  'Executive Chef - Coastal & Seafood Connoisseur',
  '20 Years Experience',
  'Goan Prawn Curry, Tandoori Pomfret, Malabar Fish with Kokum & Calamari',
  4.95,
  'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=400&q=80',
  'Active in Kitchen'
);

insertChef.run(
  4,
  'Chef Ananya Sen',
  'Royal Chef - East Indian & Bengali Delicacies',
  '19 Years Experience',
  'Shorshe Maach (Mustard Fish), Kosha Mangsho, Luchi & Kolkata Kathi Rolls',
  4.93,
  'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?auto=format&fit=crop&w=400&q=80',
  'Active in Kitchen'
);

insertChef.run(
  5,
  'Chef Maharaj Ramdayal',
  'Raj-Gharana Chef - West Indian & Sattvik',
  '26 Years Experience',
  'Mumbai Pav Bhaji, Rajasthani Dal Baati, Gujarati Dhokla & Pure Jain Feasts',
  4.98,
  'https://images.unsplash.com/photo-1622021142947-da7dedc7c39a?auto=format&fit=crop&w=400&q=80',
  'Active in Kitchen'
);

insertChef.run(
  6,
  'Chef Priya Sharma',
  'Royal Patissier & Traditional Mithai Artisan',
  '16 Years Experience',
  'Shahi Tukda, Bengali Rosogolla, Angoori Rasmalai, Moong Dal Halwa & Kullad Lassi',
  4.94,
  'https://images.unsplash.com/photo-1607631568010-a87245c0daf8?auto=format&fit=crop&w=400&q=80',
  'Active in Kitchen'
);

// 2. Pan-Indian Dishes Database
const insertMenu = db.prepare(`
  INSERT INTO menu_items (name, category, price, description, is_veg, is_jain_possible, recommended_chef_id, rating, prep_time, spice_default, image_url)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const panIndianDishes = [
  // ==========================================
  // 1. दक्षिण भारत एवं डोसा (SOUTH INDIAN & DOSA CORNER)
  // ==========================================
  [
    'Mysore Masala Dosa (मैसूर मसाला डोसा)',
    'दक्षिण भारत एवं डोसा (South & Dosa)',
    190,
    'Golden crispy rice-lentil crepe smeared with spicy roasted red garlic chutney, stuffed with spiced tempered potato masala, served with coconut chutney & sambar.',
    1, 1, 2, 4.96, 10, 'Medium',
    'https://images.unsplash.com/photo-1743615467204-8fdaa85ff2db?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Benne Dosa Davangere (दवणगेरे बटर डोसा)',
    'दक्षिण भारत एवं डोसा (South & Dosa)',
    210,
    'Fluffy, porous golden crepe roasted lavishly in fresh churned country white butter (benne), served with spicy potato palya and coconut chutney.',
    1, 1, 2, 4.94, 12, 'Mild',
    'https://images.unsplash.com/photo-1751560455942-f859f1215826?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Ghee Podi Roast Dosa (घी पोडी डोसा)',
    'दक्षिण भारत एवं डोसा (South & Dosa)',
    180,
    'Thin and ultra-crisp paper dosa dusted with aromatic roasted lentil gunpowder (Karam Podi) and drenched in piping hot pure cow ghee.',
    1, 1, 2, 4.93, 8, 'Spicy',
    'https://images.unsplash.com/photo-1743517894265-c86ab035adef?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Cheese Paneer Burst Dosa (चीज़ पनीर डोसा)',
    'दक्षिण भारत एवं डोसा (South & Dosa)',
    240,
    'Fusion crowd favorite: crispy golden dosa loaded with spiced grated cottage cheese, mozzarella, sweet corn, capsicum and herbs.',
    1, 1, 2, 4.88, 12, 'Medium',
    'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Rava Onion Masala Dosa (रवा अनियन डोसा)',
    'दक्षिण भारत एवं डोसा (South & Dosa)',
    200,
    'Lacy, crunchy semolina crepe studded with crushed black pepper, green chilies, cumin seeds, ginger, and caramelized onions.',
    1, 0, 2, 4.89, 12, 'Medium',
    'https://images.unsplash.com/photo-1751560455942-f859f1215826?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Kanchipuram Ghee Idli & Medu Vada Platter (इडली वड़ा थाली)',
    'दक्षिण भारत एवं डोसा (South & Dosa)',
    160,
    'Two pillow-soft steamed rice cakes and two golden crisp urad dal vadas served with hot drumstick sambar and trio of chutneys.',
    1, 1, 2, 4.91, 8, 'Mild',
    'https://images.unsplash.com/photo-1741376509047-66dae5df90f9?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Malabar Parotta with Chettinad Curry (मालाबार परोटा)',
    'दक्षिण भारत एवं डोसा (South & Dosa)',
    280,
    'Flaky, layered Kerala street bread served with fiery aromatic Chettinad curry made with stone-ground black pepper and star anise.',
    1, 1, 2, 4.92, 14, 'Spicy',
    'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80'
  ],

  // ==========================================
  // 2. तटीय एवं समुद्री भोजन (COASTAL & SEAFOOD SPECIALTIES)
  // ==========================================
  [
    'Tandoori Pomfret Shahi Angaara (तंदूरी पॉम्फ्रेट)',
    'समुद्री भोजन (Sea Food)',
    640,
    'Whole fresh silver pomfret fish marinated in yellow mustard oil, crushed ajwain, degi mirch, hung curd and char-grilled in tandoor.',
    0, 0, 3, 4.97, 20, 'Spicy',
    'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Goan Prawn Curry with Coconut Milk (गोअन झींगा करी)',
    'समुद्री भोजन (Sea Food)',
    580,
    'Juicy tiger prawns poached in silky spiced coconut milk gravy with dried Kashmiri red chilies, coriander seeds and tart kokum.',
    0, 0, 3, 4.95, 18, 'Medium',
    'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Mangalorean Prawns Ghee Roast (मैंगलोरियन प्रॉन घी रोस्ट)',
    'समुद्री भोजन (Sea Food)',
    620,
    'Succulent coastal prawns tossed with stone-ground Byadgi chili paste, roasted spices and caramelized in pure desi ghee.',
    0, 0, 3, 4.98, 18, 'Spicy',
    'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Malabar King Fish Curry (केरला फिश करी)',
    'समुद्री भोजन (Sea Food)',
    560,
    'Thick steaks of seer fish gently simmered in earthen clay pot with shallots, green chilies, curry leaves, fenugreek and sour Malabar tamarind (Kudampuli).',
    0, 0, 3, 4.93, 20, 'Spicy',
    'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Golden Crispy Coastal Calamari (तटीय क्रिस्पी स्क्वीड)',
    'समुद्री भोजन (Sea Food)',
    460,
    'Fresh squid rings tossed in semolina and rice flour with coastal spices, deep fried golden crisp and served with raw mango chutney.',
    0, 0, 3, 4.88, 12, 'Medium',
    'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80'
  ],

  // ==========================================
  // 3. उत्तर भारत (NORTH INDIAN SPECIALTIES)
  // ==========================================
  [
    'Shahi Rajputana Butter Chicken (शाही बटर चिकन)',
    'उत्तर भारत (North Indian)',
    490,
    'Tender charcoal-roasted clay oven chicken simmered in rich velvety tomato and cashew nut makhani gravy with royal cardamom and kasuri methi.',
    0, 0, 1, 4.98, 20, 'Medium',
    'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Dal Makhani Shahi Darbar (दाल मखनी)',
    'उत्तर भारत (North Indian)',
    340,
    'Whole black urad lentils slow simmered for 24 hours on slow tandoor embers with churned white butter (safed makhan) and fresh malai.',
    1, 1, 1, 4.98, 15, 'Mild',
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'
  ],
  [
    'Paneer Tikka Angaara (भट्टी का पनीर टिक्का)',
    'उत्तर भारत (North Indian)',
    340,
    'Fresh Malai paneer cubes marinated in smoked mustard oil, roasted besan, Kashmiri deghi mirch and char-grilled on skewers in clay tandoor.',
    1, 1, 1, 4.95, 15, 'Medium',
    'https://images.unsplash.com/photo-1666001120694-3ebe8fd207be?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Kashmiri Nalli Rogan Josh (रोगन जोश)',
    'उत्तर भारत (North Indian)',
    580,
    'Slow-braised baby lamb shanks simmered with authentic Himalayan ratanjot bark, dry ginger, and mountain fennel essence.',
    0, 0, 1, 4.96, 25, 'Spicy',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Amritsari Chole Bhature (छोले भटूरे)',
    'उत्तर भारत (North Indian)',
    280,
    'Two balloon-puffed fermented bhaturas served with authentic dark spiced chickpeas (pindi chole), pickled onions and green chili.',
    1, 1, 1, 4.94, 12, 'Spicy',
    'https://images.unsplash.com/photo-1780504863220-514ba37dcba0?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Garlic & Butter Naan Basket (तंदूरी नान)',
    'उत्तर भारत (North Indian)',
    90,
    'Hand-slapped fermented wheat bread baked in red-hot clay tandoor, brushed with garlic-infused butter and cilantro.',
    1, 0, 1, 4.90, 8, 'Mild',
    'https://images.unsplash.com/photo-1781332143834-19a40f746cd9?auto=format&fit=crop&w=800&q=80'
  ],

  // ==========================================
  // 4. पश्चिम भारत (WEST INDIAN - MUMBAI, GOA, GUJARAT & RAJASTHAN)
  // ==========================================
  [
    'Mumbai Chowpatty Butter Pav Bhaji (मुंबई पाव भाजी)',
    'पश्चिम भारत (West Indian)',
    240,
    'Famous Mumbai street preparation of mashed garden vegetables simmered on large iron tawa with special pav bhaji masala and a slab of Amul butter, with toasted pavs.',
    1, 1, 5, 4.95, 10, 'Medium',
    'https://images.unsplash.com/photo-1787324263187-f771b4051407?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Rajasthani Dal Baati Churma (दाल बाटी चूरमा)',
    'पश्चिम भारत (West Indian)',
    420,
    'Traditional Marwari Raj-Gharana classic: 4 crisp roasted wheat baatis steeped in pure cow ghee, 5-lentil Panchkuti dal, and sweet jaggery churma.',
    1, 1, 5, 4.96, 18, 'Medium',
    'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Kolhapuri Misal Pav (कोल्हापुरी मिसळ पाव)',
    'पश्चिम भारत (West Indian)',
    190,
    'Fiery Maharashtrian spiced sprouted moth beans curry (kat) topped with crunchy farsan, chopped onions, lemon and soft pav bread.',
    1, 1, 5, 4.91, 10, 'Extra Desi Spicy',
    'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Surati Khaman Dhokla & Khandvi (खमन ढोकला)',
    'पश्चिम भारत (West Indian)',
    160,
    'Steamed spongy gram flour cakes and gram flour rolls tempered with mustard seeds, curry leaves, sesame and fresh grated coconut.',
    1, 1, 5, 4.89, 8, 'Mild',
    'https://images.unsplash.com/photo-1714799263291-272975db795a?auto=format&fit=crop&w=800&q=80'
  ],

  // ==========================================
  // 5. पूर्व भारत (EAST INDIAN - BENGAL, ODISHA & KATHI ROLLS)
  // ==========================================
  [
    'Bengali Shorshe Maach (कोलकाता सरसों मछली)',
    'पूर्व भारत (East Indian)',
    480,
    'Classic Bengali delicacy: fresh Rohu/Katla fish steaks simmered in freshly ground yellow and black mustard paste, green chilies and pungent mustard oil.',
    0, 0, 4, 4.94, 20, 'Medium',
    'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Kolkata Nizam Style Double Egg Chicken Roll (काठी रोल)',
    'पूर्व भारत (East Indian)',
    220,
    'Legendary Kolkata street kathi roll: flaky pan-fried paratha layered with beaten egg, filled with spiced chicken tikka, sliced onions, lime juice and green chilies.',
    0, 0, 4, 4.95, 10, 'Medium',
    'https://images.unsplash.com/photo-1787472742133-031fc734b96f?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Kolkata Kosha Mangsho with Luchi (कोशा मांग्शो)',
    'पूर्व भारत (East Indian)',
    540,
    'Slow-cooked rich Bengali dark mutton curry packed with aromatic spices and caramelized onions, served with 4 puffed deep-fried maida luchis.',
    0, 0, 4, 4.96, 25, 'Medium',
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Bengali Chholar Dal with Luchi (छोलार दाल)',
    'पूर्व भारत (East Indian)',
    210,
    'Sweet and savory Bengal gram lentil dal tempered with whole garam masala, bay leaves, dry red chilies and fried coconut bits, served with luchis.',
    1, 1, 4, 4.90, 12, 'Mild',
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80'
  ],

  // ==========================================
  // 6. पारंपरिक थाली (PAN-INDIAN ROYAL THALIS)
  // ==========================================
  [
    'Maharaja Grand Royal Thali (महाराजा शाही थाली)',
    'पारंपरिक थाली (Royal Thalis)',
    650,
    'The majestic imperial Indian feast on bronze (Kansa) platter: Paneer Butter Masala, Dal Makhani, Dum Aloo, Jeera Pulao, 2 Desi Ghee Phulkas, 1 Butter Naan, Boondi Raita, Samosa, Gulab Jamun, Papad and Chutney.',
    1, 1, 5, 4.99, 20, 'Medium',
    'https://images.unsplash.com/photo-1680993032090-1ef7ea9b51e5?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'South Indian Banana Leaf Feast (दक्षिण भारत महा भोज)',
    'पारंपरिक थाली (Royal Thalis)',
    480,
    'Served traditionally on fresh green banana leaf: Sona Masoori Rice, Drumstick Sambar, Pepper Rasam, Malabar Avial, Cabbage Poriyal, Medu Vada, Appalam, Curd and Semiya Payasam.',
    1, 1, 2, 4.95, 18, 'Medium',
    'https://images.unsplash.com/photo-1787024231387-edccb8c44700?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Coastal Sea Food Maharaja Thali (समुद्री भोजन महा थाली)',
    'पारंपरिक थाली (Royal Thalis)',
    780,
    'Royal coastal seafood spread: Tandoori Pomfret piece, Goan Prawn Curry, Malabar Fish Fry, Steamed Basmati Rice, 2 Neer Dosas, Sol Kadhi, and Kokum Chutney.',
    0, 0, 3, 4.98, 22, 'Spicy',
    'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80'
  ],

  // ==========================================
  // 7. मिष्ठान एवं देसी पेय (SWEETS & BEVERAGES)
  // ==========================================
  [
    'Shahi Gulab Jamun Desi Ghee (शाही गुलाब जामुन)',
    'मिष्ठान एवं पेय (Sweets & Drinks)',
    140,
    'Golden fried mawa dumplings fried in pure desi ghee, soaked in warm rose water and cardamom sugar syrup, topped with sliced pistachios.',
    1, 1, 6, 4.96, 5, 'Mild',
    'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Kolkata Spongy Rosogolla (कोलकाता रसगुल्ला)',
    'मिष्ठान एवं पेय (Sweets & Drinks)',
    130,
    'Authentic soft, melt-in-mouth cottage cheese balls cooked in light bubbling cardamom sugar syrup.',
    1, 1, 4, 4.92, 5, 'Mild',
    'https://images.unsplash.com/photo-1714799263412-2e0c1f875959?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Royal Shahi Tukda with Kesar Rabdi (शाही टुकड़ा)',
    'मिष्ठान एवं पेय (Sweets & Drinks)',
    190,
    'Crisp ghee-fried bread triangles soaked in saffron syrup, layered with slow-reduced thick malai rabdi, silver vark (leaf), and roasted almonds.',
    1, 1, 6, 4.97, 8, 'Mild',
    'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Shahi Kesar Pista Lassi (शाही केसर लस्सी)',
    'मिष्ठान एवं पेय (Sweets & Drinks)',
    140,
    'Thick Punjabi sweet curd hand-churned in wooden madhani, served in chilled clay kullad with saffron syrup, crushed pistachio and a thick layer of malai.',
    1, 1, 6, 4.98, 5, 'Mild',
    'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Kullad Masala Chaas (कुल्हड़ मसाला छाछ)',
    'मिष्ठान एवं पेय (Sweets & Drinks)',
    90,
    'Traditional chilled buttermilk churned with roasted cumin seeds (bhuna jeera), rock salt, green chilies, ginger, and fresh mint in earthen clay pot.',
    1, 1, 5, 4.92, 5, 'Mild',
    'https://images.unsplash.com/photo-1556745753-b2904692b3cd?auto=format&fit=crop&w=800&q=80'
  ]
];

for (const dish of panIndianDishes) {
  insertMenu.run(...dish);
}

console.log(`Successfully seeded ${panIndianDishes.length} Pan-Indian Delicacies and 6 Master Chefs!`);
