import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import WelcomeHero from './components/WelcomeHero';
import MenuSection from './components/MenuSection';
import CustomizeModal from './components/CustomizeModal';
import CartDrawer from './components/CartDrawer';
import QRScannerModal from './components/QRScannerModal';
import TableReservationModal from './components/TableReservationModal';
import OrderTrackerModal from './components/OrderTrackerModal';
import KitchenDisplay from './components/KitchenDisplay';
import RoomBookingSection from './components/RoomBookingSection';
import BillModal from './components/BillModal';
import RatingModal from './components/RatingModal';
import AdminDashboard from './components/AdminDashboard';
import { Sparkles, Utensils, Heart, QrCode, CheckCircle2, X } from 'lucide-react';
import { soundManager } from './utils/sound';

export default function App() {
  const [activeTab, setActiveTab] = useState('menu'); // 'menu' | 'rooms' | 'kitchen' | 'admin'
  const [chefs, setChefs] = useState([]);
  const [menu, setMenu] = useState([]);
  const [tables, setTables] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedTable, setSelectedTable] = useState('Table 04'); // default table, easily change via QR
  
  // Notification toast for QR scan / table connect
  const [qrNotification, setQrNotification] = useState(null);
  const [qrModalInitialView, setQrModalInitialView] = useState('single');

  // Cart
  const [cartItems, setCartItems] = useState([]);

  // Active Order for live tracking
  const [activeOrder, setActiveOrder] = useState(null);

  // Modals
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [isReservationOpen, setIsReservationOpen] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [itemToCustomize, setItemToCustomize] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [isBillOpen, setIsBillOpen] = useState(false);
  const [orderForBill, setOrderForBill] = useState(null);
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [orderForRating, setOrderForRating] = useState(null);

  // Initial Data Fetch & URL QR Table Parse
  useEffect(() => {
    fetch('/api/chefs').then(r => r.json()).then(data => Array.isArray(data) && setChefs(data)).catch(console.error);
    fetch('/api/menu').then(r => r.json()).then(data => Array.isArray(data) && setMenu(data)).catch(console.error);
    fetch('/api/tables').then(r => r.json()).then(data => Array.isArray(data) && setTables(data)).catch(console.error);
    fetch('/api/rooms').then(r => r.json()).then(data => Array.isArray(data) && setRooms(data)).catch(console.error);

    const reloadMenu = () => {
      fetch('/api/menu').then(r => r.json()).then(data => Array.isArray(data) && setMenu(data)).catch(console.error);
    };
    window.addEventListener('menu-updated', reloadMenu);

    // Read QR Code link parameters from URL (?table=Table 02 or ?table=02)
    try {
      const params = new URLSearchParams(window.location.search);
      const tableParam = params.get('table');
      if (tableParam) {
        let cleanTable = decodeURIComponent(tableParam).trim();
        const numMatch = cleanTable.match(/\d+/);
        if (numMatch) {
          const num = parseInt(numMatch[0], 10);
          cleanTable = num < 10 ? `Table 0${num}` : `Table ${num}`;
        }
        setSelectedTable(cleanTable);
        setQrNotification(`🎉 Connected to ${cleanTable} via Table QR Code Plaque! Welcome to The Grand Maharaja.`);
        soundManager.playSuccessChime();
        setTimeout(() => setQrNotification(null), 6000);
      }
    } catch (e) {
      console.warn('URL table parse error', e);
    }

    return () => {
      window.removeEventListener('menu-updated', reloadMenu);
    };
  }, []);

  // Poll Active Order status if there is an active order
  useEffect(() => {
    if (!activeOrder) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/orders/${activeOrder.order_number || activeOrder.order_id}`);
        const data = await res.json();
        if (data && !data.error) {
          setActiveOrder(prev => ({
            ...prev,
            ...data
          }));
        }
      } catch (e) {
        console.error(e);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [activeOrder?.order_number, activeOrder?.order_id]);

  // Cart operations
  const handleAddToCart = (customizedItem) => {
    setCartItems(prev => [...prev, customizedItem]);
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (index, newQty) => {
    if (newQty <= 0) {
      handleRemoveItem(index);
      return;
    }
    setCartItems(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], quantity: newQty };
      return copy;
    });
  };

  const handleRemoveItem = (index) => {
    setCartItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleOpenCustomize = (item) => {
    setItemToCustomize(item);
    setIsCustomizeOpen(true);
  };

  const handleOrderConfirmed = (newOrder) => {
    setActiveOrder(newOrder);
    setIsTrackerOpen(true);
  };

  const cartTotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col selection:bg-amber-500 selection:text-stone-950 font-sans">
      
      {/* Royal Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedTable={selectedTable}
        onOpenQRScanner={() => setIsQRScannerOpen(true)}
        onOpenReservation={() => setIsReservationOpen(true)}
        cartCount={cartItems.reduce((acc, i) => acc + i.quantity, 0)}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Main View Area */}
      <main className="flex-1 pb-16">
        
        {/* Floating Active Order Tracker Banner if an order is in progress */}
        {activeOrder && activeOrder.status !== 'Delivered' && activeOrder.status !== 'Completed' && (
          <div className="bg-amber-950 text-amber-200 border-b border-amber-600/40 px-4 py-2.5">
            <div className="max-w-7xl mx-auto flex items-center justify-between text-xs sm:text-sm">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Active Order: <strong>{activeOrder.order_number}</strong> at {activeOrder.table_number}</span>
                <span className="hidden sm:inline bg-amber-800/80 px-2 py-0.5 rounded text-[11px] font-bold">
                  Status: {activeOrder.status}
                </span>
              </div>
              <button
                onClick={() => setIsTrackerOpen(true)}
                className="px-3 py-1 rounded-lg bg-amber-500 text-stone-950 font-bold text-xs hover:bg-amber-400 shadow transition-all"
              >
                Track Live Progress ➔
              </button>
            </div>
          </div>
        )}

        {/* Tab 1: Restaurant Menu */}
        {activeTab === 'menu' && (
          <>
            <WelcomeHero
              onOpenQRScanner={() => setIsQRScannerOpen(true)}
              onOpenReservation={() => setIsReservationOpen(true)}
              onExploreMenu={() => {
                const el = document.getElementById('menu-anchor');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              chefs={chefs}
            />
            <div id="menu-anchor">
              <MenuSection
                menu={menu}
                chefs={chefs}
                onSelectItemForCustomization={handleOpenCustomize}
              />
            </div>
          </>
        )}

        {/* Tab 2: Hotel Rooms */}
        {activeTab === 'rooms' && (
          <RoomBookingSection rooms={rooms} />
        )}

        {/* Tab 3: Kitchen Display System (KDS) */}
        {activeTab === 'kitchen' && (
          <KitchenDisplay
            onOrderUpdated={(updated) => {
              if (activeOrder && (activeOrder.id === updated.id || activeOrder.order_number === updated.order_number)) {
                setActiveOrder(prev => ({ ...prev, ...updated }));
              }
            }}
            onOpenBill={(ord) => {
              setOrderForBill(ord);
              setIsBillOpen(true);
            }}
          />
        )}

        {/* Tab 4: Admin & Cashier */}
        {activeTab === 'admin' && (
          <AdminDashboard 
            onOpenQRScanner={(view, tbl) => {
              setQrModalInitialView(view || 'all');
              if (tbl) setSelectedTable(tbl);
              setIsQRScannerOpen(true);
            }}
          />
        )}

      </main>

      {/* Royal Footer */}
      <footer className="bg-stone-950 text-stone-400 border-t border-amber-600/30 pt-12 pb-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xl font-heritage text-amber-400">ॐ</span>
                <span className="font-royal text-lg font-bold text-amber-200">SWAGATAM HERITAGE</span>
              </div>
              <p className="text-xs text-stone-400 leading-relaxed font-serif">
                Auspicious Indian traditional hospitality blending age-old royal culinary heritage with automated table-side QR ordering, robot service and live kitchen communication.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-royal text-xs font-bold text-amber-300 uppercase tracking-wider">Features</h4>
              <ul className="text-xs space-y-1.5 text-stone-400">
                <li>• Table QR Code Scanning</li>
                <li>• Handpicked Master Chefs</li>
                <li>• Customise Spice & Jain Tastes</li>
                <li>• Robot & Butler Table Service</li>
                <li>• Instant UPI & Cash Billing</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-royal text-xs font-bold text-amber-300 uppercase tracking-wider">Dining Halls</h4>
              <ul className="text-xs space-y-1.5 text-stone-400">
                <li>• Royal Courtyard (AC)</li>
                <li>• Maharaja Family Banquet</li>
                <li>• Heritage Terrace Garden</li>
                <li>• Candlelight Poolside Pavilion</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-royal text-xs font-bold text-amber-300 uppercase tracking-wider">Final Year Project</h4>
              <p className="text-xs text-stone-400 leading-relaxed">
                Order Menu Basket & Table Reservation System with Hotel Room Booking.
              </p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-950/60 border border-amber-500/30 text-[11px] text-amber-300 font-medium">
                <Sparkles className="w-3.5 h-3.5" /> Full Stack Architecture
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-stone-850 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-2">
            <div>© 2026 Swagatam Heritage Hotel & Restaurant Management System.</div>
            <div className="flex items-center gap-1">
              Crafted with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> for Indian Royal Hospitality
            </div>
          </div>
        </div>
      </footer>

      {/* Floating QR Connection Toast */}
      {qrNotification && (
        <div className="fixed top-20 right-4 sm:right-6 z-50 max-w-md bg-stone-900 border-2 border-amber-500 text-stone-100 p-4 rounded-2xl shadow-2xl flex items-center justify-between gap-3 animate-bounce">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500 text-stone-950 font-bold">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-300">Table QR Connected</p>
              <p className="text-xs text-stone-200">{qrNotification}</p>
            </div>
          </div>
          <button
            onClick={() => setQrNotification(null)}
            className="p-1 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* --- ALL MODALS & DRAWERS --- */}

      {/* 1. QR Scanner Modal */}
      <QRScannerModal
        isOpen={isQRScannerOpen}
        onClose={() => setIsQRScannerOpen(false)}
        tables={tables}
        currentTable={selectedTable}
        onSelectTable={(tbl) => {
          setSelectedTable(tbl);
          setQrNotification(`👑 Active dining table set to ${tbl}!`);
          setTimeout(() => setQrNotification(null), 4000);
        }}
        initialView={qrModalInitialView}
      />

      {/* 2. Table Reservation Modal */}
      <TableReservationModal
        isOpen={isReservationOpen}
        onClose={() => setIsReservationOpen(false)}
        tables={tables}
        onReservationSuccess={(tbl) => setSelectedTable(tbl)}
      />

      {/* 3. Taste Customization Modal */}
      <CustomizeModal
        item={itemToCustomize}
        chefs={chefs}
        isOpen={isCustomizeOpen}
        onClose={() => {
          setIsCustomizeOpen(false);
          setItemToCustomize(null);
        }}
        onAddToCart={handleAddToCart}
      />

      {/* 4. Cart / Basket Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onAddToCart={handleAddToCart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        selectedTable={selectedTable}
        onOpenQRScanner={() => setIsQRScannerOpen(true)}
        onOrderConfirmed={handleOrderConfirmed}
      />

      {/* 5. Live Order Tracker Modal */}
      <OrderTrackerModal
        order={activeOrder}
        isOpen={isTrackerOpen}
        onClose={() => setIsTrackerOpen(false)}
        onOpenBill={(ord) => {
          setOrderForBill(ord);
          setIsBillOpen(true);
        }}
        onOpenRating={(ord) => {
          setOrderForRating(ord);
          setIsRatingOpen(true);
        }}
      />

      {/* 6. Bill Generator & Payment Modal */}
      <BillModal
        order={orderForBill || activeOrder}
        isOpen={isBillOpen}
        onClose={() => {
          setIsBillOpen(false);
          setOrderForBill(null);
        }}
        onBillPaid={(orderId) => {
          if (activeOrder) {
            setActiveOrder(prev => ({ ...prev, payment_status: 'Paid' }));
          }
        }}
      />

      {/* 7. Post-Meal Rating & Feedback Modal */}
      <RatingModal
        order={orderForRating || activeOrder}
        isOpen={isRatingOpen}
        onClose={() => {
          setIsRatingOpen(false);
          setOrderForRating(null);
        }}
        onReviewSubmitted={() => {
          // Handled
        }}
      />

    </div>
  );
}
