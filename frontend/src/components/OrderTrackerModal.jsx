import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Clock, ChefHat, Sparkles, Bot, UserCheck, Utensils, Receipt, Star, ArrowRight } from 'lucide-react';

export default function OrderTrackerModal({
  order,
  isOpen,
  onClose,
  onOpenBill,
  onOpenRating
}) {
  const [liveEta, setLiveEta] = useState(order?.eta || null);

  useEffect(() => {
    if (order?.eta) {
      setLiveEta(order.eta);
      return;
    }
    if (!isOpen || (!order?.order_number && !order?.order_id && !order?.id)) return;
    fetch(`/api/ai/order-eta/${order.order_number || order.order_id || order.id}`)
      .then(r => r.json())
      .then(data => {
        if (data && !data.error) setLiveEta(data);
      })
      .catch(() => {});
  }, [isOpen, order?.order_number, order?.order_id, order?.id, order?.status, order?.eta]);

  if (!isOpen || !order) return null;

  const stages = [
    { key: 'Received', label: 'Order Alerted', icon: Clock, desc: 'Kitchen notified & acknowledged' },
    { key: 'Cooking', label: 'Chef Cooking', icon: ChefHat, desc: 'Master chef handcrafting your meal' },
    { key: 'Ready', label: 'Plated & Ready', icon: Sparkles, desc: 'Quality checked and garnished' },
    { key: 'Serving', label: 'En Route to Table', icon: order.serving_agent?.includes('Robot') ? Bot : UserCheck, desc: `${order.serving_agent} navigating to ${order.table_number}` },
    { key: 'Delivered', label: 'Served & Enjoy', icon: Utensils, desc: 'Hot gourmet meal arrived at your table' },
  ];

  const getStageIndex = (status) => {
    switch (status) {
      case 'Received': return 0;
      case 'Cooking': return 1;
      case 'Ready': return 2;
      case 'Serving': return 3;
      case 'Delivered':
      case 'Completed': return 4;
      default: return 0;
    }
  };

  const currentIndex = getStageIndex(order.status);
  const isRobot = order.serving_agent?.includes('Robot');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-stone-900 border border-amber-600/40 rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl relative text-stone-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-600/20 bg-stone-950/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-royal text-lg font-bold text-amber-200">Live Order Status</h3>
                <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono font-bold border border-amber-500/30">
                  {order.order_number}
                </span>
              </div>
              <p className="text-xs text-stone-400">
                {order.table_number} • Assigned: <span className="text-amber-300 font-semibold">{order.serving_agent}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-stone-800 text-stone-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Stepper & Animated Transit Visual */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {/* Active Serving Animation Banner */}
          <div className="bg-gradient-to-r from-stone-950 via-stone-900 to-stone-950 rounded-2xl p-4 border border-amber-500/30 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(#d97706_0.5px,transparent_0.5px)] [background-size:16px_16px] opacity-10"></div>
            
            <div className="relative flex items-center justify-between px-4 py-2">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-stone-800 border border-amber-500/50 flex items-center justify-center text-amber-400 shadow">
                  <ChefHat className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-stone-400 mt-1">Royal Kitchen</span>
              </div>

              {/* Transit line with moving robot/waiter icon */}
              <div className="flex-1 mx-4 relative h-2 bg-stone-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-700"
                  style={{ width: `${(currentIndex / 4) * 100}%` }}
                ></div>
                {order.status === 'Serving' && (
                  <div className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 animate-bounce">
                    <span className="text-lg">{isRobot ? '🤖' : '🤵'}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-stone-800 border border-amber-500/50 flex items-center justify-center text-amber-400 shadow">
                  <Utensils className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-stone-400 mt-1">{order.table_number}</span>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-amber-200">
              <span>
                Current Status: <span className="font-bold text-amber-400 uppercase tracking-wide">{order.status}</span>
              </span>
              {liveEta && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold">
                  <Clock className="w-3 h-3" />
                  AI ETA: {liveEta.label}
                </span>
              )}
            </div>
          </div>

          {/* Stepper Progress List */}
          <div className="space-y-3">
            {stages.map((stage, idx) => {
              const Icon = stage.icon;
              const isPast = idx < currentIndex;
              const isCurrent = idx === currentIndex;

              return (
                <div
                  key={stage.key}
                  className={`flex items-start gap-3.5 p-3 rounded-2xl border transition-all ${
                    isCurrent
                      ? 'bg-amber-950/60 border-amber-400 text-white shadow-lg ring-1 ring-amber-400/50'
                      : isPast
                      ? 'bg-stone-950/50 border-stone-800 text-stone-300'
                      : 'bg-stone-950/20 border-stone-850 text-stone-500 opacity-60'
                  }`}
                >
                  <div className={`p-2 rounded-xl mt-0.5 ${
                    isCurrent
                      ? 'bg-amber-500 text-stone-950 animate-pulse'
                      : isPast
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40'
                      : 'bg-stone-800 text-stone-500'
                  }`}>
                    {isPast ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-royal text-xs font-bold">{stage.label}</h4>
                      {isCurrent && (
                        <span className="text-[10px] text-amber-400 font-bold animate-pulse">In Progress</span>
                      )}
                      {isPast && (
                        <span className="text-[10px] text-emerald-400 font-bold">Done</span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-400 mt-0.5">{stage.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Ordered Dishes Summary */}
          {order.items && order.items.length > 0 && (
            <div className="bg-stone-950 rounded-2xl p-4 border border-stone-800 space-y-2 text-xs">
              <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                Dishes in this Order ({order.items.length})
              </span>
              <div className="space-y-1.5 divide-y divide-stone-850 pt-1">
                {order.items.map((it, i) => (
                  <div key={i} className="pt-1.5 flex items-center justify-between text-stone-300">
                    <div>
                      <span className="font-semibold text-white">{it.quantity}x {it.name || it.item_name}</span>
                      <span className="text-[10px] text-stone-400 block">Chef: {it.chef_name} • {it.spice_level}</span>
                    </div>
                    <span className="font-bold text-amber-400">₹{(it.price || 0) * (it.quantity || 1)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Action Buttons: Bill Generation & Rating */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => {
                onClose();
                onOpenBill(order);
              }}
              className="py-3 px-4 rounded-2xl bg-stone-800 hover:bg-stone-700 border border-amber-600/40 text-amber-200 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <Receipt className="w-4 h-4 text-amber-400" />
              Generate & Pay Bill
            </button>

            <button
              onClick={() => {
                onClose();
                onOpenRating(order);
              }}
              className="py-3 px-4 rounded-2xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <Star className="w-4 h-4 fill-stone-950 text-stone-950" />
              Rate Food & Chef
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
