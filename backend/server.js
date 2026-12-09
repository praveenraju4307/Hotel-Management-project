const express = require('express');
const cors = require('cors');
const db = require('./database');
const { inferSensoryVector, analyzeAndOptimizeBasket } = require('./ai/sensoryOptimizer');
const { recommendChefForDish, checkJainAndAllergenConflicts } = require('./ai/chefBandit');
const { scheduleKdsOrders, predictOrderEta } = require('./ai/kdsScheduler');
const { analyzeReviewsAndCalibration } = require('./ai/reviewAnalyzer');
const { smartMenuSearch, recommendBestTable, getStayConciergeBundles } = require('./ai/conciergeAi');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- CHEFS ---
app.get('/api/chefs', (req, res) => {
  try {
    const chefs = db.prepare('SELECT * FROM chefs ORDER BY rating DESC').all();
    res.json(chefs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- MENU ---
app.get('/api/menu', (req, res) => {
  try {
    const { category, vegOnly } = req.query;
    let query = `
      SELECT m.*, c.name as chef_name, c.specialty as chef_specialty 
      FROM menu_items m
      LEFT JOIN chefs c ON m.recommended_chef_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (category && category !== 'All') {
      query += ` AND m.category = ?`;
      params.push(category);
    }
    if (vegOnly === 'true') {
      query += ` AND m.is_veg = 1`;
    }

    query += ` ORDER BY m.category, m.id`;
    const items = db.prepare(query).all(...params);
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new dish
app.post('/api/menu', (req, res) => {
  try {
    const {
      name,
      category,
      price,
      description,
      is_veg,
      is_jain_possible,
      recommended_chef_id,
      rating,
      prep_time,
      spice_default,
      image_url
    } = req.body;

    if (!name || !category || price === undefined) {
      return res.status(400).json({ error: 'Name, category, and price are required' });
    }

    const defaultImg = is_veg ? 
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80' : 
      'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80';

    const sensoryProfile = JSON.stringify(
      inferSensoryVector({
        name,
        category,
        description: description || '',
        spice_default: spice_default || 'Medium',
      })
    );

    const insert = db.prepare(`
      INSERT INTO menu_items (
        name, category, price, description, is_veg, is_jain_possible,
        recommended_chef_id, rating, prep_time, spice_default, image_url, sensory_profile
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insert.run(
      name,
      category,
      Number(price),
      description || 'Specially crafted by our master chefs.',
      is_veg ? 1 : 0,
      is_jain_possible ? 1 : 0,
      recommended_chef_id ? Number(recommended_chef_id) : 1,
      rating ? Number(rating) : 4.8,
      prep_time ? Number(prep_time) : 15,
      spice_default || 'Medium',
      image_url || defaultImg,
      sensoryProfile
    );

    const created = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ success: true, item: created });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update dish
app.put('/api/menu/:id', (req, res) => {
  try {
    const {
      name,
      category,
      price,
      description,
      is_veg,
      is_jain_possible,
      recommended_chef_id,
      rating,
      prep_time,
      spice_default,
      image_url
    } = req.body;

    const existing = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Dish not found' });
    }

    const update = db.prepare(`
      UPDATE menu_items SET
        name = ?,
        category = ?,
        price = ?,
        description = ?,
        is_veg = ?,
        is_jain_possible = ?,
        recommended_chef_id = ?,
        rating = ?,
        prep_time = ?,
        spice_default = ?,
        image_url = ?
      WHERE id = ?
    `);

    update.run(
      name !== undefined ? name : existing.name,
      category !== undefined ? category : existing.category,
      price !== undefined ? Number(price) : existing.price,
      description !== undefined ? description : existing.description,
      is_veg !== undefined ? (is_veg ? 1 : 0) : existing.is_veg,
      is_jain_possible !== undefined ? (is_jain_possible ? 1 : 0) : existing.is_jain_possible,
      recommended_chef_id !== undefined ? Number(recommended_chef_id) : existing.recommended_chef_id,
      rating !== undefined ? Number(rating) : existing.rating,
      prep_time !== undefined ? Number(prep_time) : existing.prep_time,
      spice_default !== undefined ? spice_default : existing.spice_default,
      image_url !== undefined ? image_url : existing.image_url,
      req.params.id
    );

    const updated = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(req.params.id);
    res.json({ success: true, item: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete dish
app.delete('/api/menu/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Dish not found' });
    }

    db.prepare('DELETE FROM menu_items WHERE id = ?').run(req.params.id);
    res.json({ success: true, message: `Dish "${existing.name}" removed from menu` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- TABLES & RESERVATIONS ---
app.get('/api/tables', (req, res) => {
  try {
    const tables = db.prepare('SELECT * FROM dining_tables ORDER BY id').all();
    res.json(tables);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/reservations', (req, res) => {
  try {
    const { guest_name, guest_phone, guest_email, table_number, reservation_date, reservation_time, guests_count, special_requests } = req.body;
    
    if (!guest_name || !guest_phone || !table_number || !reservation_date || !reservation_time) {
      return res.status(400).json({ error: 'Missing required reservation fields' });
    }

    const insert = db.prepare(`
      INSERT INTO reservations (guest_name, guest_phone, guest_email, table_number, reservation_date, reservation_time, guests_count, special_requests, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed')
    `);
    const result = insert.run(guest_name, guest_phone, guest_email || '', table_number, reservation_date, reservation_time, guests_count || 2, special_requests || '');

    // Mark table as reserved
    db.prepare('UPDATE dining_tables SET status = ? WHERE table_number = ?').run('Reserved', table_number);

    res.status(201).json({
      success: true,
      reservation_id: result.lastInsertRowid,
      message: `Table ${table_number} reserved successfully for ${guest_name}`
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reservations', (req, res) => {
  try {
    const reservations = db.prepare('SELECT * FROM reservations ORDER BY id DESC').all();
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- HOTEL ROOMS & BOOKINGS ---
app.get('/api/rooms', (req, res) => {
  try {
    const rooms = db.prepare('SELECT * FROM hotel_rooms ORDER BY price_per_night ASC').all();
    const formatted = rooms.map(r => ({
      ...r,
      amenities: JSON.parse(r.amenities || '[]')
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- HOTEL ROOM UNITS (Specific Room Numbers, Availability, Check-in / Check-out status) ---
app.get('/api/rooms/units', (req, res) => {
  try {
    const units = db.prepare(`
      SELECT u.*, r.room_type, r.image_url as room_image
      FROM hotel_room_units u
      JOIN hotel_rooms r ON u.room_type_id = r.id
      ORDER BY u.id ASC
    `).all();

    const total = units.length;
    const available = units.filter(u => u.status === 'Available').length;
    const reserved = units.filter(u => u.status === 'Reserved').length;
    const checkedIn = units.filter(u => u.status === 'Checked In').length;
    const checkedOut = units.filter(u => u.status === 'Checked Out').length;

    res.json({
      summary: {
        total,
        available,
        reserved,
        checkedIn,
        checkedOut
      },
      units
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check-in guest to specific room number
app.post('/api/rooms/units/:room_number/checkin', (req, res) => {
  try {
    const { room_number } = req.params;
    const { guest_name, guest_phone, guest_email, check_in_date, check_out_date, booking_ref } = req.body;

    const unit = db.prepare('SELECT * FROM hotel_room_units WHERE room_number = ?').get(room_number);
    if (!unit) {
      return res.status(404).json({ error: `Room ${room_number} not found` });
    }

    const checkInDate = check_in_date || new Date().toISOString().split('T')[0];
    const checkOutDate = check_out_date || unit.check_out_date || new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
    const guestName = guest_name || unit.guest_name || 'Guest';
    const guestPhone = guest_phone || unit.guest_phone || '';
    const guestEmail = guest_email || unit.guest_email || '';
    const bookingRef = booking_ref || unit.booking_ref || ('SH-' + Math.floor(100000 + Math.random() * 900000));

    db.prepare(`
      UPDATE hotel_room_units
      SET status = 'Checked In',
          guest_name = ?,
          guest_phone = ?,
          guest_email = ?,
          booking_ref = ?,
          check_in_date = ?,
          check_out_date = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE room_number = ?
    `).run(guestName, guestPhone, guestEmail, bookingRef, checkInDate, checkOutDate, room_number);

    if (bookingRef) {
      db.prepare(`
        UPDATE room_bookings
        SET booking_status = 'Checked In',
            room_number = ?
        WHERE booking_ref = ?
      `).run(room_number, bookingRef);
    }

    const updated = db.prepare('SELECT * FROM hotel_room_units WHERE room_number = ?').get(room_number);
    res.json({
      success: true,
      message: `${room_number} successfully Checked In for ${guestName}!`,
      unit: updated
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check-out guest from specific room number
app.post('/api/rooms/units/:room_number/checkout', (req, res) => {
  try {
    const { room_number } = req.params;
    const { next_status } = req.body; // 'Checked Out' (default) or 'Available'

    const unit = db.prepare('SELECT * FROM hotel_room_units WHERE room_number = ?').get(room_number);
    if (!unit) {
      return res.status(404).json({ error: `Room ${room_number} not found` });
    }

    const targetStatus = next_status || 'Checked Out';
    const nowIso = new Date().toISOString().split('T')[0];

    db.prepare(`
      UPDATE hotel_room_units
      SET status = ?,
          check_out_date = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE room_number = ?
    `).run(targetStatus, nowIso, room_number);

    if (unit.booking_ref) {
      db.prepare(`
        UPDATE room_bookings
        SET booking_status = 'Checked Out'
        WHERE booking_ref = ?
      `).run(unit.booking_ref);
    }

    const updated = db.prepare('SELECT * FROM hotel_room_units WHERE room_number = ?').get(room_number);
    res.json({
      success: true,
      message: `${room_number} marked as ${targetStatus}!`,
      unit: updated
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Room Unit Status (Available, Reserved, Checked In, Checked Out)
app.post('/api/rooms/units/:room_number/status', (req, res) => {
  try {
    const { room_number } = req.params;
    const { status, guest_name, guest_phone, check_in_date, check_out_date } = req.body;

    const unit = db.prepare('SELECT * FROM hotel_room_units WHERE room_number = ?').get(room_number);
    if (!unit) {
      return res.status(404).json({ error: `Room ${room_number} not found` });
    }

    if (status === 'Available') {
      db.prepare(`
        UPDATE hotel_room_units
        SET status = 'Available',
            guest_name = NULL,
            guest_phone = NULL,
            guest_email = NULL,
            booking_ref = NULL,
            check_in_date = NULL,
            check_out_date = NULL,
            updated_at = CURRENT_TIMESTAMP
        WHERE room_number = ?
      `).run(room_number);
    } else {
      db.prepare(`
        UPDATE hotel_room_units
        SET status = ?,
            guest_name = COALESCE(?, guest_name),
            guest_phone = COALESCE(?, guest_phone),
            check_in_date = COALESCE(?, check_in_date),
            check_out_date = COALESCE(?, check_out_date),
            updated_at = CURRENT_TIMESTAMP
        WHERE room_number = ?
      `).run(status, guest_name, guest_phone, check_in_date, check_out_date, room_number);
    }

    const updated = db.prepare('SELECT * FROM hotel_room_units WHERE room_number = ?').get(room_number);
    res.json({
      success: true,
      message: `${room_number} status updated to ${status}`,
      unit: updated
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/rooms/book', (req, res) => {
  try {
    const { guest_name, guest_email, guest_phone, room_id, room_number, check_in, check_out, nights, guests_count, total_price, payment_method, payment_status } = req.body;
    
    if (!guest_name || !guest_phone || !room_id || !check_in || !check_out) {
      return res.status(400).json({ error: 'Missing required booking fields' });
    }

    const booking_ref = 'SH-' + Math.floor(100000 + Math.random() * 900000);
    const resolvedPaymentStatus = payment_status || (payment_method === 'Pay at Reception' ? 'Pay at Check-in' : 'Paid');

    // Assign specific room number or auto-pick first available room of this category
    let assignedRoomNumber = room_number;
    if (!assignedRoomNumber) {
      const availUnit = db.prepare("SELECT room_number FROM hotel_room_units WHERE room_type_id = ? AND status = 'Available' LIMIT 1").get(room_id);
      if (availUnit) {
        assignedRoomNumber = availUnit.room_number;
      }
    }

    const insert = db.prepare(`
      INSERT INTO room_bookings (booking_ref, guest_name, guest_email, guest_phone, room_id, room_number, check_in, check_out, nights, guests_count, total_price, payment_method, payment_status, booking_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed')
    `);
    const result = insert.run(
      booking_ref, 
      guest_name, 
      guest_email || '', 
      guest_phone, 
      room_id, 
      assignedRoomNumber || null,
      check_in, 
      check_out, 
      nights || 1, 
      guests_count || 2, 
      total_price, 
      payment_method || 'UPI',
      resolvedPaymentStatus
    );

    // If an assigned room number was found, mark that physical room unit as Reserved
    if (assignedRoomNumber) {
      db.prepare(`
        UPDATE hotel_room_units
        SET status = 'Reserved',
            guest_name = ?,
            guest_phone = ?,
            guest_email = ?,
            booking_ref = ?,
            check_in_date = ?,
            check_out_date = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE room_number = ?
      `).run(guest_name, guest_phone, guest_email || '', booking_ref, check_in, check_out, assignedRoomNumber);
    }

    res.status(201).json({
      success: true,
      booking_ref,
      booking_id: result.lastInsertRowid,
      room_number: assignedRoomNumber,
      payment_status: resolvedPaymentStatus,
      message: `Luxury stay confirmed! Room: ${assignedRoomNumber || 'Assigned at check-in'}, Booking Reference: ${booking_ref}`
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/rooms/bookings', (req, res) => {
  try {
    const bookings = db.prepare(`
      SELECT b.*, r.name as room_name, r.room_type, r.image_url as room_image
      FROM room_bookings b
      JOIN hotel_rooms r ON b.room_id = r.id
      ORDER BY b.id DESC
    `).all();
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- ROOM SERVICE & IN-ROOM DINING ---
app.post('/api/rooms/service', (req, res) => {
  try {
    const { room_number, guest_name, guest_phone, service_type, items_summary, total_amount, payment_method, payment_status, special_instructions } = req.body;

    if (!room_number || !guest_name || !service_type) {
      return res.status(400).json({ error: 'Room number, guest name, and service type are required' });
    }

    const request_ref = 'RS-' + Math.floor(1000 + Math.random() * 9000);
    const resolvedPayStatus = payment_status || (payment_method === 'Instant UPI' ? 'Paid' : 'Charged to Room');

    const insert = db.prepare(`
      INSERT INTO room_service_requests (request_ref, room_number, guest_name, guest_phone, service_type, items_summary, total_amount, payment_method, payment_status, status, special_instructions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Assigned to Butler', ?)
    `);

    const result = insert.run(
      request_ref,
      room_number,
      guest_name,
      guest_phone || '',
      service_type,
      items_summary || service_type,
      total_amount || 0,
      payment_method || 'Room Bill',
      resolvedPayStatus,
      special_instructions || ''
    );

    res.status(201).json({
      success: true,
      request_ref,
      id: result.lastInsertRowid,
      payment_status: resolvedPayStatus,
      message: `Room Service request dispatched to royal butler for ${room_number}`
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/rooms/service', (req, res) => {
  try {
    const requests = db.prepare('SELECT * FROM room_service_requests ORDER BY id DESC').all();
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- ORDERS & KITCHEN DISPLAY SYSTEM ---
app.post('/api/orders', (req, res) => {
  try {
    const { table_number, customer_name, customer_phone, items, serving_agent, subtotal, tax_amount, grand_total, payment_method } = req.body;

    if (!table_number || !items || !items.length) {
      return res.status(400).json({ error: 'Order must have a table number and items' });
    }

    const order_number = 'ORD-' + Math.floor(1000 + Math.random() * 9000);

    const insertOrder = db.prepare(`
      INSERT INTO orders (order_number, table_number, customer_name, customer_phone, status, serving_agent, subtotal, tax_amount, grand_total, payment_method, payment_status, received_at)
      VALUES (?, ?, ?, ?, 'Received', ?, ?, ?, ?, ?, 'Pending', CURRENT_TIMESTAMP)
    `);

    const result = insertOrder.run(
      order_number,
      table_number,
      customer_name || 'Guest at ' + table_number,
      customer_phone || '',
      serving_agent || 'Smart Delivery Robot 🤖',
      subtotal || 0,
      tax_amount || 0,
      grand_total || 0,
      payment_method || 'Cash'
    );

    const orderId = result.lastInsertRowid;

    // Insert order items with specific customizations and selected chef
    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, menu_item_id, item_name, quantity, price, chef_id, chef_name, spice_level, oil_level, is_jain, custom_notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of items) {
      insertItem.run(
        orderId,
        item.menu_item_id || item.id,
        item.item_name || item.name,
        item.quantity || 1,
        item.price,
        item.chef_id || null,
        item.chef_name || 'Master Chef',
        item.spice_level || 'Medium',
        item.oil_level || 'Normal',
        item.is_jain ? 1 : 0,
        item.custom_notes || ''
      );
    }

    // Mark table as occupied
    db.prepare('UPDATE dining_tables SET status = ? WHERE table_number = ?').run('Occupied', table_number);

    res.status(201).json({
      success: true,
      order_id: orderId,
      order_number,
      message: `Order #${order_number} sent directly to the kitchen!`
    });
  } catch (err) {
    console.error('Order creation error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/orders', (req, res) => {
  try {
    const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
    const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');

    const fullOrders = orders.map(ord => ({
      ...ord,
      items: getItems.all(ord.id)
    }));

    res.json(fullOrders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/orders/:id', (req, res) => {
  try {
    const order = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(req.params.id, req.params.id);
    if (!order) {
      return res.status(400).json({ error: 'Order not found' });
    }
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
    const eta = predictOrderEta(db, { ...order, items });
    res.json({ ...order, items, eta });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/orders/:id/status', (req, res) => {
  try {
    const { status, serving_agent } = req.body;
    let query = 'UPDATE orders SET status = ?';
    const params = [status];

    if (serving_agent) {
      query += ', serving_agent = ?';
      params.push(serving_agent);
    }

    if (status === 'Cooking') query += ', cooking_at = COALESCE(cooking_at, CURRENT_TIMESTAMP)';
    else if (status === 'Ready') query += ', ready_at = COALESCE(ready_at, CURRENT_TIMESTAMP)';
    else if (status === 'Serving') query += ', serving_at = COALESCE(serving_at, CURRENT_TIMESTAMP)';
    else if (status === 'Delivered' || status === 'Completed') query += ', delivered_at = COALESCE(delivered_at, CURRENT_TIMESTAMP)';

    query += ' WHERE id = ? OR order_number = ?';
    params.push(req.params.id, req.params.id);

    db.prepare(query).run(...params);

    const updated = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(req.params.id, req.params.id);
    res.json({ success: true, order: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Settle bill / payment
app.post('/api/orders/:id/pay', (req, res) => {
  try {
    const { payment_method } = req.body;
    db.prepare(`
      UPDATE orders 
      SET payment_status = 'Paid', payment_method = ? 
      WHERE id = ? OR order_number = ?
    `).run(payment_method || 'UPI', req.params.id, req.params.id);

    // Free up table if completed
    const order = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(req.params.id, req.params.id);
    if (order) {
      db.prepare("UPDATE dining_tables SET status = 'Available' WHERE table_number = ?").run(order.table_number);
    }

    res.json({ success: true, message: 'Bill settled successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- REVIEWS & FEEDBACK ---
app.post('/api/reviews', (req, res) => {
  try {
    const { order_id, customer_name, food_rating, chef_rating, hospitality_rating, comment, chef_name } = req.body;
    
    if (!customer_name || !food_rating) {
      return res.status(400).json({ error: 'Customer name and rating are required' });
    }

    const insert = db.prepare(`
      INSERT INTO reviews (order_id, customer_name, food_rating, chef_rating, hospitality_rating, comment, chef_name)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insert.run(order_id || null, customer_name, food_rating, chef_rating || 5, hospitality_rating || 5, comment || '', chef_name || '');

    res.status(201).json({ success: true, message: 'Thank you for your gracious feedback!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reviews', (req, res) => {
  try {
    const reviews = db.prepare('SELECT * FROM reviews ORDER BY id DESC LIMIT 20').all();
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- ADMIN STATS ---
app.get('/api/stats', (req, res) => {
  try {
    const totalRevenue = db.prepare("SELECT COALESCE(SUM(grand_total), 0) as total FROM orders WHERE payment_status = 'Paid'").get().total;
    const activeOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE status NOT IN ('Completed', 'Delivered')").get().count;
    const totalReservations = db.prepare('SELECT COUNT(*) as count FROM reservations').get().count;
    const totalRoomBookings = db.prepare('SELECT COUNT(*) as count FROM room_bookings').get().count;
    const avgRating = db.prepare('SELECT COALESCE(AVG(food_rating), 4.9) as avg FROM reviews').get().avg;

    // Room unit live availability stats
    const totalRooms = db.prepare('SELECT COUNT(*) as count FROM hotel_room_units').get().count;
    const availableRooms = db.prepare("SELECT COUNT(*) as count FROM hotel_room_units WHERE status = 'Available'").get().count;
    const reservedRooms = db.prepare("SELECT COUNT(*) as count FROM hotel_room_units WHERE status = 'Reserved'").get().count;
    const checkedInRooms = db.prepare("SELECT COUNT(*) as count FROM hotel_room_units WHERE status = 'Checked In'").get().count;
    const checkedOutRooms = db.prepare("SELECT COUNT(*) as count FROM hotel_room_units WHERE status = 'Checked Out'").get().count;

    res.json({
      totalRevenue,
      activeOrders,
      totalReservations,
      totalRoomBookings,
      avgRating: Number(avgRating).toFixed(1),
      rooms: {
        total: totalRooms,
        available: availableRooms,
        reserved: reservedRooms,
        checkedIn: checkedInRooms,
        checkedOut: checkedOutRooms
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- AI ENGINE ENDPOINTS ---

// 1. Sensory Equilibrium Basket Optimizer + Smart Delivery Carrier
app.post('/api/ai/basket-optimize', (req, res) => {
  try {
    const { cartItems = [], selectedTable = null } = req.body || {};
    const result = analyzeAndOptimizeBasket(db, cartItems, selectedTable);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Chef-Load Contextual Bandit (LinUCB)
app.get('/api/ai/recommend-chef', (req, res) => {
  try {
    const { menu_item_id, is_jain, spice_level } = req.query;
    const result = recommendChefForDish(db, {
      menuItemId: menu_item_id ? Number(menu_item_id) : null,
      isJain: is_jain === 'true' || is_jain === '1',
      spiceLevel: spice_level || 'Medium',
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2b. Jain & Allergen Conflict Guard
app.post('/api/ai/jain-guard', (req, res) => {
  try {
    const { custom_notes = '', is_jain = false, menu_item_id = null } = req.body || {};
    const dish = menu_item_id
      ? db.prepare('SELECT * FROM menu_items WHERE id = ?').get(menu_item_id)
      : null;
    const result = checkJainAndAllergenConflicts({
      customNotes: custom_notes,
      isJain: Boolean(is_jain),
      dish,
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Thermal-Decay KDS Batch Scheduler
app.get('/api/ai/kds-schedule', (req, res) => {
  try {
    const result = scheduleKdsOrders(db);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Conformal Order ETA Predictor
app.get('/api/ai/order-eta/:id', (req, res) => {
  try {
    const order = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(req.params.id, req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
    res.json(predictOrderEta(db, { ...order, items }));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Aspect-Attributed Review Calibration Insights
app.get('/api/ai/review-insights', (req, res) => {
  try {
    const insights = analyzeReviewsAndCalibration(db);
    res.json(insights);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Smart Intent & Hinglish Menu Search
app.get('/api/ai/menu-search', (req, res) => {
  try {
    const { q = '', vegOnly } = req.query;
    const result = smartMenuSearch(db, q, vegOnly === 'true');
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Table Packing & Turn-Time Optimizer
app.get('/api/ai/table-pack', (req, res) => {
  try {
    const guests = req.query.guests ? Number(req.query.guests) : 2;
    res.json(recommendBestTable(db, guests));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 8. Stay-to-Dining Room Concierge Bundles
app.get('/api/ai/room-concierge', (req, res) => {
  try {
    const { room_number } = req.query;
    res.json(getStayConciergeBundles(db, room_number || null));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`🏰 Swagatam Heritage Backend Server running on http://localhost:${PORT}`);
});
