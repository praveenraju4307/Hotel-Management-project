# Hotel-Management-project

> **👑 Swagatam Heritage - Smart Hotel Management, Dining Order Basket & Luxury Suites Reservation**  
> **Final Year Engineering Project**  
> **Topic:** Order Menu Basket, Table Reservation, Kitchen Display System (KDS) & Luxury Hotel Room Booking  
> **Tech Stack:** React (Vite) + Tailwind CSS + Node.js Express + SQLite (`better-sqlite3`) + Web Audio API

---

## 📁 Project Structure

The repository is organized into two primary modules:
- 💻 **`frontend/`** — React 19 web application built with Vite, Tailwind CSS, Lucide icons, Canvas Confetti, and Web Audio synthesizer.
- 🏰 **`backend/`** — Node.js & Express REST API server with embedded SQLite database (`better-sqlite3`) for dining tables, kitchen orders, luxury rooms, and reviews.

---

## 📸 Overview & Handwritten Requirements Mapping

This project is built directly according to the project specifications:

| Project Step | Feature Implemented | Implementation Detail |
| :--- | :--- | :--- |
| **Step 1** | **Welcome Hotel logo with Indian tradition style** | Authentic royal Indian aesthetic (*Atithi Devo Bhava*, Paisley & gold accents, Sanskrit greetings, featured Master Chefs showcase). |
| **Table & QR** | **Scan Table QR Code & Table Reservation** | Interactive Table QR Code scanner simulation (Tables 01 to 12) + Table Reservation module with time slots, party size, and sections (Courtyard, Banquet, Garden). |
| **Step 2** | **Select food and chef** | Browse categorized royal menu (Starters, Royal Curries, Dum Biryanis, Thalis, Desserts) and select dedicated Master Chefs (e.g. Chef Sanjeev Varma, Chef Ananya Sen, Chef Raghavan Iyer, Chef Priya Sharma). |
| **Step 3** | **Customise the food taste** | Interactive modal to adjust: **Spice Level** (Mild 🌸, Medium 🌶️, Spicy 🌶️🌶️, Extra Desi Spicy 🔥), **Cooking Style** (Pure Ghee, Less Oil, Extra Crispy), **Sattvik/Jain preparation** (No onion/garlic), and custom chef instructions. |
| **Step 4** | **Add to cart & Kitchen Alert** | Real-time royal basket with dish breakdown, assigned chef tags, taste badges, and automated Web Audio synthesizer kitchen alert bell chime! |
| **Step 5** | **Order confirming & Chef cooking** | Live 5-stage order tracker: `Received` ➔ `Cooking` ➔ `Ready` ➔ `Serving` ➔ `Delivered`. Includes choice of **Smart Delivery Robot 🤖** or **Royal Waitstaff 🤵** with animated transit visual. |
| **KDS View** | **Kitchen Display System (KDS)** | Dedicated culinary dashboard with incoming audio alerts, order queue, cooking status progression, and robot/waiter dispatch controls. |
| **Step 6** | **Rating food, chef & hospitality** | Interactive 5-star rating for: 1. Food Taste & Flavors, 2. Master Chef Craftsmanship, 3. Restaurant Hospitality & Service + guest testimonials stored in SQLite. |
| **Step 7** | **Generate Bill, cash or online payment** | Itemized royal tax invoice (CGST 2.5% + SGST 2.5%), **Cash at Counter**, **Simulated UPI QR Code** (GPay / PhonePe / Paytm), Card option, and one-click printable invoice receipt. |
| **Bonus** | **Hotel Room Stay Booking** | Royal suite gallery (Deluxe Heritage King Room, Royal Rajputana Suite, Maharaja Presidential Suite, Garden Villa) with real-time night calculation and instant booking confirmation. |
| **Admin** | **Operations Dashboard** | Overview of settled revenue, active orders, live table status grid (Available, Occupied, Reserved), room bookings, and guest reviews. |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18+ (verified on Node v24.19.0)
- **npm**: v9+

### 2. Start Both Backend & Frontend with One Command

From the root project folder:
```powershell
npm run dev
```

This starts:
- 🏰 **Backend API Server:** `http://localhost:5000`
- 💻 **Frontend Web App:** `http://localhost:5173`

> Both servers are already started and running live right now!

---

## 🌐 Application Portals

Open your browser to:
- **[http://localhost:5173](http://localhost:5173)**
- **Restaurant Menu & QR Basket:** Click `Restaurant Menu`
- **Hotel Room Booking:** Click `Room Stays`
- **Kitchen Display System (KDS):** Click `Kitchen (KDS)`
- **Admin / Cashier Portal:** Click `Admin`

---

## 🗄️ Database Architecture (`backend/heritage_hotel.db`)

Pre-seeded with real relational data:
- `chefs`: Master chef profiles, ratings, credentials, and active kitchen status.
- `menu_items`: 16+ dishes across 7 categories with spice levels and veg/non-veg tags.
- `dining_tables`: 12 tables across 3 dining pavilions with QR tokens.
- `reservations`: Dining table bookings with guest contact and time slots.
- `hotel_rooms`: 4 luxury palace suites with amenities, rates, and sizes.
- `room_bookings`: Hotel stay reservations with reference codes.
- `orders`: Table orders with serving agent, tax breakdown, and status progression.
- `order_items`: Order line items with chef, spice level, oil prep, and custom notes.
- `reviews`: Multi-category ratings and customer testimonials.

---

## 🎯 Final Year Project Presentation Highlights
1. **End-to-End Real-Time Flow**: Place an order from the Table Menu, open the `Kitchen (KDS)` tab in another window, watch the live alert chime ring, click `Accept & Start Cooking`, and see the customer screen update in real time!
2. **Autonomous Robot vs Waitstaff**: Demonstrates future smart dining automation where guests choose robot delivery rovers or traditional hospitality.
3. **Taste Customization**: Solves the real-world restaurant challenge of catering to specific Indian dietary needs (Sattvik, Jain, Spice tolerance).
4. **GST Compliant Invoicing & UPI**: Realistic Indian billing complying with tax norms and modern QR payments.
