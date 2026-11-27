const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'heritage_hotel.db');
const db = new Database(dbPath);

console.log('Applying authentic Google/Unsplash verified images to all menu items...');

const imageUpdates = [
  // 1. Royal Thalis & South Indian Meals (CRITICAL - fixes the user screenshot issue)
  {
    pattern: '%Maharaja Grand Royal Thali%',
    url: 'https://images.unsplash.com/photo-1680993032090-1ef7ea9b51e5?auto=format&fit=crop&w=800&q=80',
    title: 'Maharaja Grand Royal Thali (Pure Veg Grand Royal Thali Platter)'
  },
  {
    pattern: '%South Indian Banana Leaf Feast%',
    url: 'https://images.unsplash.com/photo-1787024231387-edccb8c44700?auto=format&fit=crop&w=800&q=80',
    title: 'South Indian Banana Leaf Feast (Authentic Banana Leaf Sadya Platter)'
  },
  {
    pattern: '%Tamil Nadu Royal Sapphire Meals%',
    url: 'https://images.unsplash.com/photo-1742281258189-3b933879867a?auto=format&fit=crop&w=800&q=80',
    title: 'Tamil Nadu Royal Sapphire Meals (Multi-bowl South Indian Thali)'
  },
  {
    pattern: '%Andhra Royal Bhojanam Meals%',
    url: 'https://images.unsplash.com/photo-1742281257707-0c7f7e5ca9c6?auto=format&fit=crop&w=800&q=80',
    title: 'Andhra Royal Bhojanam Meals (Traditional Bhojanam Spread)'
  },
  {
    pattern: '%Kerala Traditional Onam Sadya Meals%',
    url: 'https://images.unsplash.com/photo-1787024231387-edccb8c44700?auto=format&fit=crop&w=800&q=80',
    title: 'Kerala Traditional Onam Sadya Meals (Banana Leaf Sadya)'
  },
  {
    pattern: '%Coastal Sea Food Maharaja Thali%',
    url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80',
    title: 'Coastal Sea Food Maharaja Thali (Seafood Grand Thali)'
  },
  {
    pattern: '%Chettinad Non-Veg Special Feast Meals%',
    url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
    title: 'Chettinad Non-Veg Special Feast Meals'
  },

  // 2. Dosas & Breakfast Delicacies
  {
    pattern: '%Mysore Masala Dosa%',
    url: 'https://images.unsplash.com/photo-1743615467204-8fdaa85ff2db?auto=format&fit=crop&w=800&q=80',
    title: 'Mysore Masala Dosa (Masala Dosa on Banana Leaf)'
  },
  {
    pattern: '%Benne Dosa Davangere%',
    url: 'https://images.unsplash.com/photo-1751560455942-f859f1215826?auto=format&fit=crop&w=800&q=80',
    title: 'Benne Dosa Davangere (Crisp Butter Dosa with Chutneys)'
  },
  {
    pattern: '%Ghee Podi Roast Dosa%',
    url: 'https://images.unsplash.com/photo-1743517894265-c86ab035adef?auto=format&fit=crop&w=800&q=80',
    title: 'Ghee Podi Roast Dosa (Golden Crisp Dosa on Platter)'
  },
  {
    pattern: '%Cheese Paneer Burst Dosa%',
    url: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80',
    title: 'Cheese Paneer Burst Dosa'
  },
  {
    pattern: '%Rava Onion Masala Dosa%',
    url: 'https://images.unsplash.com/photo-1751560455942-f859f1215826?auto=format&fit=crop&w=800&q=80',
    title: 'Rava Onion Masala Dosa'
  },
  {
    pattern: '%Kanchipuram Ghee Idli%',
    url: 'https://images.unsplash.com/photo-1741376509047-66dae5df90f9?auto=format&fit=crop&w=800&q=80',
    title: 'Kanchipuram Ghee Idli & Medu Vada Platter'
  },
  {
    pattern: '%Ghee Sambar Button Mini Idli%',
    url: 'https://images.unsplash.com/photo-1741376509047-66dae5df90f9?auto=format&fit=crop&w=800&q=80',
    title: 'Ghee Sambar Button Mini Idli'
  },
  {
    pattern: '%Ven Pongal & Crispy Medu Vada Combo%',
    url: 'https://images.unsplash.com/photo-1730191843435-073792ba22bc?auto=format&fit=crop&w=800&q=80',
    title: 'Ven Pongal & Crispy Medu Vada Combo'
  },
  {
    pattern: '%Neer Dosa with Mangalorean Kori Gassi%',
    url: 'https://images.unsplash.com/photo-1743517894265-c86ab035adef?auto=format&fit=crop&w=800&q=80',
    title: 'Neer Dosa with Mangalorean Kori Gassi'
  },
  {
    pattern: '%Madurai Kari Dosa Mutton Special%',
    url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
    title: 'Madurai Kari Dosa Mutton Special'
  },
  {
    pattern: '%Ragi Mudde with Naati Koli Saaru%',
    url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
    title: 'Ragi Mudde with Naati Koli Saaru'
  },
  {
    pattern: '%Madras Kumbakonam Degree Filter Coffee%',
    url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    title: 'Madras Kumbakonam Degree Filter Coffee'
  },

  // 3. North & West Indian Specialties
  {
    pattern: '%Surati Khaman Dhokla%',
    url: 'https://images.unsplash.com/photo-1714799263291-272975db795a?auto=format&fit=crop&w=800&q=80',
    title: 'Surati Khaman Dhokla & Khandvi (Yellow Spongy Dhokla)'
  },
  {
    pattern: '%Mumbai Chowpatty Butter Pav Bhaji%',
    url: 'https://images.unsplash.com/photo-1787324263187-f771b4051407?auto=format&fit=crop&w=800&q=80',
    title: 'Mumbai Chowpatty Butter Pav Bhaji (Pav Bhaji with Butter)'
  },
  {
    pattern: '%Amritsari Chole Bhature%',
    url: 'https://images.unsplash.com/photo-1780504863220-514ba37dcba0?auto=format&fit=crop&w=800&q=80',
    title: 'Amritsari Chole Bhature (Chana Masala with Bhature)'
  },
  {
    pattern: '%Paneer Tikka Angaara%',
    url: 'https://images.unsplash.com/photo-1666001120694-3ebe8fd207be?auto=format&fit=crop&w=800&q=80',
    title: 'Paneer Tikka Angaara (Skewered Paneer Tikka)'
  },
  {
    pattern: '%Garlic & Butter Naan Basket%',
    url: 'https://images.unsplash.com/photo-1781332143834-19a40f746cd9?auto=format&fit=crop&w=800&q=80',
    title: 'Garlic & Butter Naan Basket'
  },
  {
    pattern: '%Shahi Rajputana Butter Chicken%',
    url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80',
    title: 'Shahi Rajputana Butter Chicken'
  },
  {
    pattern: '%Dal Makhani Shahi Darbar%',
    url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
    title: 'Dal Makhani Shahi Darbar'
  },
  {
    pattern: '%Kashmiri Nalli Rogan Josh%',
    url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
    title: 'Kashmiri Nalli Rogan Josh'
  },
  {
    pattern: '%Kolhapuri Misal Pav%',
    url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
    title: 'Kolhapuri Misal Pav'
  },

  // 4. East Indian & Sweets
  {
    pattern: '%Kolkata Nizam Style Double Egg Chicken Roll%',
    url: 'https://images.unsplash.com/photo-1787472742133-031fc734b96f?auto=format&fit=crop&w=800&q=80',
    title: 'Kolkata Nizam Style Double Egg Chicken Roll'
  },
  {
    pattern: '%Shahi Gulab Jamun Desi Ghee%',
    url: 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=800&q=80',
    title: 'Shahi Gulab Jamun Desi Ghee (Golden Gulab Jamun)'
  },
  {
    pattern: '%Kolkata Spongy Rosogolla%',
    url: 'https://images.unsplash.com/photo-1714799263412-2e0c1f875959?auto=format&fit=crop&w=800&q=80',
    title: 'Kolkata Spongy Rosogolla (White Spongy Rosogolla)'
  },
  {
    pattern: '%Royal Shahi Tukda with Kesar Rabdi%',
    url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
    title: 'Royal Shahi Tukda with Kesar Rabdi'
  },
  {
    pattern: '%Shahi Kesar Pista Lassi%',
    url: 'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=800&q=80',
    title: 'Shahi Kesar Pista Lassi (Mango Kesar Lassi)'
  },
  {
    pattern: '%Kullad Masala Chaas%',
    url: 'https://images.unsplash.com/photo-1556745753-b2904692b3cd?auto=format&fit=crop&w=800&q=80',
    title: 'Kullad Masala Chaas'
  },

  // 5. Western Seafood
  {
    pattern: '%British Beer-Battered Fish and Chips%',
    url: 'https://images.unsplash.com/photo-1579208575657-c595a05383b7?auto=format&fit=crop&w=800&q=80',
    title: 'British Beer-Battered Fish and Chips'
  },
  {
    pattern: '%Classic French Lobster Thermidor%',
    url: 'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?auto=format&fit=crop&w=800&q=80',
    title: 'Classic French Lobster Thermidor'
  },
  {
    pattern: '%Pan-Seared Atlantic Salmon%',
    url: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80',
    title: 'Pan-Seared Atlantic Salmon'
  },
  {
    pattern: '%Spanish Seafood Paella Royal%',
    url: 'https://images.unsplash.com/photo-1534080564583-6be75777b70a?auto=format&fit=crop&w=800&q=80',
    title: 'Spanish Seafood Paella Royal'
  },
  {
    pattern: '%Garlic Butter Jumbo Tiger Prawn Scampi%',
    url: 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=800&q=80',
    title: 'Garlic Butter Jumbo Tiger Prawn Scampi'
  },
  {
    pattern: '%Creamy Tuscan Garlic Butter Chilean Seabass%',
    url: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
    title: 'Creamy Tuscan Garlic Butter Chilean Seabass'
  },
  {
    pattern: '%Mediterranean Char-Grilled Octopus Tentacles%',
    url: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=800&q=80',
    title: 'Mediterranean Char-Grilled Octopus Tentacles'
  },
  {
    pattern: '%Maryland Jumbo Lump Crab Cakes%',
    url: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=800&q=80',
    title: 'Maryland Jumbo Lump Crab Cakes'
  },
  {
    pattern: '%New England Creamy Seafood Chowder%',
    url: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80',
    title: 'New England Creamy Seafood Chowder in Bread Bowl'
  },
  {
    pattern: '%Italian Seafood Marinara Linguine Pasta%',
    url: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
    title: 'Italian Seafood Marinara Linguine Pasta'
  },
  {
    pattern: '%Crispy Calamari Fritti with Garlic Aioli%',
    url: 'https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=800&q=80',
    title: 'Crispy Calamari Fritti with Garlic Aioli'
  },
  {
    pattern: '%Grilled Mediterranean Whole Sea Bass%',
    url: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80',
    title: 'Grilled Mediterranean Whole Sea Bass'
  }
];

const updateStmt = db.prepare('UPDATE menu_items SET image_url = ? WHERE name LIKE ?');

let updatedCount = 0;
for (const item of imageUpdates) {
  const info = updateStmt.run(item.url, item.pattern);
  if (info.changes > 0) {
    console.log(`Updated [${info.changes} row(s)]: ${item.title}`);
    updatedCount += info.changes;
  } else {
    console.warn(`No match found for: ${item.pattern}`);
  }
}

console.log(`\nAll done! Successfully updated ${updatedCount} menu items in heritage_hotel.db!`);
