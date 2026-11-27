const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'heritage_hotel.db');
const db = new Database(dbPath);

console.log('Adding South Indian Meals & Specials to database...');

const insertMenu = db.prepare(`
  INSERT INTO menu_items (name, category, price, description, is_veg, is_jain_possible, recommended_chef_id, rating, prep_time, spice_default, image_url)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const southSpecials = [
  // --- South Indian Meals & Thalis ---
  [
    'Tamil Nadu Royal Sapphire Meals (दक्षिण भारत महा थाली भोजन)',
    'दक्षिण भारत मील्स एवं स्पेशल (South Meals & Specials)',
    320,
    'Authentic full South Indian meal: Steamed Sona Masoori Rice, Pure Desi Ghee, Paruppu Podi, Drumstick Sambar, Tomato Pepper Rasam, Mor Kuzhambu, Poriyal, Kootu, Appalam, Curd, Pickle & Pal Payasam.',
    1, 1, 2, 4.97, 15, 'Medium',
    'https://images.unsplash.com/photo-1742281258189-3b933879867a?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Andhra Royal Bhojanam Meals (आंध्रा स्पेशल भोजणम्)',
    'दक्षिण भारत मील्स एवं स्पेशल (South Meals & Specials)',
    340,
    'Legendary spicy Andhra meal: Hot Steamed Rice, Pure Ghee, Spicy Gongura Pachadi, Kandi Podi, Andhra Sambar, Tomato Charu (Rasam), Majjiga Pulusu, Vadiyalu & Thick Curd.',
    1, 1, 2, 4.98, 15, 'Spicy',
    'https://images.unsplash.com/photo-1742281257707-0c7f7e5ca9c6?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Chettinad Non-Veg Special Feast Meals (चेत्तिनाड नॉन-वेज महा भोज)',
    'दक्षिण भारत मील्स एवं स्पेशल (South Meals & Specials)',
    490,
    'Royal Chettinad non-veg spread: Chettinad Chicken Varuval, Mutton Sukka gravy, Meen Kuzhambu (Fish curry), Steamed rice, Pepper Rasam, Sambar, boiled egg, Appalam & Payasam.',
    0, 0, 2, 4.99, 18, 'Spicy',
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Kerala Traditional Onam Sadya Meals (केरला सद्या स्पेशल)',
    'दक्षिण भारत मील्स एवं स्पेशल (South Meals & Specials)',
    380,
    'Traditional feast served on plantain banana leaf: Red Matta Rice, Parippu with Ghee, Sambar, Avial, Olan, Cabbage Thoran, Kalan, Banana Chips, Sarkara Varatti & Ada Pradhaman Payasam.',
    1, 1, 2, 4.96, 18, 'Medium',
    'https://images.unsplash.com/photo-1787024231387-edccb8c44700?auto=format&fit=crop&w=800&q=80'
  ],

  // --- South Indian Specials ---
  [
    'Ghee Sambar Button Mini Idli (14 Pcs) (घृत सांभर मिनी इडली)',
    'दक्षिण भारत मील्स एवं स्पेशल (South Meals & Specials)',
    150,
    'Fourteen bite-sized button steamed rice idlis drowned in a bowl of piping hot aromatic shallot-drumstick sambar, topped with a generous ladle of melted pure desi ghee and cilantro.',
    1, 1, 2, 4.95, 8, 'Mild',
    'https://images.unsplash.com/photo-1741376509047-66dae5df90f9?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Ven Pongal & Crispy Medu Vada Combo (वेण पोंगल एवं वड़ा)',
    'दक्षिण भारत मील्स एवं स्पेशल (South Meals & Specials)',
    170,
    'Temple style yellow moong dal & rice porridge tempered with crushed black pepper, cumin seeds, ginger, curry leaves and roasted cashews, paired with a crunchy medu vada.',
    1, 1, 2, 4.93, 10, 'Mild',
    'https://images.unsplash.com/photo-1730191843435-073792ba22bc?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Neer Dosa with Mangalorean Kori Gassi (नीर डोसा एवं चिकन करी)',
    'दक्षिण भारत मील्स एवं स्पेशल (South Meals & Specials)',
    360,
    'Four delicate, paper-thin melt-in-mouth rice crepes served with rich coconut-based traditional Mangalorean chicken gravy (Kori Gassi).',
    0, 0, 2, 4.94, 15, 'Medium',
    'https://images.unsplash.com/photo-1743517894265-c86ab035adef?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Madurai Kari Dosa Mutton Special (मदुरै मटन करी डोसा)',
    'दक्षिण भारत मील्स एवं स्पेशल (South Meals & Specials)',
    380,
    'Madurai street food masterpiece: thick spongy pan-seared dosa layered with beaten egg, minced spiced mutton keema, shallots and curry leaves.',
    0, 0, 2, 4.96, 15, 'Spicy',
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Ragi Mudde with Naati Koli Saaru (रागी मुड्डे एवं चिकन सारू)',
    'दक्षिण भारत मील्स एवं स्पेशल (South Meals & Specials)',
    370,
    'Karnataka rural delicacy: wholesome finger millet ragi ball served with piping hot country chicken (naati koli) thin pepper broth.',
    0, 0, 2, 4.92, 18, 'Spicy',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80'
  ],
  [
    'Madras Kumbakonam Degree Filter Coffee (मद्रास डिग्री फ़िल्टर कॉफ़ी)',
    'दक्षिण भारत मील्स एवं स्पेशल (South Meals & Specials)',
    80,
    'Authentic dark roast chicory coffee decoction frothed with boiled rich buffalo milk, served bubbling hot in traditional brass Davarah & Tumbler.',
    1, 1, 2, 4.98, 5, 'Mild',
    'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80'
  ]
];

for (const dish of southSpecials) {
  // Check if dish already exists to prevent duplicate
  const exists = db.prepare('SELECT id FROM menu_items WHERE name = ?').get(dish[0]);
  if (!exists) {
    insertMenu.run(...dish);
  }
}

console.log('Successfully added South Indian Meals & Specials!');
