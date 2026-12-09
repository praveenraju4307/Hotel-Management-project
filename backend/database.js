const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'heritage_hotel.db');
const db = new Database(dbPath);

// Enable foreign keys and WAL mode for smooth concurrency
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDatabase() {
  // 1. Chefs Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS chefs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      title TEXT NOT NULL,
      experience TEXT NOT NULL,
      specialty TEXT NOT NULL,
      rating REAL DEFAULT 4.9,
      avatar TEXT NOT NULL,
      status TEXT DEFAULT 'Available'
    );
  `);

  // 2. Menu Items Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT NOT NULL,
      is_veg INTEGER DEFAULT 1,
      is_jain_possible INTEGER DEFAULT 1,
      recommended_chef_id INTEGER,
      rating REAL DEFAULT 4.8,
      prep_time INTEGER DEFAULT 20,
      spice_default TEXT DEFAULT 'Medium',
      image_url TEXT NOT NULL,
      FOREIGN KEY (recommended_chef_id) REFERENCES chefs(id)
    );
  `);

  // 3. Tables Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS dining_tables (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_number TEXT UNIQUE NOT NULL,
      capacity INTEGER NOT NULL,
      section TEXT NOT NULL,
      status TEXT DEFAULT 'Available',
      qr_token TEXT NOT NULL
    );
  `);

  // 4. Table Reservations Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guest_name TEXT NOT NULL,
      guest_phone TEXT NOT NULL,
      guest_email TEXT,
      table_number TEXT NOT NULL,
      reservation_date TEXT NOT NULL,
      reservation_time TEXT NOT NULL,
      guests_count INTEGER NOT NULL,
      special_requests TEXT,
      status TEXT DEFAULT 'Confirmed',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 5. Hotel Rooms Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS hotel_rooms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      room_type TEXT NOT NULL,
      price_per_night REAL NOT NULL,
      capacity TEXT NOT NULL,
      size_sqft INTEGER NOT NULL,
      amenities TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      rating REAL DEFAULT 4.9,
      available_rooms INTEGER DEFAULT 4
    );
  `);

  // 5b. Individual Hotel Room Units (Specific Room Numbers with live Check-in / Check-out status)
  db.exec(`
    CREATE TABLE IF NOT EXISTS hotel_room_units (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room_number TEXT UNIQUE NOT NULL,
      room_type_id INTEGER NOT NULL,
      room_name TEXT NOT NULL,
      floor TEXT NOT NULL,
      wing TEXT NOT NULL,
      status TEXT DEFAULT 'Available',
      guest_name TEXT,
      guest_phone TEXT,
      guest_email TEXT,
      booking_ref TEXT,
      check_in_date TEXT,
      check_out_date TEXT,
      price_per_night REAL NOT NULL,
      key_card_code TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (room_type_id) REFERENCES hotel_rooms(id)
    );
  `);

  // 6. Hotel Room Bookings Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS room_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_ref TEXT UNIQUE NOT NULL,
      guest_name TEXT NOT NULL,
      guest_email TEXT NOT NULL,
      guest_phone TEXT NOT NULL,
      room_id INTEGER NOT NULL,
      room_number TEXT,
      check_in TEXT NOT NULL,
      check_out TEXT NOT NULL,
      nights INTEGER NOT NULL,
      guests_count INTEGER NOT NULL,
      total_price REAL NOT NULL,
      payment_method TEXT DEFAULT 'UPI',
      payment_status TEXT DEFAULT 'Confirmed',
      booking_status TEXT DEFAULT 'Confirmed',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (room_id) REFERENCES hotel_rooms(id)
    );
  `);

  try {
    db.exec(`ALTER TABLE room_bookings ADD COLUMN room_number TEXT;`);
  } catch (e) {}
  try {
    db.exec(`ALTER TABLE room_bookings ADD COLUMN booking_status TEXT DEFAULT 'Confirmed';`);
  } catch (e) {}

  // 6b. Room Service Requests Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS room_service_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      request_ref TEXT UNIQUE NOT NULL,
      room_number TEXT NOT NULL,
      guest_name TEXT NOT NULL,
      guest_phone TEXT,
      service_type TEXT NOT NULL,
      items_summary TEXT,
      total_amount REAL DEFAULT 0,
      payment_method TEXT DEFAULT 'Room Bill',
      payment_status TEXT DEFAULT 'Charged to Room',
      status TEXT DEFAULT 'Confirmed',
      special_instructions TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 7. Orders Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      table_number TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT,
      status TEXT DEFAULT 'Received', 
      serving_agent TEXT DEFAULT 'Smart Delivery Robot 🤖',
      subtotal REAL NOT NULL,
      tax_amount REAL NOT NULL,
      grand_total REAL NOT NULL,
      payment_method TEXT DEFAULT 'Cash',
      payment_status TEXT DEFAULT 'Pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 8. Order Items Table (with customization & chef)
  db.exec(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      menu_item_id INTEGER NOT NULL,
      item_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      chef_id INTEGER,
      chef_name TEXT,
      spice_level TEXT DEFAULT 'Medium',
      oil_level TEXT DEFAULT 'Normal',
      is_jain INTEGER DEFAULT 0,
      custom_notes TEXT,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (chef_id) REFERENCES chefs(id)
    );
  `);

  // 9. Ratings & Reviews Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER,
      customer_name TEXT NOT NULL,
      food_rating INTEGER NOT NULL,
      chef_rating INTEGER NOT NULL,
      hospitality_rating INTEGER NOT NULL,
      comment TEXT,
      chef_name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // --- AI ENGINE SCHEMA EXTENSIONS (5D Sensory Profiles & KDS Stage Timestamps) ---
  try {
    db.exec(`ALTER TABLE menu_items ADD COLUMN sensory_profile TEXT;`);
  } catch (e) {}

  const orderTimestampCols = ['received_at', 'cooking_at', 'ready_at', 'serving_at', 'delivered_at'];
  for (const col of orderTimestampCols) {
    try {
      db.exec(`ALTER TABLE orders ADD COLUMN ${col} DATETIME;`);
    } catch (e) {}
  }

  // Backfill received_at from created_at for legacy orders
  try {
    db.exec(`UPDATE orders SET received_at = created_at WHERE received_at IS NULL;`);
  } catch (e) {}

  // Seed default data if empty
  seedData();

  // Backfill 5D sensory_profile JSON [heat, richness, cooling, texture, satiety] on menu_items
  try {
    const { inferSensoryVector } = require('./ai/sensoryOptimizer');
    const itemsWithoutProfile = db.prepare('SELECT * FROM menu_items WHERE sensory_profile IS NULL').all();
    if (itemsWithoutProfile.length > 0) {
      const updateSensory = db.prepare('UPDATE menu_items SET sensory_profile = ? WHERE id = ?');
      const backfillTx = db.transaction((rows) => {
        for (const row of rows) {
          const vec = inferSensoryVector(row);
          updateSensory.run(JSON.stringify(vec), row.id);
        }
      });
      backfillTx(itemsWithoutProfile);
    }
  } catch (e) {
    console.warn('Sensory profile backfill warning:', e.message);
  }
}

function seedData() {
  const chefCount = db.prepare('SELECT COUNT(*) as count FROM chefs').get().count;
  if (chefCount === 0) {
    console.log('Seeding initial chefs data...');
    const insertChef = db.prepare(`
      INSERT INTO chefs (name, title, experience, specialty, rating, avatar, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertChef.run(
      'Chef Sanjeev Varma',
      'Grand Master Chef & Tandoor Specialist',
      '24 Years Experience',
      'Royal Awadhi Kebabs, Clay Oven Delicacies & Rich Gravies',
      4.95,
      'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=400&q=80',
      'Active in Kitchen'
    );

    insertChef.run(
      'Chef Ananya Sen',
      'Executive Chef - Mughlai & Biryani Connoisseur',
      '19 Years Experience',
      'Slow-Cooked Dum Biryanis, Saffron Infusions & Nizami Curries',
      4.92,
      'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?auto=format&fit=crop&w=400&q=80',
      'Active in Kitchen'
    );

    insertChef.run(
      'Chef Raghavan Iyer',
      'Master Chef - Royal South & Traditional Thalis',
      '21 Years Experience',
      'Kerala Spices, Chettinad Curries & Traditional Sattvik Recipes',
      4.88,
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=400&q=80',
      'Active in Kitchen'
    );

    insertChef.run(
      'Chef Priya Sharma',
      'Patissier & Royal Shahi Mithai Artisan',
      '14 Years Experience',
      'Shahi Tukda, Kesar Phirni, Kulfi & Artisanal Fusion Sweets',
      4.90,
      'https://images.unsplash.com/photo-1607631568010-a87245c0daf8?auto=format&fit=crop&w=400&q=80',
      'Active in Kitchen'
    );
  }

  const menuCount = db.prepare('SELECT COUNT(*) as count FROM menu_items').get().count;
  if (menuCount === 0) {
    console.log('Seeding royal Indian menu items...');
    const insertMenu = db.prepare(`
      INSERT INTO menu_items (name, category, price, description, is_veg, is_jain_possible, recommended_chef_id, rating, prep_time, spice_default, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const dishes = [
      // Starters
      [
        'Paneer Tikka Angaara',
        'Starters',
        380,
        'Cottage cheese cubes marinated in smoked Kashmiri red chili, mustard oil & hung curd char-grilled in tandoor.',
        1, 1, 1, 4.9, 15, 'Medium',
        'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80'
      ],
      [
        'Murgh Malai Kebab',
        'Starters',
        460,
        'Melt-in-mouth chicken chunks infused with green cardamom, cream, melted cheese and roasted over charcoal.',
        0, 0, 1, 4.9, 18, 'Mild',
        'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80'
      ],
      [
        'Dahi Ke Kebab (Shahi Awadhi)',
        'Starters',
        360,
        'Crispy exterior with silken hung yogurt, crushed peppercorns and fresh herbs.',
        1, 1, 1, 4.8, 12, 'Mild',
        'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80'
      ],
      [
        'Tandoori Jhinga (Prawns)',
        'Starters',
        620,
        'Jumbo Arabian sea prawns marinated in ajwain, turmeric, crushed pepper and roasted in high heat clay oven.',
        0, 0, 1, 4.9, 15, 'Spicy',
        'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80'
      ],

      // Royal Main Course
      [
        'Dal Makhani Shahi Darbar',
        'Main Course',
        390,
        'Slow cooked black lentils simmered for 24 hours over slow flame with churned white butter, tomatoes and cream.',
        1, 1, 1, 4.95, 15, 'Mild',
        'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'
      ],
      [
        'Butter Chicken Rajputana',
        'Main Course',
        520,
        'Smoked tandoori chicken simmered in a velvet satin tomato butter gravy perfumed with dried fenugreek leaves (Kasuri Methi).',
        0, 0, 2, 4.95, 20, 'Medium',
        'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80'
      ],
      [
        'Paneer Lababdar',
        'Main Course',
        420,
        'Succulent paneer batons simmered in a luscious onion-tomato and cashew gravy spiced with hand-ground garam masala.',
        1, 1, 2, 4.85, 18, 'Medium',
        'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80'
      ],
      [
        'Nalli Gosht Rogan Josh',
        'Main Course',
        640,
        'Kashmiri delicacy of tender lamb shanks braised in aromatic spices, ratanjot and mountain saffron broth.',
        0, 0, 2, 4.9, 25, 'Spicy',
        'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80'
      ],

      // Biryani & Rice
      [
        'Dum Pukht Lucknowi Mutton Biryani',
        'Biryani & Rice',
        590,
        'Fragrant aged Basmati rice and tender baby goat layered with saffron milk, rose water and sealed in earthen handi.',
        0, 0, 2, 4.95, 25, 'Medium',
        'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80'
      ],
      [
        'Shahi Subz Dum Biryani',
        'Biryani & Rice',
        420,
        'Seasonal garden vegetables, golden paneer, caramelized shallots and basmati rice sealed with dough lid and slow steamed.',
        1, 1, 2, 4.85, 20, 'Medium',
        'https://images.unsplash.com/photo-1642821373181-696a54913e9a?auto=format&fit=crop&w=600&q=80'
      ],

      // Tandoori Breads
      [
        'Garlic & Butter Naan Basket',
        'Breads',
        140,
        'Freshly slapped fermented dough baked crisp in tandoor, brushed generously with garlic butter and fresh cilantro.',
        1, 0, 1, 4.8, 8, 'Mild',
        'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=600&q=80'
      ],
      [
        'Lachha Paratha Shahi Ghee',
        'Breads',
        110,
        'Multi-layered crisp whole wheat flatbread folded with pure desi ghee and carom seeds.',
        1, 1, 1, 4.75, 8, 'Mild',
        'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80'
      ],

      // Traditional Thalis
      [
        'Maharaja Grand Royal Thali',
        'Traditional Thali',
        750,
        'Elaborate feast: 2 Starters, Dal Makhani, Paneer Lababdar, Kofta, Pulao, 2 Naans, Raita, Salad, and Gulab Jamun.',
        1, 1, 3, 4.98, 20, 'Medium',
        'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?auto=format&fit=crop&w=600&q=80'
      ],

      // Desserts & Beverages
      [
        'Shahi Tukda with Rabdi & Silver Vark',
        'Desserts',
        220,
        'Crispy ghee fried bread soaked in saffron syrup, smothered with thickened cardamom rabdi and roasted nuts.',
        1, 1, 4, 4.9, 10, 'Mild',
        'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=600&q=80'
      ],
      [
        'Royal Kesar Pista Kulfi',
        'Desserts',
        180,
        'Traditional frozen dessert of condensed saffron milk, roasted pistachios and almond flakes served on a bamboo stick.',
        1, 1, 4, 4.85, 5, 'Mild',
        'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80'
      ],
      [
        'Heritage Kesar Masala Lassi',
        'Beverages',
        160,
        'Thick hand-churned yogurt beverage perfumed with Kashmiri saffron, rose petals, dry fruits and a dollop of fresh malai.',
        1, 1, 4, 4.9, 5, 'Mild',
        'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80'
      ]
    ];

    for (const dish of dishes) {
      insertMenu.run(...dish);
    }
  }

  // Dining Tables Seed
  const tableCount = db.prepare('SELECT COUNT(*) as count FROM dining_tables').get().count;
  if (tableCount === 0) {
    console.log('Seeding dining tables...');
    const insertTable = db.prepare(`
      INSERT INTO dining_tables (table_number, capacity, section, status, qr_token)
      VALUES (?, ?, ?, ?, ?)
    `);

    for (let i = 1; i <= 12; i++) {
      const numStr = i < 10 ? `Table 0${i}` : `Table ${i}`;
      const capacity = i % 3 === 0 ? 6 : (i % 2 === 0 ? 4 : 2);
      const section = i <= 4 ? 'Royal Courtyard (AC)' : (i <= 8 ? 'Maharaja Family Hall' : 'Heritage Terrace Garden');
      const qrToken = `QR-HERITAGE-TBL-${i}`;
      insertTable.run(numStr, capacity, section, 'Available', qrToken);
    }
  }

  // Hotel Rooms Seed
  const roomCount = db.prepare('SELECT COUNT(*) as count FROM hotel_rooms').get().count;
  if (roomCount === 0) {
    console.log('Seeding luxury hotel rooms...');
    const insertRoom = db.prepare(`
      INSERT INTO hotel_rooms (name, room_type, price_per_night, capacity, size_sqft, amenities, description, image_url, rating, available_rooms)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertRoom.run(
      'Deluxe Heritage King Room',
      'Deluxe',
      4500,
      '2 Guests (1 King Bed)',
      450,
      JSON.stringify(['High-Speed WiFi', 'Royal Heritage Breakfast', 'Marble Rain Shower', 'Smart 4K TV', '24/7 Room Service']),
      'Warm Rajput woodwork, plush king-size bed, handcrafted furniture and views of the serene courtyard fountain.',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
      4.85,
      6
    );

    insertRoom.run(
      'Royal Rajputana Palace Suite',
      'Executive Suite',
      7800,
      '3 Guests (1 King Bed + Daybed)',
      680,
      JSON.stringify(['Palace Balcony', 'Butler Service on Call', 'Jacuzzi Bathtub', 'Complimentary High Tea', 'Airport Limousine Pickup']),
      'Authentic Jharokha window seating overlooking the illuminated gardens, ornate ceilings and master ensuite bathroom.',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
      4.94,
      4
    );

    insertRoom.run(
      'Maharaja Grand Presidential Suite',
      'Presidential',
      14500,
      '4 Guests (2 Bedrooms)',
      1200,
      JSON.stringify(['Dedicated Royal Butler', 'Private Plunge Pool', 'Dining Pavilion for 6', 'Complimentary Champagne & Wine', 'Royal Spa Access']),
      'The crown jewel of Swagatam Heritage: antique silver gilded mirrors, expansive living room, handcrafted silk draperies and private terrace.',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80',
      4.99,
      2
    );

    insertRoom.run(
      'Peacock Garden Villa Suite',
      'Garden Villa',
      9200,
      '3 Guests (1 King Bed)',
      850,
      JSON.stringify(['Private Garden Verandah', 'Outdoor Sun Loungers', 'Deep Soaking Tub', 'Organic Ayurvedic Amenities', 'Chef Special Breakfast']),
      'Surrounded by fragrant jasmine and bougainvillea flora, offering tranquil serenity and private butler-served in-room dining.',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
      4.91,
      3
    );
  }

  // Seed Physical Room Units with numbers, availability and check-in / check-out status
  const unitCount = db.prepare('SELECT COUNT(*) as count FROM hotel_room_units').get().count;
  if (unitCount === 0) {
    console.log('Seeding physical room units with numbers and check-in/out statuses...');
    const insertUnit = db.prepare(`
      INSERT INTO hotel_room_units (
        room_number, room_type_id, room_name, floor, wing, status,
        guest_name, guest_phone, guest_email, booking_ref, check_in_date, check_out_date,
        price_per_night, key_card_code
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const units = [
      // Deluxe Heritage King Rooms (101 - 106)
      ['Room 101', 1, 'Deluxe Heritage King Room', '1st Floor', 'East Courtyard Wing', 'Available', null, null, null, null, null, null, 4500, 'KEY-101'],
      ['Room 102', 1, 'Deluxe Heritage King Room', '1st Floor', 'East Courtyard Wing', 'Checked In', 'Praveen Kumar', '+91 80980 31649', 'praveen@heritage.com', 'SH-283465', '2026-10-14', '2026-10-16', 4500, 'KEY-102'],
      ['Room 103', 1, 'Deluxe Heritage King Room', '1st Floor', 'West Courtyard Wing', 'Available', null, null, null, null, null, null, 4500, 'KEY-103'],
      ['Room 104', 1, 'Deluxe Heritage King Room', '1st Floor', 'West Courtyard Wing', 'Reserved', 'Rajesh Sharma', '+91 98290 11223', 'rajesh.sharma@gmail.com', 'SH-449102', '2026-10-16', '2026-10-18', 4500, 'KEY-104'],
      ['Room 105', 1, 'Deluxe Heritage King Room', '1st Floor', 'Poolside Garden Wing', 'Available', null, null, null, null, null, null, 4500, 'KEY-105'],
      ['Room 106', 1, 'Deluxe Heritage King Room', '1st Floor', 'Poolside Garden Wing', 'Checked Out', 'Kavita Chawla', '+91 94140 55667', 'kavita@yahoo.com', 'SH-110293', '2026-10-12', '2026-10-15', 4500, 'KEY-106'],

      // Royal Rajputana Palace Suites (201 - 204)
      ['Suite 201', 2, 'Royal Rajputana Palace Suite', '2nd Floor', 'Palace Garden View', 'Available', null, null, null, null, null, null, 7800, 'KEY-201'],
      ['Suite 202', 2, 'Royal Rajputana Palace Suite', '2nd Floor', 'Palace Garden View', 'Checked In', 'Vikramaditya Rathore', '+91 98765 12345', 'rathore.vikram@gmail.com', 'SH-772910', '2026-10-13', '2026-10-17', 7800, 'KEY-202'],
      ['Suite 203', 2, 'Royal Rajputana Palace Suite', '2nd Floor', 'Royal Jharokha Wing', 'Reserved', 'Dr. Sunita Sen', '+91 97110 33445', 'sunita.sen@aiims.edu', 'SH-881203', '2026-10-15', '2026-10-18', 7800, 'KEY-203'],
      ['Suite 204', 2, 'Royal Rajputana Palace Suite', '2nd Floor', 'Royal Jharokha Wing', 'Available', null, null, null, null, null, null, 7800, 'KEY-204'],

      // Maharaja Grand Presidential Suites (301 - 302)
      ['Suite 301', 3, 'Maharaja Grand Presidential Suite', '3rd Floor', 'Palace Terrace Penthouse', 'Available', null, null, null, null, null, null, 14500, 'KEY-301'],
      ['Suite 302', 3, 'Maharaja Grand Presidential Suite', '3rd Floor', 'Maharaja Imperial Wing', 'Reserved', 'Aditya Birla', '+91 99200 44556', 'aditya@birla-corp.in', 'SH-992384', '2026-10-17', '2026-10-20', 14500, 'KEY-302'],

      // Peacock Garden Villa Suites (401 - 403)
      ['Villa 401', 4, 'Peacock Garden Villa Suite', 'Ground Floor', 'Peacock Sanctuary', 'Available', null, null, null, null, null, null, 9200, 'KEY-401'],
      ['Villa 402', 4, 'Peacock Garden Villa Suite', 'Ground Floor', 'Peacock Sanctuary', 'Checked In', 'Meenakshi Sundaram', '+91 98400 88990', 'meenakshi@chennai.in', 'SH-331049', '2026-10-14', '2026-10-19', 9200, 'KEY-402'],
      ['Villa 403', 4, 'Peacock Garden Villa Suite', 'Ground Floor', 'Jasmine Flora Grove', 'Available', null, null, null, null, null, null, 9200, 'KEY-403']
    ];

    for (const unit of units) {
      insertUnit.run(...unit);
    }
  }
}

// Call initialization
initDatabase();

module.exports = db;
