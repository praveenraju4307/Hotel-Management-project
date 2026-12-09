import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, IndianRupee, Users, BedDouble, Star, ChefHat, 
  CheckCircle2, QrCode, RefreshCw, Calendar, Printer, Utensils, 
  Plus, Edit2, Trash2, X, Search, Flame, Leaf, Sparkles,
  Key, DoorOpen, LogIn, LogOut, ShieldCheck, Check, Clock, AlertCircle, Phone, Mail
} from 'lucide-react';

export default function AdminDashboard({ onOpenQRScanner }) {
  const [activeSubTab, setActiveSubTab] = useState('operations'); // 'operations' | 'rooms' | 'menu'
  const [stats, setStats] = useState(null);
  const [tables, setTables] = useState([]);
  const [roomBookings, setRoomBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [chefs, setChefs] = useState([]);
  const [roomUnits, setRoomUnits] = useState([]);
  const [roomSummary, setRoomSummary] = useState(null);
  const [aiInsights, setAiInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  // Front Desk Room Filters & Search
  const [roomFilterStatus, setRoomFilterStatus] = useState('All'); // 'All' | 'Available' | 'Reserved' | 'Checked In' | 'Checked Out'
  const [roomSearch, setRoomSearch] = useState('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Front Desk Check-In Modal
  const [checkInModalUnit, setCheckInModalUnit] = useState(null);
  const [checkInForm, setCheckInForm] = useState({
    guest_name: '',
    guest_phone: '',
    guest_email: '',
    check_in_date: '',
    check_out_date: ''
  });

  // Menu Search & Filter
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCategoryFilter, setMenuCategoryFilter] = useState('All');

  // Add / Edit Modal state
  const [isDishModalOpen, setIsDishModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [dishForm, setDishForm] = useState({
    name: '',
    category: 'शाही मुख्य भोजन (Curries)',
    price: 350,
    description: '',
    is_veg: true,
    is_jain_possible: true,
    recommended_chef_id: 1,
    rating: 4.9,
    prep_time: 15,
    spice_default: 'Medium',
    image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'
  });

  const showActionBanner = (msg) => {
    setActionSuccessMsg(msg);
    setTimeout(() => setActionSuccessMsg(null), 5000);
  };

  const fetchData = async () => {
    try {
      const [statsRes, tablesRes, bookingsRes, reviewsRes, menuRes, chefsRes, roomUnitsRes, aiInsightsRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/tables'),
        fetch('/api/rooms/bookings'),
        fetch('/api/reviews'),
        fetch('/api/menu'),
        fetch('/api/chefs'),
        fetch('/api/rooms/units'),
        fetch('/api/ai/review-insights')
      ]);

      const [statsData, tablesData, bookingsData, reviewsData, menuData, chefsData, roomUnitsData, aiInsightsData] = await Promise.all([
        statsRes.json(),
        tablesRes.json(),
        bookingsRes.json(),
        reviewsRes.json(),
        menuRes.json(),
        chefsRes.json(),
        roomUnitsRes.json(),
        aiInsightsRes.json()
      ]);

      setStats(statsData);
      setTables(tablesData);
      setRoomBookings(bookingsData);
      setReviews(reviewsData);
      if (Array.isArray(menuData)) setMenuItems(menuData);
      if (Array.isArray(chefsData)) setChefs(chefsData);
      if (roomUnitsData && roomUnitsData.units) {
        setRoomUnits(roomUnitsData.units);
        setRoomSummary(roomUnitsData.summary);
      }
      if (aiInsightsData && aiInsightsData.aspectScores) {
        setAiInsights(aiInsightsData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const handleRoomsUpdated = () => fetchData();
    window.addEventListener('rooms-updated', handleRoomsUpdated);
    return () => window.removeEventListener('rooms-updated', handleRoomsUpdated);
  }, []);

  // Front Desk Room Actions
  const handleOpenCheckIn = (unit) => {
    const today = new Date().toISOString().split('T')[0];
    const twoDaysLater = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
    setCheckInModalUnit(unit);
    setCheckInForm({
      guest_name: unit.guest_name || '',
      guest_phone: unit.guest_phone || '',
      guest_email: unit.guest_email || '',
      check_in_date: unit.check_in_date || today,
      check_out_date: unit.check_out_date || twoDaysLater
    });
  };

  const handleConfirmCheckIn = async (e) => {
    e.preventDefault();
    if (!checkInModalUnit) return;
    try {
      setActionLoading(true);
      const res = await fetch(`/api/rooms/units/${checkInModalUnit.room_number}/checkin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...checkInForm,
          booking_ref: checkInModalUnit.booking_ref
        })
      });
      const data = await res.json();
      if (data.success) {
        setCheckInModalUnit(null);
        showActionBanner(`✅ ${checkInModalUnit.room_number} successfully Checked In for ${checkInForm.guest_name || 'Guest'}!`);
        await fetchData();
        window.dispatchEvent(new Event('rooms-updated'));
      } else {
        alert(data.error || 'Failed to check in');
      }
    } catch (err) {
      console.error(err);
      alert('Error during check-in');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async (unit, nextStatus = 'Checked Out') => {
    if (!window.confirm(`Check out guest from ${unit.room_number}?`)) return;
    try {
      setActionLoading(true);
      const res = await fetch(`/api/rooms/units/${unit.room_number}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ next_status: nextStatus })
      });
      const data = await res.json();
      if (data.success) {
        showActionBanner(`🚪 ${unit.room_number} marked as ${nextStatus}!`);
        await fetchData();
        window.dispatchEvent(new Event('rooms-updated'));
      } else {
        alert(data.error || 'Failed to check out');
      }
    } catch (err) {
      console.error(err);
      alert('Error during check out');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSetRoomStatus = async (roomNumber, status) => {
    try {
      setActionLoading(true);
      const res = await fetch(`/api/rooms/units/${roomNumber}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        showActionBanner(`🔄 Room ${roomNumber} status set to "${status}"!`);
        await fetchData();
        window.dispatchEvent(new Event('rooms-updated'));
      } else {
        alert(data.error || 'Failed to update status');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating room status');
    } finally {
      setActionLoading(false);
    }
  };

  // Open Dish Modal for Add or Edit
  const handleOpenAddDish = () => {
    setEditingDish(null);
    setDishForm({
      name: '',
      category: 'शाही मुख्य भोजन (Curries)',
      price: 350,
      description: '',
      is_veg: true,
      is_jain_possible: true,
      recommended_chef_id: chefs[0]?.id || 1,
      rating: 4.9,
      prep_time: 15,
      spice_default: 'Medium',
      image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'
    });
    setIsDishModalOpen(true);
  };

  const handleOpenEditDish = (dish) => {
    setEditingDish(dish);
    setDishForm({
      name: dish.name,
      category: dish.category,
      price: dish.price,
      description: dish.description,
      is_veg: dish.is_veg === 1,
      is_jain_possible: dish.is_jain_possible === 1,
      recommended_chef_id: dish.recommended_chef_id || 1,
      rating: dish.rating || 4.9,
      prep_time: dish.prep_time || 15,
      spice_default: dish.spice_default || 'Medium',
      image_url: dish.image_url || ''
    });
    setIsDishModalOpen(true);
  };

  // Submit Add or Edit
  const handleSaveDish = async (e) => {
    e.preventDefault();
    try {
      const url = editingDish ? `/api/menu/${editingDish.id}` : '/api/menu';
      const method = editingDish ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dishForm)
      });
      const data = await res.json();

      if (data.success) {
        setIsDishModalOpen(false);
        fetchData();
        // Dispatch custom event to notify main app
        window.dispatchEvent(new Event('menu-updated'));
      } else {
        alert(data.error || 'Failed to save dish');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving dish');
    }
  };

  // Delete Dish
  const handleDeleteDish = async (dishId, dishName) => {
    if (!window.confirm(`Are you sure you want to remove "${dishName}" from the menu?`)) return;

    try {
      const res = await fetch(`/api/menu/${dishId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchData();
        window.dispatchEvent(new Event('menu-updated'));
      } else {
        alert(data.error || 'Failed to delete dish');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting dish');
    }
  };

  const categoriesList = [
    'वेस्टर्न सीफूड (Western Seafood)',
    'समुद्री भोजन (Sea Food)',
    'दक्षिण भारत मील्स एवं स्पेशल (South Meals & Specials)',
    'दक्षिण भारत एवं डोसा (South & Dosa)',
    'उत्तर भारत (North Indian)',
    'पश्चिम भारत (West Indian)',
    'पूर्व भारत (East Indian)',
    'पारंपरिक थाली (Royal Thalis)',
    'मिष्ठान एवं पेय (Sweets & Drinks)'
  ];

  const filteredDishes = menuItems.filter(dish => {
    const matchesCat = menuCategoryFilter === 'All' || dish.category === menuCategoryFilter;
    const matchesSearch = dish.name.toLowerCase().includes(menuSearch.toLowerCase()) ||
                          dish.description.toLowerCase().includes(menuSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Dashboard Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-amber-600 font-serif text-xs uppercase tracking-widest mb-1">
            <Sparkles className="w-3.5 h-3.5" /> Royal Administration & Kitchen Control
          </div>
          <h2 className="font-royal text-2xl sm:text-3xl font-bold text-stone-900">
            Hotel & Restaurant Operations Portal
          </h2>
          <p className="text-stone-600 text-xs sm:text-sm mt-0.5">
            Manage live dining tables, kitchen orders, luxury suite bookings, and change the royal menu.
          </p>
        </div>

        {/* View Switcher: Operations vs Front Desk Rooms vs Menu Manager */}
        <div className="flex items-center gap-2">
          <div className="bg-stone-200 p-1 rounded-2xl flex items-center gap-1 flex-wrap sm:flex-nowrap">
            <button
              onClick={() => setActiveSubTab('operations')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeSubTab === 'operations'
                  ? 'bg-amber-600 text-stone-950 shadow-sm'
                  : 'text-stone-700 hover:text-stone-900'
              }`}
            >
              Operations Overview
            </button>
            <button
              onClick={() => setActiveSubTab('rooms')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeSubTab === 'rooms'
                  ? 'bg-amber-600 text-stone-950 shadow-sm'
                  : 'text-stone-700 hover:text-stone-900'
              }`}
            >
              <BedDouble className="w-3.5 h-3.5" />
              🏨 Front Desk Rooms ({roomSummary ? `${roomSummary.available} Free` : '15 Rooms'})
            </button>
            <button
              onClick={() => setActiveSubTab('menu')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeSubTab === 'menu'
                  ? 'bg-amber-600 text-stone-950 shadow-sm'
                  : 'text-stone-700 hover:text-stone-900'
              }`}
            >
              🍽️ Menu Manager ({menuItems.length})
            </button>
          </div>

          <button
            onClick={fetchData}
            className="p-2 rounded-xl bg-white border border-stone-200 hover:border-amber-400 text-stone-700 shadow-sm transition-all"
            title="Refresh Data"
          >
            <RefreshCw className="w-4 h-4 text-amber-600" />
          </button>
        </div>
      </div>

      {/* Floating Action Success Banner */}
      {actionSuccessMsg && (
        <div className="fixed top-20 right-4 sm:right-6 z-50 bg-stone-900 border-2 border-emerald-500 text-stone-100 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-bold text-emerald-200">{actionSuccessMsg}</span>
        </div>
      )}

      {/* SUB-TAB 1: OPERATIONS OVERVIEW */}
      {activeSubTab === 'operations' && (
        <>
          {/* KPI Cards */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-white p-5 rounded-3xl border border-stone-200/90 shadow-sm">
                <span className="text-xs text-stone-500 font-medium">Settled Revenue</span>
                <div className="text-2xl font-royal font-bold text-amber-800 mt-1">₹{stats.totalRevenue}</div>
                <span className="text-[10px] text-emerald-600 font-semibold">Verified GST receipts</span>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-stone-200/90 shadow-sm">
                <span className="text-xs text-stone-500 font-medium">Active Kitchen Orders</span>
                <div className="text-2xl font-royal font-bold text-red-600 mt-1">{stats.activeOrders}</div>
                <span className="text-[10px] text-stone-400">Cooking & Serving</span>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-stone-200/90 shadow-sm">
                <span className="text-xs text-stone-500 font-medium">Dining Reservations</span>
                <div className="text-2xl font-royal font-bold text-stone-800 mt-1">{stats.totalReservations}</div>
                <span className="text-[10px] text-stone-400">Total table bookings</span>
              </div>

              <div 
                onClick={() => setActiveSubTab('rooms')}
                className="bg-white p-5 rounded-3xl border border-stone-200/90 shadow-sm cursor-pointer hover:border-amber-400 hover:shadow transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-500 font-medium">Hotel Rooms Live</span>
                  <span className="text-[9px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 group-hover:bg-amber-600 group-hover:text-stone-950 transition-colors">
                    Manage ➔
                  </span>
                </div>
                <div className="text-2xl font-royal font-bold text-amber-800 mt-1">
                  {roomSummary ? `${roomSummary.available} / ${roomSummary.total}` : '8 / 15'} <span className="text-xs font-sans font-normal text-emerald-600 font-bold">Free</span>
                </div>
                <span className="text-[10px] text-stone-500">
                  {roomSummary ? `${roomSummary.checkedIn} In-House • ${roomSummary.reserved} Reserved` : '15 Luxury Suites'}
                </span>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-stone-200/90 shadow-sm col-span-2 md:col-span-1">
                <span className="text-xs text-stone-500 font-medium">Average Hospitality</span>
                <div className="text-2xl font-royal font-bold text-amber-600 mt-1 flex items-center gap-1">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  {stats.avgRating} / 5
                </div>
                <span className="text-[10px] text-stone-400">From guest reviews</span>
              </div>
            </div>
          )}

          {/* Tables Status Matrix */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-amber-600" />
                <h3 className="font-royal text-base font-bold text-stone-800">
                  Dining Tables Live Grid ({tables.length} Tables)
                </h3>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Available</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Occupied</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Reserved</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {tables.map(t => {
                const isOcc = t.status === 'Occupied';
                const isRes = t.status === 'Reserved';

                return (
                  <div
                    key={t.id}
                    className={`p-3 rounded-2xl border text-center space-y-1 ${
                      isOcc
                        ? 'bg-red-50 border-red-300 text-red-900'
                        : isRes
                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                        : 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                    }`}
                  >
                    <span className="font-royal font-bold text-sm block">{t.table_number}</span>
                    <span className="text-[11px] block text-stone-500">{t.capacity} Guests</span>
                    <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isOcc ? 'bg-red-200 text-red-800' : isRes ? 'bg-amber-200 text-amber-800' : 'bg-emerald-200 text-emerald-800'
                    }`}>
                      {t.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Hotel Rooms Live Units Matrix */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-amber-600" />
                <div>
                  <h3 className="font-royal text-base font-bold text-stone-800">
                    Hotel Room Numbers & Live Availability ({roomUnits.length} Units)
                  </h3>
                  <p className="text-xs text-stone-500">
                    Live check-in & check-out status for each physical room and luxury suite.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-2.5 text-xs">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Available ({roomSummary?.available || 0})</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Reserved ({roomSummary?.reserved || 0})</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Checked In ({roomSummary?.checkedIn || 0})</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-stone-400"></span> Checked Out ({roomSummary?.checkedOut || 0})</span>
                </div>
                <button
                  onClick={() => setActiveSubTab('rooms')}
                  className="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs rounded-xl transition-all shadow-sm flex items-center gap-1"
                >
                  Front Desk Desk ➔
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {roomUnits.map(unit => {
                const isAvail = unit.status === 'Available';
                const isRes = unit.status === 'Reserved';
                const isCheckIn = unit.status === 'Checked In';
                const isCheckOut = unit.status === 'Checked Out';

                let bgClasses = 'bg-emerald-50/70 border-emerald-200 text-emerald-950';
                let badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-300';
                if (isRes) {
                  bgClasses = 'bg-amber-50/70 border-amber-200 text-amber-950';
                  badgeClass = 'bg-amber-100 text-amber-800 border-amber-300';
                } else if (isCheckIn) {
                  bgClasses = 'bg-blue-50/70 border-blue-200 text-blue-950';
                  badgeClass = 'bg-blue-100 text-blue-800 border-blue-300';
                } else if (isCheckOut) {
                  bgClasses = 'bg-stone-100 border-stone-200 text-stone-800';
                  badgeClass = 'bg-stone-200 text-stone-700 border-stone-300';
                }

                return (
                  <div
                    key={unit.id}
                    onClick={() => setActiveSubTab('rooms')}
                    className={`p-3 rounded-2xl border text-center space-y-1 cursor-pointer hover:shadow-md transition-all ${bgClasses}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-royal font-bold text-sm">{unit.room_number}</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${badgeClass}`}>
                        {unit.status}
                      </span>
                    </div>
                    <span className="text-[10px] block text-stone-600 truncate font-serif">{unit.room_name}</span>
                    {unit.guest_name ? (
                      <span className="text-[10px] block text-stone-500 font-medium truncate">
                        👤 {unit.guest_name}
                      </span>
                    ) : (
                      <span className="text-[10px] block text-emerald-700 font-semibold">
                        ✨ Ready to Book
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Hotel Room Bookings & Guest Reviews Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Room Bookings */}
            <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-amber-600" />
                <h3 className="font-royal text-base font-bold text-stone-800">
                  Recent Suite Bookings ({roomBookings.length})
                </h3>
              </div>

              {roomBookings.length === 0 ? (
                <p className="text-xs text-stone-500 py-6 text-center">No suite bookings placed yet.</p>
              ) : (
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {roomBookings.map(b => (
                    <div key={b.id} className="p-3 bg-stone-50 rounded-2xl border border-stone-200 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900">{b.guest_name}</span>
                        <span className="font-mono text-amber-800 font-bold">₹{b.total_price}</span>
                      </div>
                      <div className="text-[11px] text-stone-500 flex items-center justify-between">
                        <span>{b.room_name} ({b.nights} Nights)</span>
                        <span className="font-mono text-[10px]">{b.booking_ref}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-stone-400 pt-0.5 border-t border-stone-200/60">
                        <span>Stay: {b.check_in} ➔ {b.check_out}</span>
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
                          b.payment_status === 'Paid' || b.payment_status?.includes('Paid')
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {b.payment_status || 'Pay at Reception'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Customer Reviews Stream */}
            <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                <h3 className="font-royal text-base font-bold text-stone-800">
                  Guest Reviews & Chef Ratings ({reviews.length})
                </h3>
              </div>

              {reviews.length === 0 ? (
                <p className="text-xs text-stone-500 py-6 text-center">No reviews submitted yet.</p>
              ) : (
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {reviews.map(rev => (
                    <div key={rev.id} className="p-3 bg-stone-50 rounded-2xl border border-stone-200 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900">{rev.customer_name}</span>
                        <div className="flex items-center gap-1 text-amber-500 font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {rev.food_rating} / 5
                        </div>
                      </div>
                      {rev.chef_name && (
                        <div className="text-[10px] text-amber-800 font-semibold">
                          Chef: {rev.chef_name} (Rating: {rev.chef_rating}★)
                        </div>
                      )}
                      {rev.comment && (
                        <p className="text-stone-600 text-[11px] italic bg-white p-2 rounded-lg border border-stone-150">
                          "{rev.comment}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* AI Kitchen Diagnostics & Aspect-Attributed Review Calibration */}
          {aiInsights && (
            <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-600" />
                  <div>
                    <h3 className="font-royal text-base font-bold text-stone-800">
                      AI Kitchen Diagnostics & Aspect Calibration ({aiInsights.totalReviews} Reviews Analyzed)
                    </h3>
                    <p className="text-xs text-stone-500">
                      Joins guest reviews with order items to isolate Spice, Oil/Richness, Temperature & Service drift.
                    </p>
                  </div>
                </div>
              </div>

              {/* 4 Aspect Score Meters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Spice Calibration', val: aiInsights.aspectScores.spice },
                  { label: 'Ghee & Oil Richness', val: aiInsights.aspectScores.oil },
                  { label: 'Temp & Freshness', val: aiInsights.aspectScores.freshness },
                  { label: 'Delivery & Service', val: aiInsights.aspectScores.service },
                ].map((asp) => (
                  <div key={asp.label} className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-stone-600 font-medium">{asp.label}</span>
                      <span className="font-bold text-amber-800">{asp.val} / 5</span>
                    </div>
                    <div className="h-1.5 bg-stone-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${asp.val >= 4.2 ? 'bg-emerald-500' : asp.val >= 3.5 ? 'bg-amber-500' : 'bg-red-500'}`}
                        style={{ width: `${Math.min(100, (asp.val / 5) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Calibration Alerts & Chef Matrix */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                    Live Calibration Alerts
                  </span>
                  {aiInsights.calibrationAlerts.map((al) => (
                    <div
                      key={al.id}
                      className={`p-3 rounded-2xl border text-xs flex items-start gap-2.5 ${
                        al.severity === 'high'
                          ? 'bg-red-50 border-red-200 text-red-900'
                          : al.severity === 'medium'
                          ? 'bg-amber-50 border-amber-200 text-amber-950'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      }`}
                    >
                      <AlertCircle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                        al.severity === 'high' ? 'text-red-600' : al.severity === 'medium' ? 'text-amber-600' : 'text-emerald-600'
                      }`} />
                      <div>
                        <strong className="block">{al.title}</strong>
                        <p className="text-[11px] opacity-85 mt-0.5">{al.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                    Chef Station Calibration Status
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {aiInsights.chefPerformance?.map((cp) => (
                      <div key={cp.name} className="p-3 rounded-2xl bg-stone-50 border border-stone-200 text-xs flex items-center justify-between">
                        <div className="min-w-0 pr-2">
                          <span className="font-bold text-stone-900 block truncate">{cp.name}</span>
                          <span className="text-[10px] text-stone-500">{cp.reviewCount} order review(s) • ★{cp.avgRating}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap border ${
                          cp.status === 'Calibrated'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-amber-100 text-amber-800 border-amber-300'
                        }`}>
                          {cp.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* SUB-TAB 2: FRONT DESK & ROOM UNITS MANAGER (CHECK-IN / CHECK-OUT / RESERVATIONS) */}
      {activeSubTab === 'rooms' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Front Desk Header & Status Counters */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
              <div>
                <div className="flex items-center gap-2">
                  <BedDouble className="w-6 h-6 text-amber-600" />
                  <h3 className="font-royal text-xl font-bold text-stone-900">
                    Front Desk & Luxury Suites Manager (होटल कमरा चेक-इन / चेक-आउट)
                  </h3>
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  Manage live room availability, guest check-ins, check-outs, room reservation status and key card assignment.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={fetchData}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-amber-600" /> Refresh Board
                </button>
              </div>
            </div>

            {/* 5 Counter Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div 
                onClick={() => setRoomFilterStatus('All')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  roomFilterStatus === 'All' 
                    ? 'bg-amber-500/10 border-amber-500 text-amber-950 font-bold' 
                    : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                <span className="text-[11px] block text-stone-500 font-medium">Total Inventory</span>
                <span className="text-2xl font-royal font-bold text-stone-900">{roomSummary?.total || roomUnits.length}</span>
                <span className="text-[10px] block text-stone-400">All room units</span>
              </div>

              <div 
                onClick={() => setRoomFilterStatus('Available')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  roomFilterStatus === 'Available' 
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-950 font-bold' 
                    : 'bg-emerald-50/50 border-emerald-200 text-emerald-950 hover:bg-emerald-50'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  <span className="text-[11px] font-medium text-emerald-800">Available (Vacant)</span>
                </div>
                <span className="text-2xl font-royal font-bold text-emerald-700">{roomSummary?.available || 0}</span>
                <span className="text-[10px] block text-emerald-600">Ready to assign</span>
              </div>

              <div 
                onClick={() => setRoomFilterStatus('Reserved')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  roomFilterStatus === 'Reserved' 
                    ? 'bg-amber-500/15 border-amber-500 text-amber-950 font-bold' 
                    : 'bg-amber-50/50 border-amber-200 text-amber-950 hover:bg-amber-50'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  <span className="text-[11px] font-medium text-amber-800">Reserved</span>
                </div>
                <span className="text-2xl font-royal font-bold text-amber-700">{roomSummary?.reserved || 0}</span>
                <span className="text-[10px] block text-amber-600">Awaiting arrival</span>
              </div>

              <div 
                onClick={() => setRoomFilterStatus('Checked In')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  roomFilterStatus === 'Checked In' 
                    ? 'bg-blue-500/15 border-blue-500 text-blue-950 font-bold' 
                    : 'bg-blue-50/50 border-blue-200 text-blue-950 hover:bg-blue-50'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                  <span className="text-[11px] font-medium text-blue-800">Checked In</span>
                </div>
                <span className="text-2xl font-royal font-bold text-blue-700">{roomSummary?.checkedIn || 0}</span>
                <span className="text-[10px] block text-blue-600">Occupied currently</span>
              </div>

              <div 
                onClick={() => setRoomFilterStatus('Checked Out')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all col-span-2 sm:col-span-1 ${
                  roomFilterStatus === 'Checked Out' 
                    ? 'bg-stone-300 border-stone-500 text-stone-950 font-bold' 
                    : 'bg-stone-100 border-stone-200 text-stone-700 hover:bg-stone-200'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-stone-400"></span>
                  <span className="text-[11px] font-medium text-stone-700">Checked Out</span>
                </div>
                <span className="text-2xl font-royal font-bold text-stone-700">{roomSummary?.checkedOut || 0}</span>
                <span className="text-[10px] block text-stone-500">Housekeeping needed</span>
              </div>
            </div>

            {/* Filter toolbar & Search */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                {['All', 'Available', 'Reserved', 'Checked In', 'Checked Out'].map(st => (
                  <button
                    key={st}
                    onClick={() => setRoomFilterStatus(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      roomFilterStatus === st
                        ? 'bg-amber-600 text-stone-950 shadow-sm'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {st === 'All' ? `All Rooms (${roomUnits.length})` : st}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[220px]">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search room no. or guest name..."
                  value={roomSearch}
                  onChange={(e) => setRoomSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-800 outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Rooms Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {roomUnits
              .filter(u => {
                const matchesStatus = roomFilterStatus === 'All' || u.status === roomFilterStatus;
                const matchesSearch = 
                  u.room_number.toLowerCase().includes(roomSearch.toLowerCase()) ||
                  u.room_name.toLowerCase().includes(roomSearch.toLowerCase()) ||
                  (u.guest_name && u.guest_name.toLowerCase().includes(roomSearch.toLowerCase())) ||
                  (u.booking_ref && u.booking_ref.toLowerCase().includes(roomSearch.toLowerCase()));
                return matchesStatus && matchesSearch;
              })
              .map(unit => {
                const isAvail = unit.status === 'Available';
                const isRes = unit.status === 'Reserved';
                const isCheckIn = unit.status === 'Checked In';
                const isCheckOut = unit.status === 'Checked Out';

                let statusBadge = 'bg-emerald-100 text-emerald-800 border-emerald-300';
                let cardBorder = 'border-stone-200 hover:border-emerald-300';
                if (isRes) {
                  statusBadge = 'bg-amber-100 text-amber-800 border-amber-300';
                  cardBorder = 'border-amber-200 hover:border-amber-400';
                } else if (isCheckIn) {
                  statusBadge = 'bg-blue-100 text-blue-800 border-blue-300';
                  cardBorder = 'border-blue-200 hover:border-blue-400';
                } else if (isCheckOut) {
                  statusBadge = 'bg-stone-200 text-stone-800 border-stone-300';
                  cardBorder = 'border-stone-200 hover:border-stone-400';
                }

                return (
                  <div 
                    key={unit.id}
                    className={`bg-white rounded-3xl p-5 border shadow-sm transition-all flex flex-col justify-between gap-4 ${cardBorder}`}
                  >
                    {/* Top Row: Room Number, Status Badge & Price */}
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-royal font-bold text-base shadow-sm ${
                            isAvail ? 'bg-emerald-600 text-white' : isRes ? 'bg-amber-600 text-white' : isCheckIn ? 'bg-blue-600 text-white' : 'bg-stone-600 text-white'
                          }`}>
                            <DoorOpen className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="font-royal text-lg font-bold text-stone-900 block leading-tight">
                              {unit.room_number}
                            </span>
                            <span className="text-[11px] text-stone-500 font-serif">
                              Floor {unit.floor} • {unit.wing}
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusBadge}`}>
                            {unit.status}
                          </span>
                          <span className="text-xs font-bold text-amber-800 block mt-0.5">
                            ₹{unit.price_per_night}/night
                          </span>
                        </div>
                      </div>

                      {/* Room Type Details */}
                      <div className="mt-3 pt-3 border-t border-stone-100">
                        <h4 className="font-royal font-bold text-xs text-stone-800">
                          {unit.room_name}
                        </h4>
                        <span className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">
                          {unit.room_type}
                        </span>
                      </div>

                      {/* Guest Stay Information Box */}
                      {(isCheckIn || isRes) && (
                        <div className="mt-3 p-3 bg-stone-50 rounded-2xl border border-stone-200/80 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-stone-900 flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-amber-600" />
                              {unit.guest_name || 'Guest'}
                            </span>
                            {unit.booking_ref && (
                              <span className="text-[10px] font-mono text-amber-800 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                {unit.booking_ref}
                              </span>
                            )}
                          </div>

                          {unit.guest_phone && (
                            <div className="text-[11px] text-stone-600 flex items-center gap-1.5">
                              <Phone className="w-3 h-3 text-stone-400" />
                              <span>{unit.guest_phone}</span>
                            </div>
                          )}

                          <div className="text-[11px] text-stone-600 flex items-center gap-1.5 pt-1 border-t border-stone-200/50">
                            <Calendar className="w-3 h-3 text-stone-400" />
                            <span>Stay: <strong>{unit.check_in_date || 'Today'}</strong> ➔ <strong>{unit.check_out_date || 'TBD'}</strong></span>
                          </div>

                          {unit.key_card_code && (
                            <div className="text-[10px] text-amber-900 font-mono font-semibold flex items-center gap-1 pt-0.5">
                              <Key className="w-3 h-3 text-amber-600" />
                              <span>Key Card: {unit.key_card_code}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Available State Info */}
                      {isAvail && (
                        <div className="mt-3 p-3 bg-emerald-50/50 rounded-2xl border border-emerald-150 text-xs text-emerald-900 flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                          <span>Unit is inspected & vacant. Ready for instant walk-in guest check-in or online guest reservation.</span>
                        </div>
                      )}

                      {/* Checked Out State Info */}
                      {isCheckOut && (
                        <div className="mt-3 p-3 bg-stone-100 rounded-2xl border border-stone-200 text-xs text-stone-600 space-y-1">
                          <div className="flex items-center gap-1.5 font-semibold text-stone-800">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <span>Guest Checked Out on {unit.check_out_date || 'Today'}</span>
                          </div>
                          <p className="text-[11px] text-stone-500">
                            Awaiting housekeeping service turnover to clean linen and replenish guest amenities.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Front Desk Action Buttons */}
                    <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2 flex-wrap">
                      {isAvail && (
                        <>
                          <button
                            onClick={() => handleOpenCheckIn(unit)}
                            disabled={actionLoading}
                            className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-all"
                          >
                            <LogIn className="w-3.5 h-3.5" /> Front Desk Check-In
                          </button>
                          <button
                            onClick={() => handleSetRoomStatus(unit.room_number, 'Reserved')}
                            disabled={actionLoading}
                            className="py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs transition-all"
                            title="Hold this room as Reserved"
                          >
                            Hold / Reserve
                          </button>
                        </>
                      )}

                      {isRes && (
                        <>
                          <button
                            onClick={() => handleOpenCheckIn(unit)}
                            disabled={actionLoading}
                            className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-all"
                          >
                            <LogIn className="w-3.5 h-3.5" /> Check-In Guest
                          </button>
                          <button
                            onClick={() => handleSetRoomStatus(unit.room_number, 'Available')}
                            disabled={actionLoading}
                            className="py-2 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-all"
                            title="Cancel reservation and free up room"
                          >
                            Free Room
                          </button>
                        </>
                      )}

                      {isCheckIn && (
                        <>
                          <button
                            onClick={() => handleCheckOut(unit, 'Checked Out')}
                            disabled={actionLoading}
                            className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-stone-800 to-stone-900 hover:from-stone-700 hover:to-stone-800 text-amber-300 font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-all"
                          >
                            <LogOut className="w-3.5 h-3.5 text-amber-400" /> Check-Out Guest
                          </button>
                          <button
                            onClick={() => handleSetRoomStatus(unit.room_number, 'Available')}
                            disabled={actionLoading}
                            className="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-xs transition-all"
                            title="Directly mark room as Clean & Available"
                          >
                            Direct Available
                          </button>
                        </>
                      )}

                      {isCheckOut && (
                        <>
                          <button
                            onClick={() => handleSetRoomStatus(unit.room_number, 'Available')}
                            disabled={actionLoading}
                            className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-all"
                          >
                            <Sparkles className="w-3.5 h-3.5" /> Mark Clean & Available
                          </button>
                          <button
                            onClick={() => handleOpenCheckIn(unit)}
                            disabled={actionLoading}
                            className="py-2 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs transition-all"
                          >
                            Re-Check In
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: MENU MANAGER (ADD / EDIT / DELETE DISHES) */}
      {activeSubTab === 'menu' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-6 animate-fadeIn">
          
          {/* Menu Manager Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
            <div>
              <div className="flex items-center gap-2">
                <Utensils className="w-5 h-5 text-amber-600" />
                <h3 className="font-royal text-lg font-bold text-stone-900">
                  Royal Menu Manager (व्यंजन प्रबंधन)
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                  {menuItems.length} Dishes
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-1">
                Add new Indian delicacies, modify prices, update spice levels, or delete items instantly.
              </p>
            </div>

            <button
              onClick={handleOpenAddDish}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-xs shadow-md transition-all self-start sm:self-auto"
            >
              <Plus className="w-4 h-4 text-stone-950" />
              Add New Dish (नया व्यंजन जोड़ें)
            </button>
          </div>

          {/* Search & Category Filter */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none flex-1">
              <button
                onClick={() => setMenuCategoryFilter('All')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  menuCategoryFilter === 'All'
                    ? 'bg-amber-600 text-stone-950 shadow-sm'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                All Categories ({menuItems.length})
              </button>
              {categoriesList.map(cat => (
                <button
                  key={cat}
                  onClick={() => setMenuCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                    menuCategoryFilter === cat
                      ? 'bg-amber-600 text-stone-950 font-bold shadow-sm'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative min-w-[200px]">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search dish name..."
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-800 outline-none"
              />
            </div>
          </div>

          {/* Dishes Table / Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDishes.map(dish => (
              <div 
                key={dish.id}
                className="bg-stone-50 rounded-2xl border border-stone-200 p-4 flex gap-3 hover:border-amber-400 transition-all shadow-sm"
              >
                <img 
                  src={dish.image_url} 
                  alt={dish.name}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = dish.is_veg === 1
                      ? 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'
                      : 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80';
                  }}
                  className="w-20 h-20 rounded-xl object-cover border border-stone-200 flex-shrink-0"
                />

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-1">
                      <h4 className="font-royal text-xs font-bold text-stone-900 truncate">
                        {dish.name}
                      </h4>
                      <span className="font-bold text-xs text-amber-800 whitespace-nowrap">
                        ₹{dish.price}
                      </span>
                    </div>

                    <p className="text-[11px] text-stone-500 line-clamp-1 mt-0.5">
                      {dish.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-1 mt-1.5 text-[9px]">
                      <span className={`px-1.5 py-0.5 rounded font-bold ${
                        dish.is_veg ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {dish.is_veg ? '🌱 Veg' : '🍗 Non-Veg'}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-stone-200 text-stone-700 font-medium">
                        {dish.spice_default || 'Medium'}
                      </span>
                      <span className="text-stone-400">
                        {dish.category}
                      </span>
                    </div>
                  </div>

                  {/* Actions: Edit & Delete */}
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200/60 mt-2">
                    <button
                      onClick={() => handleOpenEditDish(dish)}
                      className="p-1.5 rounded-lg bg-white border border-stone-200 text-stone-700 hover:text-amber-700 hover:border-amber-300 text-[11px] flex items-center gap-1 transition-colors"
                      title="Edit Dish"
                    >
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteDish(dish.id, dish.name)}
                      className="p-1.5 rounded-lg bg-white border border-stone-200 text-stone-500 hover:text-red-600 hover:border-red-300 text-[11px] flex items-center gap-1 transition-colors"
                      title="Delete Dish"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* DISH ADD / EDIT MODAL */}
      {isDishModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative text-stone-900 border border-stone-200 max-h-[90vh] flex flex-col">
            
            {/* Header */}
            <div className="p-4 bg-stone-900 text-stone-100 flex items-center justify-between border-b border-amber-600/30">
              <div className="flex items-center gap-2">
                <Utensils className="w-5 h-5 text-amber-400" />
                <h3 className="font-royal text-base font-bold text-amber-200">
                  {editingDish ? 'Edit Dish (व्यंजन बदलें)' : 'Add New Indian Dish (नया व्यंजन जोड़ें)'}
                </h3>
              </div>
              <button
                onClick={() => setIsDishModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveDish} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
              
              <div>
                <label className="block font-semibold text-stone-800 mb-1">Dish Name (e.g. Masala Dosa, Rogan Josh) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Shahi Paneer Tikka (शाही पनीर टिक्का)"
                  value={dishForm.name}
                  onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 focus:border-amber-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-800 mb-1">Category *</label>
                  <select
                    value={dishForm.category}
                    onChange={(e) => setDishForm({ ...dishForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 focus:border-amber-500 outline-none"
                  >
                    {categoriesList.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-stone-800 mb-1">Price in Rupees (₹) *</label>
                  <input
                    type="number"
                    min="10"
                    max="10000"
                    required
                    value={dishForm.price}
                    onChange={(e) => setDishForm({ ...dishForm, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 focus:border-amber-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-stone-800 mb-1">Culinary Description</label>
                <textarea
                  rows="2"
                  placeholder="Describe ingredients, cooking technique, spices..."
                  value={dishForm.description}
                  onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 focus:border-amber-500 outline-none resize-none"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-800 mb-1">Assigned Master Chef</label>
                  <select
                    value={dishForm.recommended_chef_id}
                    onChange={(e) => setDishForm({ ...dishForm, recommended_chef_id: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 focus:border-amber-500 outline-none"
                  >
                    {chefs.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-stone-800 mb-1">Spice Level</label>
                  <select
                    value={dishForm.spice_default}
                    onChange={(e) => setDishForm({ ...dishForm, spice_default: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 focus:border-amber-500 outline-none"
                  >
                    <option value="Mild">Mild 🌸</option>
                    <option value="Medium">Medium 🌶️</option>
                    <option value="Spicy">Spicy 🌶️🌶️</option>
                    <option value="Extra Desi Spicy">Extra Desi Spicy 🔥</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dishForm.is_veg}
                    onChange={(e) => setDishForm({ ...dishForm, is_veg: e.target.checked })}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <span className="font-semibold text-emerald-800">Pure Vegetarian (🌱)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dishForm.is_jain_possible}
                    onChange={(e) => setDishForm({ ...dishForm, is_jain_possible: e.target.checked })}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <span className="font-semibold text-stone-700">Jain / Sattvik Option</span>
                </label>
              </div>

              <div>
                <label className="block font-semibold text-stone-800 mb-1">Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={dishForm.image_url}
                  onChange={(e) => setDishForm({ ...dishForm, image_url: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 focus:border-amber-500 outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-stone-950" />
                  {editingDish ? 'Save Changes' : 'Add Dish to Hotel Menu'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* FRONT DESK CHECK-IN MODAL */}
      {checkInModalUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative text-stone-900 border border-stone-200 flex flex-col">
            
            {/* Header */}
            <div className="p-4 bg-stone-900 text-stone-100 flex items-center justify-between border-b border-amber-600/30">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-xl bg-amber-500 text-stone-950 font-bold">
                  <LogIn className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-royal text-base font-bold text-amber-200">
                    Front Desk Check-In — {checkInModalUnit.room_number}
                  </h3>
                  <p className="text-[11px] text-stone-400">
                    {checkInModalUnit.room_name} • Floor {checkInModalUnit.floor} ({checkInModalUnit.wing})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCheckInModalUnit(null)}
                className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleConfirmCheckIn} className="p-6 space-y-4 text-xs">
              
              <div>
                <label className="block font-semibold text-stone-800 mb-1">
                  Guest Full Name * (अतिथि का नाम)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikramaditya Rathore"
                  value={checkInForm.guest_name}
                  onChange={(e) => setCheckInForm({ ...checkInForm, guest_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 focus:border-amber-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-800 mb-1">
                    Mobile Phone * (फ़ोन नंबर)
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 00000"
                    value={checkInForm.guest_phone}
                    onChange={(e) => setCheckInForm({ ...checkInForm, guest_phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-stone-800 mb-1">
                    Email Address (ईमेल)
                  </label>
                  <input
                    type="email"
                    placeholder="guest@example.com"
                    value={checkInForm.guest_email}
                    onChange={(e) => setCheckInForm({ ...checkInForm, guest_email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 focus:border-amber-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-800 mb-1">
                    Check-In Date * (आगमन तिथि)
                  </label>
                  <input
                    type="date"
                    required
                    value={checkInForm.check_in_date}
                    onChange={(e) => setCheckInForm({ ...checkInForm, check_in_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-stone-800 mb-1">
                    Check-Out Date * (प्रस्थान तिथि)
                  </label>
                  <input
                    type="date"
                    required
                    value={checkInForm.check_out_date}
                    onChange={(e) => setCheckInForm({ ...checkInForm, check_out_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 focus:border-amber-500 outline-none"
                  />
                </div>
              </div>

              <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-stone-500 block font-medium">Assigned Key Card</span>
                  <span className="font-mono font-bold text-amber-900 text-xs">
                    🔑 {checkInModalUnit.key_card_code || `KEY-${checkInModalUnit.room_number}`}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-stone-500 block font-medium">Room Rate</span>
                  <span className="font-bold text-amber-900 text-xs">₹{checkInModalUnit.price_per_night} / night</span>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCheckInModalUnit(null)}
                  className="w-1/3 py-2.5 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="w-2/3 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  {actionLoading ? 'Checking In...' : 'Confirm Guest Check-In'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
