const map = {
  'Maharaja Grand Royal Thali': 'https://images.unsplash.com/photo-1680993032090-1ef7ea9b51e5?auto=format&fit=crop&w=800&q=80',
  'South Indian Banana Leaf Feast': 'https://images.unsplash.com/photo-1787024231387-edccb8c44700?auto=format&fit=crop&w=800&q=80',
  'Tamil Nadu Royal Sapphire Meals': 'https://images.unsplash.com/photo-1742281258189-3b933879867a?auto=format&fit=crop&w=800&q=80',
  'Andhra Royal Bhojanam Meals': 'https://images.unsplash.com/photo-1742281257707-0c7f7e5ca9c6?auto=format&fit=crop&w=800&q=80',
  'Kerala Traditional Onam Sadya Meals': 'https://images.unsplash.com/photo-1787024231387-edccb8c44700?auto=format&fit=crop&w=800&q=80',
  'Mysore Masala Dosa': 'https://images.unsplash.com/photo-1743615467204-8fdaa85ff2db?auto=format&fit=crop&w=800&q=80',
  'Benne Dosa Davangere': 'https://images.unsplash.com/photo-1751560455942-f859f1215826?auto=format&fit=crop&w=800&q=80',
  'Ghee Podi Roast Dosa': 'https://images.unsplash.com/photo-1743517894265-c86ab035adef?auto=format&fit=crop&w=800&q=80',
  'Cheese Paneer Burst Dosa': 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80',
  'Rava Onion Masala Dosa': 'https://images.unsplash.com/photo-1751560455942-f859f1215826?auto=format&fit=crop&w=800&q=80',
  'Kanchipuram Ghee Idli & Medu Vada Platter': 'https://images.unsplash.com/photo-1741376509047-66dae5df90f9?auto=format&fit=crop&w=800&q=80',
  'Ghee Sambar Button Mini Idli': 'https://images.unsplash.com/photo-1741376509047-66dae5df90f9?auto=format&fit=crop&w=800&q=80',
  'Ven Pongal & Crispy Medu Vada Combo': 'https://images.unsplash.com/photo-1730191843435-073792ba22bc?auto=format&fit=crop&w=800&q=80',
  'Surati Khaman Dhokla & Khandvi': 'https://images.unsplash.com/photo-1714799263291-272975db795a?auto=format&fit=crop&w=800&q=80',
  'Shahi Gulab Jamun Desi Ghee': 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=800&q=80',
  'Kolkata Spongy Rosogolla': 'https://images.unsplash.com/photo-1714799263412-2e0c1f875959?auto=format&fit=crop&w=800&q=80',
  'Mumbai Chowpatty Butter Pav Bhaji': 'https://images.unsplash.com/photo-1787324263187-f771b4051407?auto=format&fit=crop&w=800&q=80',
  'Amritsari Chole Bhature': 'https://images.unsplash.com/photo-1780504863220-514ba37dcba0?auto=format&fit=crop&w=800&q=80',
  'Paneer Tikka Angaara': 'https://images.unsplash.com/photo-1666001120694-3ebe8fd207be?auto=format&fit=crop&w=800&q=80',
  'Garlic & Butter Naan Basket': 'https://images.unsplash.com/photo-1781332143834-19a40f746cd9?auto=format&fit=crop&w=800&q=80',
  'Kolkata Nizam Style Double Egg Chicken Roll': 'https://images.unsplash.com/photo-1787472742133-031fc734b96f?auto=format&fit=crop&w=800&q=80',
  'Shahi Kesar Pista Lassi': 'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=800&q=80',
  'Madras Kumbakonam Degree Filter Coffee': 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
  'British Beer-Battered Fish and Chips': 'https://images.unsplash.com/photo-1579208575657-c595a05383b7?auto=format&fit=crop&w=800&q=80',
  'Classic French Lobster Thermidor': 'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?auto=format&fit=crop&w=800&q=80',
  'Pan-Seared Atlantic Salmon': 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80',
  'Spanish Seafood Paella Royal': 'https://images.unsplash.com/photo-1534080564583-6be75777b70a?auto=format&fit=crop&w=800&q=80',
  'Garlic Butter Jumbo Tiger Prawn Scampi': 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=800&q=80',
  'Creamy Tuscan Garlic Butter Chilean Seabass': 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
  'Mediterranean Char-Grilled Octopus Tentacles': 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=800&q=80',
  'Maryland Jumbo Lump Crab Cakes': 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=800&q=80',
  'New England Creamy Seafood Chowder in Bread Bowl': 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80',
  'Italian Seafood Marinara Linguine Pasta': 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
  'Crispy Calamari Fritti with Garlic Aioli': 'https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=800&q=80',
  'Grilled Mediterranean Whole Sea Bass': 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80'
};

async function testAll() {
  let ok = 0, fail = 0;
  for (const [key, url] of Object.entries(map)) {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (res.status === 200) {
        ok++;
        console.log(`[OK] ${key}`);
      } else {
        console.log(`[FAIL] ${key}: status ${res.status}`);
        fail++;
      }
    } catch (e) {
      console.log(`[ERROR] ${key}: ${e.message}`);
      fail++;
    }
  }
  console.log(`Results: ${ok} succeeded, ${fail} failed.`);
}
testAll();
