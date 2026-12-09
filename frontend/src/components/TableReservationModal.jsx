import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Users, MapPin, CheckCircle2, Sparkles, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/sound';

export default function TableReservationModal({ isOpen, onClose, tables = [], onReservationSuccess }) {
  const [formData, setFormData] = useState({
    guest_name: '',
    guest_phone: '',
    guest_email: '',
    table_number: tables[0]?.table_number || 'Table 01',
    reservation_date: new Date().toISOString().split('T')[0],
    reservation_time: '19:30',
    guests_count: 2,
    special_requests: ''
  });

  const [loading, setLoading] = useState(false);
  const [confirmedData, setConfirmedData] = useState(null);
  const [aiPackInfo, setAiPackInfo] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    fetch(`/api/ai/table-pack?guests=${formData.guests_count || 2}`)
      .then(r => r.json())
      .then(data => {
        setAiPackInfo(data);
        if (data?.recommendedTable?.table_number) {
          setFormData(prev => ({ ...prev, table_number: data.recommendedTable.table_number }));
        }
      })
      .catch(() => {});
  }, [isOpen, formData.guests_count]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();

      if (data.success) {
        soundManager.playSuccessChime();
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
        setConfirmedData({ ...formData, reservation_id: data.reservation_id });
        if (onReservationSuccess) onReservationSuccess(formData.table_number);
      }
    } catch (err) {
      console.error(err);
      alert('Could not complete reservation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const timeSlots = [
    '12:30 PM (Royal Lunch)',
    '01:15 PM (Royal Lunch)',
    '02:00 PM (Royal Lunch)',
    '07:00 PM (Candlelight Dinner)',
    '07:45 PM (Candlelight Dinner)',
    '08:30 PM (Candlelight Dinner)',
    '09:15 PM (Heritage Courtyard)',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-stone-900 border border-amber-600/40 rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl relative text-stone-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-600/20 bg-stone-950/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-300">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-royal text-lg font-bold text-amber-200">Table Reservation</h3>
              <p className="text-xs text-stone-400">Reserve an auspicious royal dining experience</p>
            </div>
          </div>
          <button
            onClick={() => {
              setConfirmedData(null);
              onClose();
            }}
            className="p-1.5 rounded-xl hover:bg-stone-800 text-stone-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {confirmedData ? (
          <div className="p-8 text-center space-y-5 animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            
            <div>
              <span className="text-xs uppercase font-serif tracking-widest text-amber-300">Reservation Confirmed</span>
              <h4 className="font-royal text-2xl font-bold text-white mt-1">Swagatam, {confirmedData.guest_name}!</h4>
              <p className="text-xs text-stone-400 mt-1">
                Your royal table <span className="text-amber-400 font-bold">{confirmedData.table_number}</span> is reserved.
              </p>
            </div>

            <div className="bg-stone-950/80 rounded-2xl p-4 border border-amber-600/30 text-left text-xs space-y-2.5 max-w-sm mx-auto">
              <div className="flex justify-between text-stone-300">
                <span>Date:</span>
                <span className="font-semibold text-white">{confirmedData.reservation_date}</span>
              </div>
              <div className="flex justify-between text-stone-300">
                <span>Time Slot:</span>
                <span className="font-semibold text-white">{confirmedData.reservation_time}</span>
              </div>
              <div className="flex justify-between text-stone-300">
                <span>Guests:</span>
                <span className="font-semibold text-white">{confirmedData.guests_count} Guests</span>
              </div>
              <div className="flex justify-between text-stone-300">
                <span>Contact:</span>
                <span className="font-semibold text-white">{confirmedData.guest_phone}</span>
              </div>
            </div>

            <button
              onClick={() => {
                setConfirmedData(null);
                onClose();
              }}
              className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-sm transition-all"
            >
              Explore Menu & Order Ahead
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-amber-200 mb-1">Guest Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Maharani Ananya"
                  value={formData.guest_name}
                  onChange={(e) => setFormData({ ...formData, guest_name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-700 focus:border-amber-400 text-sm text-stone-100 outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-amber-200 mb-1">Contact Phone *</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={formData.guest_phone}
                  onChange={(e) => setFormData({ ...formData, guest_phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-700 focus:border-amber-400 text-sm text-stone-100 outline-none transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-amber-200 mb-1">Date *</label>
                <input
                  type="date"
                  required
                  value={formData.reservation_date}
                  onChange={(e) => setFormData({ ...formData, reservation_date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 focus:border-amber-400 text-sm text-stone-100 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-amber-200 mb-1">Time Slot *</label>
                <select
                  value={formData.reservation_time}
                  onChange={(e) => setFormData({ ...formData, reservation_time: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 focus:border-amber-400 text-sm text-stone-100 outline-none"
                >
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-amber-200 mb-1">Guests *</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={formData.guests_count}
                  onChange={(e) => setFormData({ ...formData, guests_count: parseInt(e.target.value) || 2 })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 focus:border-amber-400 text-sm text-stone-100 outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-amber-200">Select Table & Section *</label>
                {aiPackInfo?.recommendedTable && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    AI Fit: {aiPackInfo.recommendedTable.table_number} (~{aiPackInfo.predictedTurnMins}m stay)
                  </span>
                )}
              </div>
              <select
                value={formData.table_number}
                onChange={(e) => setFormData({ ...formData, table_number: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-950 border border-stone-700 focus:border-amber-400 text-sm text-stone-100 outline-none"
              >
                {tables.map((t) => (
                  <option key={t.id} value={t.table_number}>
                    {t.table_number} ({t.capacity} Guests) - {t.section} [{t.status}]
                  </option>
                ))}
              </select>
              {aiPackInfo?.recommendedTable?.reason && (
                <p className="text-[10px] text-amber-200/80 mt-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  {aiPackInfo.recommendedTable.reason}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-amber-200 mb-1">Special Occasion / Dietary Notes</label>
              <input
                type="text"
                placeholder="e.g. Wedding Anniversary, Jain food preferred, Quiet corner"
                value={formData.special_requests}
                onChange={(e) => setFormData({ ...formData, special_requests: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-700 focus:border-amber-400 text-sm text-stone-100 outline-none"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-sm shadow-xl shadow-amber-500/20 active:scale-98 transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-stone-950" />
                {loading ? 'Confirming Royal Table...' : 'Confirm Table Reservation'}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
