import React, { useState, useEffect } from 'react';
import { 
  BedDouble, Calendar, Users, Sparkles, CheckCircle2, ShieldCheck, 
  Wifi, Coffee, Bath, Star, ChevronRight, X, Phone, PhoneCall, 
  Bell, Utensils, Clock, QrCode, CreditCard, Banknote, Printer, 
  MessageCircle, HelpCircle, UserCheck, Flame, Leaf, Receipt,
  DoorOpen, LogIn, LogOut, Key, RefreshCw, Search, CheckCircle, AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/sound';
import { generateUPIQRCodeDataUrl } from '../utils/qrHelper';

const RECEPTION_CONTACTS = {
  phonePrimary: '+91 141 289 9000',
  phoneMobile: '+91 98765 43210',
  intercomReception: 'Dial 9',
  intercomButler: 'Dial 1',
  intercomDining: 'Dial 2',
  whatsapp: '+919876543210',
  hours: '24 Hours / 7 Days'
};

const ROOM_SERVICE_MENU = [
  { id: 'rs-1', category: 'dining', name: 'Royal Rajput Midnight Thali', price: 580, desc: 'Dal Baati Churma, Paneer Lababdar, Gatta Curry, Roti & Sweet' },
  { id: 'rs-2', category: 'dining', name: 'Kesar Masala Chai & Khari Biscuits', price: 140, desc: 'Brewed with royal saffron, green cardamom & fresh milk' },
  { id: 'rs-3', category: 'dining', name: 'Maharaja Heritage Club Sandwich', price: 340, desc: 'Triple-decker paneer & mint chutney with spiced fries' },
  { id: 'rs-4', category: 'dining', name: 'Heritage Kesar Malai Lassi', price: 160, desc: 'Thick hand-churned yogurt laced with saffron & pistachios' },
  { id: 'rs-5', category: 'dining', name: 'Dum Mutton Biryani Pot for One', price: 620, desc: 'Slow-cooked in sealed earthen pot with burani raita' },
  { id: 'rs-6', category: 'butler', name: 'Royal Butler Call & Luggage Assistance', price: 0, desc: 'Bellhop assistance for check-in / check-out luggage transfer' },
  { id: 'rs-7', category: 'butler', name: 'Morning Wake-Up Call with Warm Water', price: 0, desc: 'Personalized morning call with copper vessel warm water' },
  { id: 'rs-8', category: 'housekeeping', name: 'Fresh Egyptian Cotton Towels & Bathrobe', price: 0, desc: 'Extra plush bath linen delivered to your suite' },
  { id: 'rs-9', category: 'housekeeping', name: 'Extra Feather Pillows & Silk Quilt', price: 0, desc: 'Hypoallergenic soft pillows and warm silk quilt' },
  { id: 'rs-10', category: 'housekeeping', name: 'Evening Turndown & Aromatherapy', price: 0, desc: 'Bed freshening with royal lavender essential oil' },
];

export default function RoomBookingSection({ rooms = [] }) {
  // Booking modal state
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingUpiQr, setBookingUpiQr] = useState(null);

  // Live Room Units & Numbers State
  const [roomUnits, setRoomUnits] = useState([]);
  const [unitsSummary, setUnitsSummary] = useState({ total: 15, available: 8, reserved: 3, checkedIn: 3, checkedOut: 1 });
  const [unitFilter, setUnitFilter] = useState('All'); // 'All' | 'Available' | 'Reserved' | 'Checked In' | 'Checked Out'
  const [unitSearch, setUnitSearch] = useState('');
  const [loadingUnits, setLoadingUnits] = useState(false);
  const [conciergeData, setConciergeData] = useState(null);

  // Room Service modal state
  const [isRoomServiceOpen, setIsRoomServiceOpen] = useState(false);
  const [selectedServiceCategory, setSelectedServiceCategory] = useState('dining'); // 'dining' | 'butler' | 'housekeeping'
  const [selectedServiceItems, setSelectedServiceItems] = useState([]);
  const [roomServiceConfirmed, setRoomServiceConfirmed] = useState(null);
  const [submittingService, setSubmittingService] = useState(false);
  const [serviceUpiQr, setServiceUpiQr] = useState(null);

  // Room Service Form
  const [serviceForm, setServiceForm] = useState({
    room_number: 'Suite 201',
    guest_name: '',
    guest_phone: '',
    special_instructions: '',
    payment_method: 'Charge to Room Folio' // 'Charge to Room Folio' | 'Instant UPI' | 'Cash to Steward'
  });

  // Room Booking Form state
  const [formData, setFormData] = useState({
    guest_name: '',
    guest_email: '',
    guest_phone: '',
    room_number: '',
    check_in: new Date().toISOString().split('T')[0],
    check_out: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    guests_count: 2,
    payment_method: 'Instant UPI' // 'Instant UPI' | 'Pay at Reception' | 'Credit Card'
  });

  // Fetch Live Room Units with Room Numbers & Statuses
  const fetchUnits = async () => {
    try {
      setLoadingUnits(true);
      const res = await fetch('/api/rooms/units');
      const data = await res.json();
      if (data && data.units) {
        setRoomUnits(data.units);
        if (data.summary) setUnitsSummary(data.summary);
      }
    } catch (e) {
      console.error('Error fetching room units:', e);
    } finally {
      setLoadingUnits(false);
    }
  };

  useEffect(() => {
    fetchUnits();
    fetch('/api/ai/room-concierge')
      .then(r => r.json())
      .then(data => setConciergeData(data))
      .catch(() => {});

    const handleRoomsUpdated = () => {
      fetchUnits();
      fetch('/api/ai/room-concierge')
        .then(r => r.json())
        .then(data => setConciergeData(data))
        .catch(() => {});
    };
    window.addEventListener('rooms-updated', handleRoomsUpdated);
    return () => window.removeEventListener('rooms-updated', handleRoomsUpdated);
  }, []);

  const calculateNights = () => {
    const start = new Date(formData.check_in);
    const end = new Date(formData.check_out);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
  };

  const nights = calculateNights();
  const totalPrice = selectedRoom ? selectedRoom.price_per_night * nights : 0;

  // Generate UPI QR for Room Booking if UPI selected
  useEffect(() => {
    if (formData.payment_method === 'Instant UPI' && totalPrice > 0) {
      generateUPIQRCodeDataUrl(totalPrice, 'swagatamheritage@upi', 'Swagatam Heritage Suites')
        .then(setBookingUpiQr)
        .catch(console.error);
    }
  }, [formData.payment_method, totalPrice]);

  // Open Room Booking Modal
  const handleOpenBooking = (room, preselectedRoomNumber = '') => {
    setSelectedRoom(room);
    setFormData(prev => ({ ...prev, room_number: preselectedRoomNumber || '' }));
    setBookingConfirmed(null);
    setIsModalOpen(true);
    soundManager.playClick();
  };

  // Quick Reserve a specific room unit
  const handleReserveRoomUnit = (unit) => {
    const matchedRoom = rooms.find(r => r.id === unit.room_type_id) || {
      id: unit.room_type_id,
      name: unit.room_name,
      price_per_night: unit.price_per_night,
      room_type: unit.room_type || 'Heritage Suite'
    };
    handleOpenBooking(matchedRoom, unit.room_number);
  };

  // Open Room Service Modal
  const handleOpenRoomService = (defaultRoomNumber = 'Suite 201') => {
    setServiceForm(prev => ({ ...prev, room_number: defaultRoomNumber }));
    setSelectedServiceItems([ROOM_SERVICE_MENU[0]]); // default first item
    setRoomServiceConfirmed(null);
    setIsRoomServiceOpen(true);
    soundManager.playClick();
  };

  // 1-Tap AI Stay-to-Dining Concierge Bundle
  const handleApplyConciergeBundle = (bundle) => {
    const targetRoom = conciergeData?.targetRoom;
    const matchedItems = ROOM_SERVICE_MENU.filter(item =>
      bundle.items_summary.toLowerCase().includes(item.name.toLowerCase().split(' ')[0])
    );
    setServiceForm({
      room_number: targetRoom?.room_number || 'Room 102',
      guest_name: targetRoom?.guest_name || '',
      guest_phone: targetRoom?.guest_phone || '',
      special_instructions: bundle.special_instructions,
      payment_method: 'Charge to Room Folio'
    });
    setSelectedServiceCategory(bundle.service_type.includes('Butler') ? 'butler' : 'dining');
    setSelectedServiceItems(matchedItems.length > 0 ? matchedItems : [ROOM_SERVICE_MENU[0]]);
    setRoomServiceConfirmed(null);
    setIsRoomServiceOpen(true);
    soundManager.playClick();
  };

  // Toggle item in Room Service order
  const handleToggleServiceItem = (item) => {
    setSelectedServiceItems(prev => {
      const exists = prev.find(i => i.id === item.id);
      if (exists) {
        return prev.filter(i => i.id !== item.id);
      } else {
        return [...prev, item];
      }
    });
  };

  const serviceTotalAmount = selectedServiceItems.reduce((acc, item) => acc + item.price, 0);

  // Generate UPI QR for Room Service if UPI selected
  useEffect(() => {
    if (serviceForm.payment_method === 'Instant UPI' && serviceTotalAmount > 0) {
      generateUPIQRCodeDataUrl(serviceTotalAmount, 'swagatamheritage@upi', 'Swagatam Room Service')
        .then(setServiceUpiQr)
        .catch(console.error);
    }
  }, [serviceForm.payment_method, serviceTotalAmount]);

  // Confirm Room Booking
  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!selectedRoom) return;

    setSubmitting(true);
    soundManager.playClick();

    const paymentStatus = formData.payment_method === 'Pay at Reception' 
      ? 'Pay at Check-in (Reception Desk)' 
      : 'Paid & Settled';

    try {
      const payload = {
        guest_name: formData.guest_name,
        guest_email: formData.guest_email,
        guest_phone: formData.guest_phone,
        room_id: selectedRoom.id,
        room_number: formData.room_number || null,
        check_in: formData.check_in,
        check_out: formData.check_out,
        nights,
        guests_count: formData.guests_count,
        total_price: totalPrice,
        payment_method: formData.payment_method,
        payment_status: paymentStatus
      };

      const res = await fetch('/api/rooms/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        soundManager.playSuccessChime();
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 }
        });
        setBookingConfirmed({
          ...payload,
          booking_ref: data.booking_ref,
          room_number: data.room_number || formData.room_number || 'Auto-Assigned Room',
          room_name: selectedRoom.name,
          payment_status: data.payment_status || paymentStatus
        });
        // Refresh live room units board
        fetchUnits();
        window.dispatchEvent(new Event('rooms-updated'));
      }
    } catch (err) {
      console.error(err);
      alert('Failed to confirm room booking.');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Room Service Request
  const handleConfirmRoomService = async (e) => {
    e.preventDefault();
    if (!serviceForm.guest_name) {
      alert('Please enter guest name');
      return;
    }

    setSubmittingService(true);
    soundManager.playClick();

    const paymentStatus = serviceForm.payment_method === 'Instant UPI' 
      ? 'Paid (UPI)' 
      : serviceForm.payment_method === 'Charge to Room Folio'
      ? 'Charged to Room Folio'
      : 'Cash on Delivery (Pending)';

    const itemsSummary = selectedServiceItems.map(i => i.name).join(', ') || 'Royal Concierge Assistance';

    try {
      const payload = {
        room_number: serviceForm.room_number,
        guest_name: serviceForm.guest_name,
        guest_phone: serviceForm.guest_phone,
        service_type: selectedServiceCategory === 'dining' ? 'In-Room Dining' : selectedServiceCategory === 'butler' ? 'Royal Butler Call' : 'Housekeeping & Linen',
        items_summary: itemsSummary,
        total_amount: serviceTotalAmount,
        payment_method: serviceForm.payment_method,
        payment_status: paymentStatus,
        special_instructions: serviceForm.special_instructions
      };

      const res = await fetch('/api/rooms/service', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        soundManager.playSuccessChime();
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 }
        });
        setRoomServiceConfirmed({
          ...payload,
          request_ref: data.request_ref || 'RS-' + Math.floor(1000 + Math.random() * 9000),
          payment_status: data.payment_status || paymentStatus
        });
      }
    } catch (err) {
      console.error(err);
      alert('Failed to dispatch room service request');
    } finally {
      setSubmittingService(false);
    }
  };

  return (
    <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      
      {/* ========================================================================= */}
      {/* 1. ROYAL RECEPTION & FRONT DESK 24/7 CONCIERGE BAR                       */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-r from-stone-950 via-stone-900 to-amber-950 border-2 border-amber-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl text-stone-100 relative overflow-hidden">
        
        {/* Decorative Gold Accent Lines */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
        <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-amber-500/10 blur-2xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          
          {/* Left: Royal Reception Badging & Number Details */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40">
                <PhoneCall className="w-5 h-5 text-amber-400" />
              </span>
              <div>
                <span className="text-[10px] font-royal uppercase tracking-widest text-amber-400 block font-bold">
                  24/7 Front Desk & Royal Concierge
                </span>
                <h3 className="font-royal text-lg sm:text-xl font-bold text-amber-200">
                  Palace Reception & Guest Assistance
                </h3>
              </div>
            </div>

            <p className="text-xs text-stone-300 max-w-xl leading-relaxed">
              For early check-in, luxury airport pickup, billing queries, or in-room assistance, reach our 24/7 reception desk:
            </p>

            {/* Hotline Numbers Grid */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {/* Primary Hotline Phone */}
              <a 
                href={`tel:${RECEPTION_CONTACTS.phonePrimary.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-900/90 border border-amber-500/50 hover:border-amber-400 text-amber-300 hover:text-white transition-all text-xs font-bold font-mono group"
              >
                <Phone className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
                <span>Reception: {RECEPTION_CONTACTS.phonePrimary}</span>
              </a>

              {/* Mobile Hotline */}
              <a 
                href={`tel:${RECEPTION_CONTACTS.phoneMobile.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-900/90 border border-amber-500/30 hover:border-amber-400 text-stone-200 hover:text-white transition-all text-xs font-mono font-bold"
              >
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <span>Mobile: {RECEPTION_CONTACTS.phoneMobile}</span>
              </a>

              {/* In-Room Intercom */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                <Bell className="w-3.5 h-3.5 text-amber-400" />
                <span>In-Room Intercom: <strong className="text-white">Dial 9</strong></span>
              </div>
            </div>
          </div>

          {/* Right: Quick Action Buttons (Call / Order Room Service) */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 self-start lg:self-auto flex-shrink-0">
            <button
              onClick={() => handleOpenRoomService('Suite 201')}
              className="px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-xs sm:text-sm shadow-xl flex items-center gap-2 transition-all active:scale-95 cursor-pointer font-royal"
            >
              <Utensils className="w-4 h-4" />
              Order Room Service & Butler
            </button>

            <a
              href={`https://wa.me/${RECEPTION_CONTACTS.whatsapp.replace(/\+/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 rounded-2xl bg-stone-900 hover:bg-stone-800 border border-emerald-500/50 hover:border-emerald-400 text-emerald-300 font-bold text-xs sm:text-sm transition-all flex items-center gap-2 shadow-md"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              WhatsApp Reception
            </a>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1b. AI STAY-TO-DINING CONCIERGE (LINKED TO CHECKED-IN SUITES)            */}
      {/* ========================================================================= */}
      {conciergeData?.bundles?.length > 0 && (
        <div className="bg-gradient-to-r from-amber-50 via-white to-amber-50 border border-amber-300/80 rounded-3xl p-5 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              <div>
                <h3 className="font-royal text-sm sm:text-base font-bold text-stone-900">
                  AI Stay-to-Dining Concierge • {conciergeData.dayPart}
                </h3>
                <p className="text-[11px] text-stone-600">
                  {conciergeData.targetRoom
                    ? `Personalized 1-tap Food + Butler + Housekeeping bundles for ${conciergeData.targetRoom.room_number} (${conciergeData.targetRoom.guest_name})`
                    : '1-tap synchronized Food + Butler + Housekeeping bundles'}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 self-start sm:self-auto">
              {conciergeData.activeRoomsCount} Active Stays Connected
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {conciergeData.bundles.map((bundle) => (
              <div
                key={bundle.id}
                className="bg-white rounded-2xl p-3.5 border border-amber-200 flex items-center justify-between gap-3 hover:border-amber-400 transition-all shadow-2xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-amber-600 text-stone-950">
                      {bundle.badge}
                    </span>
                    <span className="text-xs font-bold text-amber-900">₹{bundle.total_amount}</span>
                  </div>
                  <h4 className="font-royal text-xs font-bold text-stone-900 truncate">{bundle.title}</h4>
                  <p className="text-[11px] text-stone-600 line-clamp-1">{bundle.items_summary}</p>
                  <p className="text-[10px] text-stone-400 line-clamp-1">{bundle.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleApplyConciergeBundle(bundle)}
                  className="px-3 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-300 font-bold text-[11px] whitespace-nowrap shadow transition-all cursor-pointer"
                >
                  1-Tap Order ➔
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. LIVE ROOM NUMBERS & AVAILABILITY BOARD (RESERVE / CHECK-IN STATUS)     */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-sm space-y-6">
        
        {/* Header & Live Badges */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-amber-700 font-serif text-xs uppercase tracking-widest font-bold">
              <DoorOpen className="w-4 h-4 text-amber-600" /> Real-Time Room Status & Numbers
            </div>
            <h3 className="font-royal text-xl sm:text-2xl font-bold text-stone-900 mt-1">
              Rooms Available & Live Room Numbers ({unitsSummary.total} Total Rooms)
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Select any vacant room number to reserve directly, or check live guest check-in and check-out status.
            </p>
          </div>

          {/* Real-time Status Badges */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Available (Vacant): {unitsSummary.available}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              Reserved: {unitsSummary.reserved}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-300 text-blue-900 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              Checked In: {unitsSummary.checkedIn}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-300 text-purple-900 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
              Checked Out: {unitsSummary.checkedOut}
            </span>

            <button
              onClick={fetchUnits}
              disabled={loadingUnits}
              className="p-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 transition-all cursor-pointer"
              title="Refresh Room Availability"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-amber-700 ${loadingUnits ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Filter Pills & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-stone-100">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'All', label: 'All Rooms', count: unitsSummary.total },
              { id: 'Available', label: 'Available (Vacant)', count: unitsSummary.available },
              { id: 'Reserved', label: 'Reserved', count: unitsSummary.reserved },
              { id: 'Checked In', label: 'Checked In', count: unitsSummary.checkedIn },
              { id: 'Checked Out', label: 'Checked Out', count: unitsSummary.checkedOut }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setUnitFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  unitFilter === f.id
                    ? 'bg-amber-600 text-stone-950 shadow-sm'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                {f.label} ({f.count})
              </button>
            ))}
          </div>

          {/* Quick Search */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Filter Room #, floor or wing..."
              value={unitSearch}
              onChange={(e) => setUnitSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-800 outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* Room Units Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
          {roomUnits
            .filter(u => {
              const matchesFilter = unitFilter === 'All' || u.status === unitFilter;
              const matchesSearch = !unitSearch || 
                u.room_number.toLowerCase().includes(unitSearch.toLowerCase()) ||
                u.room_name.toLowerCase().includes(unitSearch.toLowerCase()) ||
                u.floor.toLowerCase().includes(unitSearch.toLowerCase()) ||
                u.wing.toLowerCase().includes(unitSearch.toLowerCase()) ||
                (u.guest_name && u.guest_name.toLowerCase().includes(unitSearch.toLowerCase()));
              return matchesFilter && matchesSearch;
            })
            .map(unit => {
              const isAvail = unit.status === 'Available';
              const isRes = unit.status === 'Reserved';
              const isChkIn = unit.status === 'Checked In';
              const isChkOut = unit.status === 'Checked Out';

              return (
                <div
                  key={unit.id}
                  className={`p-3.5 rounded-2xl border transition-all duration-200 flex flex-col justify-between space-y-2.5 ${
                    isAvail
                      ? 'bg-emerald-50/50 border-emerald-200 hover:border-emerald-400 hover:shadow-md'
                      : isRes
                      ? 'bg-amber-50/50 border-amber-200 hover:border-amber-400'
                      : isChkIn
                      ? 'bg-blue-50/50 border-blue-200 hover:border-blue-400'
                      : 'bg-purple-50/50 border-purple-200 hover:border-purple-400'
                  }`}
                >
                  {/* Top: Room Number & Status Badge */}
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-royal font-bold text-sm text-stone-900 flex items-center gap-1">
                      <Key className="w-3.5 h-3.5 text-amber-700" />
                      {unit.room_number}
                    </span>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isAvail
                        ? 'bg-emerald-200 text-emerald-900'
                        : isRes
                        ? 'bg-amber-200 text-amber-900'
                        : isChkIn
                        ? 'bg-blue-200 text-blue-900'
                        : 'bg-purple-200 text-purple-900'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        isAvail ? 'bg-emerald-600' : isRes ? 'bg-amber-600' : isChkIn ? 'bg-blue-600' : 'bg-purple-600'
                      }`}></span>
                      {unit.status}
                    </span>
                  </div>

                  {/* Suite Type & Floor/Wing */}
                  <div className="text-xs">
                    <span className="font-semibold text-stone-800 line-clamp-1 block" title={unit.room_name}>
                      {unit.room_name}
                    </span>
                    <span className="text-[11px] text-stone-500 block">
                      {unit.floor} • {unit.wing}
                    </span>
                  </div>

                  {/* Stay Dates / Guest / Availability Context */}
                  <div className="text-[11px] pt-1.5 border-t border-stone-200/60 text-stone-600">
                    {isAvail ? (
                      <span className="text-emerald-700 font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Vacant & Ready
                      </span>
                    ) : isRes ? (
                      <div className="space-y-0.5">
                        <span className="text-amber-800 font-semibold block truncate">
                          Guest: {unit.guest_name || 'Reserved'}
                        </span>
                        <span className="text-[10px] text-stone-500 block">
                          Stay: {unit.check_in_date || 'Upcoming'} ➔ {unit.check_out_date || 'TBD'}
                        </span>
                      </div>
                    ) : isChkIn ? (
                      <div className="space-y-0.5">
                        <span className="text-blue-800 font-semibold block truncate">
                          Guest: {unit.guest_name}
                        </span>
                        <span className="text-[10px] text-stone-500 block">
                          Check-out: {unit.check_out_date}
                        </span>
                      </div>
                    ) : (
                      <span className="text-purple-700 font-medium block">
                        Checked Out • Ready to Clean
                      </span>
                    )}
                  </div>

                  {/* Bottom: Rate & Action Button */}
                  <div className="flex items-center justify-between pt-1 border-t border-stone-200/60 text-xs">
                    <span className="font-mono font-bold text-amber-900">
                      ₹{unit.price_per_night}
                      <span className="text-[10px] text-stone-400 font-normal">/nt</span>
                    </span>

                    {isAvail ? (
                      <button
                        onClick={() => handleReserveRoomUnit(unit)}
                        className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-amber-600 hover:text-stone-950 text-amber-300 font-bold text-[11px] transition-all cursor-pointer shadow-xs"
                      >
                        Reserve ➔
                      </button>
                    ) : isChkIn ? (
                      <button
                        onClick={() => handleOpenRoomService(unit.room_number)}
                        className="px-2 py-0.5 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-900 text-[10px] font-bold transition-all cursor-pointer"
                        title="Order in-room dining for this room"
                      >
                        Room Service
                      </button>
                    ) : (
                      <span className="text-[10px] font-mono text-stone-400">
                        {isRes ? unit.booking_ref || 'Reserved' : 'Inspected'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. SUITES SECTION HEADER                                                  */}
      {/* ========================================================================= */}
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 text-amber-600 font-serif text-xs uppercase tracking-widest font-bold">
          <Sparkles className="w-3.5 h-3.5" /> Royal Palace Accommodations
        </div>
        <h2 className="font-royal text-2xl sm:text-4xl font-bold text-stone-900">
          Heritage Suites & Royal Chambers
        </h2>
        <p className="text-stone-600 text-xs sm:text-sm">
          Immerse yourself in centuries of Rajput and Mughal grandeur. Every suite features handcrafted antique teak wood, royal butler service, 24/7 room service, and courtyard vistas.
        </p>
      </div>

      {/* ========================================================================= */}
      {/* 3. ROOMS GRID WITH ROOM SERVICE TRIGGER BUTTONS                          */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {rooms.map((room) => (
          <div
            key={room.id}
            className="group bg-white rounded-3xl border border-stone-200/90 overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col"
          >
            {/* Image */}
            <div className="relative h-64 w-full overflow-hidden">
              <img
                src={room.image_url}
                alt={room.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent"></div>

              <div className="absolute top-4 left-4 bg-stone-900/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-amber-300 border border-amber-500/30">
                {room.room_type}
              </div>

              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                <div>
                  <span className="text-xs text-amber-200 block">{room.size_sqft} sq.ft • {room.capacity}</span>
                  <h3 className="font-royal text-xl font-bold">{room.name}</h3>
                </div>
                <div className="text-right">
                  <span className="text-xs text-stone-300 block">per night</span>
                  <span className="text-xl font-bold text-amber-300">₹{room.price_per_night}</span>
                </div>
              </div>
            </div>

            {/* Description & Amenities */}
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {room.description}
              </p>

              {/* Amenities chips */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-stone-100">
                {room.amenities && room.amenities.map((amenity, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 text-xs font-medium flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    {amenity}
                  </span>
                ))}
              </div>

              {/* Dual Action Buttons: Reserve Stay + Request Room Service */}
              <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  onClick={() => handleOpenBooking(room)}
                  className="py-3 px-4 rounded-2xl bg-stone-900 hover:bg-stone-800 text-amber-300 font-royal font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 group-hover:bg-amber-600 group-hover:text-stone-950 shadow-md cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  Reserve Suite Stay
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleOpenRoomService(`${room.name} (Room 10${room.id})`)}
                  className="py-3 px-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-royal font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                  title="Order food or request butler for this room"
                >
                  <Utensils className="w-4 h-4 text-amber-700" />
                  24/7 Room Service
                </button>
              </div>

            </div>
          </div>
        ))}
      </div>

      {/* ========================================================================= */}
      {/* 4. ROOM SERVICE & BUTLER REQUEST MODAL                                    */}
      {/* ========================================================================= */}
      {isRoomServiceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-stone-950/85 backdrop-blur-md animate-fadeIn overflow-y-auto">
          <div className="bg-stone-900 border border-amber-600/40 rounded-3xl max-w-xl w-full my-auto overflow-hidden shadow-2xl relative text-stone-100 flex flex-col max-h-[92vh]">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-amber-600/20 bg-stone-950/70 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-300">
                  <Utensils className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="font-royal text-lg font-bold text-amber-200">
                    24/7 Royal In-Room Dining & Service
                  </h3>
                  <p className="text-xs text-stone-400">
                    Fast suite delivery • Dial Reception: <span className="text-amber-300 font-mono">{RECEPTION_CONTACTS.phonePrimary}</span> (Ext. 9)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsRoomServiceOpen(false)}
                className="p-1.5 rounded-xl hover:bg-stone-800 text-stone-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {roomServiceConfirmed ? (
              /* Confirmation Voucher */
              <div className="p-6 sm:p-8 space-y-5 overflow-y-auto text-center animate-fadeIn">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <div>
                  <h4 className="font-royal text-2xl font-bold text-white">
                    Room Service Dispatched!
                  </h4>
                  <p className="text-xs text-amber-300 mt-1">
                    Request Reference: <span className="font-mono font-bold text-white">{roomServiceConfirmed.request_ref}</span>
                  </p>
                </div>

                <div className="bg-stone-950 rounded-2xl p-4 text-left text-xs space-y-2.5 border border-amber-600/30">
                  <div className="flex justify-between">
                    <span className="text-stone-400">Delivering To:</span>
                    <span className="font-bold text-amber-200">{roomServiceConfirmed.room_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-400">Guest Name:</span>
                    <span className="font-semibold text-white">{roomServiceConfirmed.guest_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-400">Service Category:</span>
                    <span className="font-semibold text-stone-200">{roomServiceConfirmed.service_type}</span>
                  </div>
                  <div className="border-t border-stone-800 pt-2 flex justify-between">
                    <span className="text-stone-400">Requested Items:</span>
                    <span className="font-semibold text-white text-right max-w-[260px] truncate">{roomServiceConfirmed.items_summary}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-400">Estimated Delivery:</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> 15 - 20 Minutes
                    </span>
                  </div>
                  <div className="border-t border-stone-800 pt-2 flex justify-between items-center text-sm">
                    <span className="font-bold text-stone-300">Total Bill Amount:</span>
                    <span className="font-mono font-bold text-amber-300 text-base">₹{roomServiceConfirmed.total_amount}</span>
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-stone-400">Payment Status:</span>
                    <span className="font-bold text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      {roomServiceConfirmed.payment_status}
                    </span>
                  </div>
                </div>

                {/* Reception Hotline Assistance */}
                <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-300 flex items-center justify-between">
                  <span>Need urgent assistance? Reception Intercom:</span>
                  <span className="font-mono font-bold text-white">Dial 9 ({RECEPTION_CONTACTS.phonePrimary})</span>
                </div>

                <button
                  onClick={() => setIsRoomServiceOpen(false)}
                  className="w-full py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs shadow-md transition-all cursor-pointer font-royal"
                >
                  Close & Track In Suite
                </button>
              </div>
            ) : (
              /* Request Form */
              <form onSubmit={handleConfirmRoomService} className="p-6 space-y-4 overflow-y-auto flex-1">
                
                {/* Room & Guest Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-amber-300 mb-1">
                      Delivering To Suite / Room *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Suite 201 or Room 102"
                      value={serviceForm.room_number}
                      onChange={(e) => setServiceForm({ ...serviceForm, room_number: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 focus:border-amber-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-amber-300 mb-1">
                      Guest Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Vikramaditya Singh"
                      value={serviceForm.guest_name}
                      onChange={(e) => setServiceForm({ ...serviceForm, guest_name: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 focus:border-amber-400 outline-none"
                    />
                  </div>
                </div>

                {/* Category Selector Tabs */}
                <div>
                  <label className="block text-xs font-bold text-amber-300 mb-1.5">
                    Select Service Category
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedServiceCategory('dining')}
                      className={`p-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                        selectedServiceCategory === 'dining'
                          ? 'bg-amber-600 text-stone-950 border-amber-400 shadow-md'
                          : 'bg-stone-800/80 text-stone-300 border-stone-700 hover:border-amber-500'
                      }`}
                    >
                      <Utensils className="w-4 h-4" />
                      In-Room Dining
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedServiceCategory('butler')}
                      className={`p-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                        selectedServiceCategory === 'butler'
                          ? 'bg-amber-600 text-stone-950 border-amber-400 shadow-md'
                          : 'bg-stone-800/80 text-stone-300 border-stone-700 hover:border-amber-500'
                      }`}
                    >
                      <UserCheck className="w-4 h-4" />
                      Royal Butler
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedServiceCategory('housekeeping')}
                      className={`p-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                        selectedServiceCategory === 'housekeeping'
                          ? 'bg-amber-600 text-stone-950 border-amber-400 shadow-md'
                          : 'bg-stone-800/80 text-stone-300 border-stone-700 hover:border-amber-500'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      Housekeeping
                    </button>
                  </div>
                </div>

                {/* Service Menu Items Selection */}
                <div>
                  <label className="block text-xs font-bold text-amber-300 mb-1.5">
                    Select Items & Services (Click to add)
                  </label>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {ROOM_SERVICE_MENU.filter(item => item.category === selectedServiceCategory).map((item) => {
                      const isSelected = selectedServiceItems.some(i => i.id === item.id);
                      return (
                        <div
                          key={item.id}
                          onClick={() => handleToggleServiceItem(item)}
                          className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                            isSelected
                              ? 'bg-amber-500/20 border-amber-400 text-white shadow-sm'
                              : 'bg-stone-950/80 hover:bg-stone-800 border-stone-800 text-stone-300 hover:border-stone-700'
                          }`}
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs">{item.name}</span>
                              {isSelected && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                              )}
                            </div>
                            <p className="text-[10px] text-stone-400 leading-tight mt-0.5">{item.desc}</p>
                          </div>
                          <span className="font-mono font-bold text-amber-300 text-xs flex-shrink-0">
                            {item.price === 0 ? 'Complimentary' : `₹${item.price}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Payment Method & Payment Status Selector */}
                <div className="space-y-2 pt-2 border-t border-stone-800">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-amber-300">
                      Payment Mode & Settlement Status
                    </label>
                    <span className="text-xs font-mono font-bold text-amber-300">
                      Service Total: ₹{serviceTotalAmount}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setServiceForm({ ...serviceForm, payment_method: 'Charge to Room Folio' })}
                      className={`p-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                        serviceForm.payment_method === 'Charge to Room Folio'
                          ? 'bg-amber-600 text-stone-950 border-amber-400 shadow'
                          : 'bg-stone-950 border-stone-800 text-stone-300'
                      }`}
                    >
                      <BedDouble className="w-3.5 h-3.5" />
                      Room Folio
                    </button>

                    <button
                      type="button"
                      onClick={() => setServiceForm({ ...serviceForm, payment_method: 'Instant UPI' })}
                      className={`p-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                        serviceForm.payment_method === 'Instant UPI'
                          ? 'bg-amber-600 text-stone-950 border-amber-400 shadow'
                          : 'bg-stone-950 border-stone-800 text-stone-300'
                      }`}
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      Instant UPI
                    </button>

                    <button
                      type="button"
                      onClick={() => setServiceForm({ ...serviceForm, payment_method: 'Cash to Steward' })}
                      className={`p-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                        serviceForm.payment_method === 'Cash to Steward'
                          ? 'bg-amber-600 text-stone-950 border-amber-400 shadow'
                          : 'bg-stone-950 border-stone-800 text-stone-300'
                      }`}
                    >
                      <Banknote className="w-3.5 h-3.5" />
                      Cash on Delivery
                    </button>
                  </div>

                  {/* Payment Status Live Tag */}
                  <div className="p-2.5 rounded-xl bg-stone-950 border border-stone-800 flex items-center justify-between text-xs">
                    <span className="text-stone-400">Payment Status:</span>
                    <span className="font-bold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {serviceForm.payment_method === 'Instant UPI'
                        ? 'Paid (Instant UPI)'
                        : serviceForm.payment_method === 'Charge to Room Folio'
                        ? 'Charged to Room Folio (Pay at Checkout)'
                        : 'Cash on Delivery (Pending)'}
                    </span>
                  </div>

                  {/* UPI QR Display if Instant UPI selected */}
                  {serviceForm.payment_method === 'Instant UPI' && serviceTotalAmount > 0 && (
                    <div className="p-3 bg-white text-stone-900 rounded-2xl flex items-center justify-between border border-amber-400 animate-fadeIn">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold uppercase text-amber-800 block">
                          Scan to Pay ₹{serviceTotalAmount} for Room Service
                        </span>
                        <p className="text-xs font-mono font-bold">swagatamheritage@upi</p>
                        <p className="text-[10px] text-stone-500">GPay • PhonePe • Paytm</p>
                      </div>
                      <div className="w-16 h-16 p-1 border border-stone-300 rounded-xl bg-white shadow-sm flex items-center justify-center">
                        {serviceUpiQr ? (
                          <img src={serviceUpiQr} alt="UPI QR" className="w-full h-full object-contain" />
                        ) : (
                          <QrCode className="w-10 h-10 text-stone-800" />
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Special Instructions */}
                <div>
                  <label className="block text-xs font-medium text-stone-400 mb-1">
                    Special Instructions / Notes for Butler
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ring doorbell gently, extra lemon slice..."
                    value={serviceForm.special_instructions}
                    onChange={(e) => setServiceForm({ ...serviceForm, special_instructions: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 focus:border-amber-400 outline-none"
                  />
                </div>

                {/* Reception Note */}
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 flex items-center justify-between">
                  <span>Front Desk Intercom: <strong>Dial 9</strong></span>
                  <span className="font-mono">{RECEPTION_CONTACTS.phonePrimary}</span>
                </div>

                <button
                  type="submit"
                  disabled={submittingService}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-royal font-bold text-sm shadow-xl transition-all cursor-pointer"
                >
                  {submittingService ? 'Dispatching Butler...' : `Dispatch Room Service • ₹${serviceTotalAmount}`}
                </button>
              </form>
            )}

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. ROOM STAY BOOKING MODAL (WITH UPI QR, PAYMENT STATUS & RECEPTION INFO) */}
      {/* ========================================================================= */}
      {isModalOpen && selectedRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-stone-950/85 backdrop-blur-md animate-fadeIn overflow-y-auto">
          <div className="bg-stone-900 border border-amber-600/40 rounded-3xl max-w-lg w-full my-auto overflow-hidden shadow-2xl relative text-stone-100 flex flex-col max-h-[92vh]">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-amber-600/20 bg-stone-950/70 flex-shrink-0">
              <div>
                <h3 className="font-royal text-lg font-bold text-amber-200">Book {selectedRoom.name}</h3>
                <p className="text-xs text-stone-400">
                  ₹{selectedRoom.price_per_night} / night • Reception: <span className="text-amber-300 font-mono">{RECEPTION_CONTACTS.phonePrimary}</span>
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-stone-800 text-stone-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingConfirmed ? (
              /* Confirmed Stay Voucher */
              <div className="p-6 sm:p-8 text-center space-y-4 overflow-y-auto animate-fadeIn">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                
                <h4 className="font-royal text-2xl font-bold text-white">Suite Stay Confirmed!</h4>
                
                <p className="text-xs text-stone-300">
                  Booking Reference: <span className="font-mono text-amber-400 font-bold">{bookingConfirmed.booking_ref}</span>
                </p>
                
                <div className="bg-stone-950 rounded-2xl p-4 text-left text-xs space-y-2 border border-amber-600/30">
                  <div className="flex justify-between">
                    <span className="text-stone-400">Reserved Suite:</span>
                    <span className="font-bold text-amber-200">{bookingConfirmed.room_name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-stone-400">Assigned Room Number:</span>
                    <span className="font-bold font-mono text-amber-300 flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/30">
                      <Key className="w-3.5 h-3.5 text-amber-400" />
                      {bookingConfirmed.room_number || 'Room 101'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-stone-400">Reservation Status:</span>
                    <span className="font-bold text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                      Reserved (Check-in Ready)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-400">Guest:</span>
                    <span className="font-semibold text-white">{bookingConfirmed.guest_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-400">Phone:</span>
                    <span className="font-mono text-white">{bookingConfirmed.guest_phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-400">Stay Duration:</span>
                    <span className="font-semibold text-white">{bookingConfirmed.check_in} to {bookingConfirmed.check_out} ({bookingConfirmed.nights} Nights)</span>
                  </div>
                  <div className="flex justify-between border-t border-stone-800 pt-1.5 text-sm font-bold text-amber-300">
                    <span>Total Stay Amount:</span>
                    <span className="font-mono">₹{bookingConfirmed.total_price}</span>
                  </div>

                  {/* Payment Status in Confirmed Voucher */}
                  <div className="flex justify-between items-center pt-1 border-t border-stone-800">
                    <span className="text-stone-400">Payment Status:</span>
                    <span className="font-bold text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      {bookingConfirmed.payment_status}
                    </span>
                  </div>

                  {/* Reception Assistance Note */}
                  <div className="mt-2 pt-2 border-t border-stone-800 text-[11px] text-stone-400 space-y-1">
                    <span className="block font-bold text-amber-300">Royal Reception & Check-in Assistance:</span>
                    <div className="flex justify-between text-stone-300 font-mono">
                      <span>Phone: {RECEPTION_CONTACTS.phonePrimary}</span>
                      <span>Ext: 9</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => window.print()}
                    className="flex-1 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs flex items-center justify-center gap-1.5 border border-stone-700 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-amber-400" />
                    Print Stay Voucher
                  </button>

                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs shadow-md transition-all cursor-pointer font-royal"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              /* Booking Form with Payment Options */
              <form onSubmit={handleConfirmBooking} className="p-6 space-y-4 overflow-y-auto flex-1">
                <div>
                  <label className="block text-xs font-medium text-amber-200 mb-1">Guest Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Maharaja Vikramaditya Singh"
                    value={formData.guest_name}
                    onChange={(e) => setFormData({ ...formData, guest_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 outline-none focus:border-amber-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-amber-200 mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.guest_phone}
                      onChange={(e) => setFormData({ ...formData, guest_phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-amber-200 mb-1">Email</label>
                    <input
                      type="email"
                      placeholder="guest@heritage.com"
                      value={formData.guest_email}
                      onChange={(e) => setFormData({ ...formData, guest_email: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* Select Specific Room Number */}
                <div>
                  <label className="block text-xs font-medium text-amber-200 mb-1 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Key className="w-3.5 h-3.5 text-amber-400" />
                      Select Room Number (Available Rooms)
                    </span>
                    <span className="text-[10px] text-emerald-400 font-bold">
                      ● Live Available
                    </span>
                  </label>
                  <select
                    value={formData.room_number || ''}
                    onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 outline-none focus:border-amber-400 font-mono"
                  >
                    <option value="">Auto-assign best available room</option>
                    {roomUnits
                      .filter(u => u.room_type_id === selectedRoom.id && (u.status === 'Available' || u.room_number === formData.room_number))
                      .map(u => (
                        <option key={u.id} value={u.room_number}>
                          {u.room_number} • {u.floor} ({u.wing}) — {u.status}
                        </option>
                      ))}
                  </select>
                  <p className="text-[10px] text-stone-400 mt-1">
                    Your room keycard will be activated upon reception check-in.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-amber-200 mb-1">Check-In *</label>
                    <input
                      type="date"
                      required
                      value={formData.check_in}
                      onChange={(e) => setFormData({ ...formData, check_in: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-amber-200 mb-1">Check-Out *</label>
                    <input
                      type="date"
                      required
                      value={formData.check_out}
                      onChange={(e) => setFormData({ ...formData, check_out: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* Pricing Breakdown */}
                <div className="bg-stone-950 rounded-2xl p-3.5 border border-stone-800 text-xs space-y-1.5">
                  <div className="flex justify-between text-stone-400">
                    <span>Stay Duration:</span>
                    <span>{nights} {nights === 1 ? 'Night' : 'Nights'}</span>
                  </div>
                  <div className="flex justify-between text-stone-400">
                    <span>Suite Rate:</span>
                    <span>₹{selectedRoom.price_per_night} / night</span>
                  </div>
                  <div className="flex justify-between font-bold text-amber-300 pt-1 border-t border-stone-800 text-sm">
                    <span>Total Amount Payable:</span>
                    <span className="font-mono">₹{totalPrice}</span>
                  </div>
                </div>

                {/* Payment Method & Payment Status Selector */}
                <div className="space-y-2 pt-1 border-t border-stone-800">
                  <label className="text-xs font-bold text-amber-300 block">
                    Choose Payment Option
                  </label>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, payment_method: 'Instant UPI' })}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                        formData.payment_method === 'Instant UPI'
                          ? 'bg-amber-600 text-stone-950 border-amber-400 shadow'
                          : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-amber-500'
                      }`}
                    >
                      <QrCode className="w-4 h-4" />
                      Instant UPI
                    </button>

                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, payment_method: 'Pay at Reception' })}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                        formData.payment_method === 'Pay at Reception'
                          ? 'bg-amber-600 text-stone-950 border-amber-400 shadow'
                          : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-amber-500'
                      }`}
                    >
                      <Banknote className="w-4 h-4" />
                      Pay at Reception
                    </button>

                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, payment_method: 'Credit Card' })}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                        formData.payment_method === 'Credit Card'
                          ? 'bg-amber-600 text-stone-950 border-amber-400 shadow'
                          : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-amber-500'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      Card
                    </button>
                  </div>

                  {/* Payment Status Tag Preview */}
                  <div className="p-2.5 rounded-xl bg-stone-950 border border-stone-800 flex items-center justify-between text-xs">
                    <span className="text-stone-400">Payment Status:</span>
                    <span className="font-bold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {formData.payment_method === 'Pay at Reception'
                        ? 'Payable at Reception Desk on Check-In'
                        : 'Paid & Settled (Instant Confirmation)'}
                    </span>
                  </div>

                  {/* Real UPI QR for Room Stay */}
                  {formData.payment_method === 'Instant UPI' && totalPrice > 0 && (
                    <div className="p-3 bg-white text-stone-900 rounded-2xl flex items-center justify-between border border-amber-400 animate-fadeIn">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold uppercase text-amber-800 block">
                          Scan to Pay ₹{totalPrice} for Suite Stay
                        </span>
                        <p className="text-xs font-mono font-bold">swagatamheritage@upi</p>
                        <p className="text-[10px] text-stone-500">GPay • PhonePe • Paytm</p>
                      </div>
                      <div className="w-16 h-16 p-1 border border-stone-300 rounded-xl bg-white shadow-sm flex items-center justify-center">
                        {bookingUpiQr ? (
                          <img src={bookingUpiQr} alt="UPI QR" className="w-full h-full object-contain" />
                        ) : (
                          <QrCode className="w-10 h-10 text-stone-800" />
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Reception Contact info inside form */}
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 flex items-center justify-between">
                  <span>Front Desk Assistance:</span>
                  <span className="font-mono font-bold text-white">{RECEPTION_CONTACTS.phonePrimary} (Ext. 9)</span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-sm shadow-xl transition-all cursor-pointer font-royal"
                >
                  {submitting ? 'Confirming Stay...' : `Confirm Suite Booking • ₹${totalPrice}`}
                </button>
              </form>
            )}

          </div>
        </div>
      )}

    </section>
  );
}
