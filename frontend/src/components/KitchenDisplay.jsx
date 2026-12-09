import React, { useState, useEffect } from 'react';
import { 
  ChefHat, Flame, Leaf, Bot, UserCheck, Clock, CheckCircle2, 
  Volume2, VolumeX, AlertCircle, Sparkles, RefreshCw, Receipt, 
  ChevronDown, ChevronUp, CreditCard, Banknote, QrCode
} from 'lucide-react';
import { soundManager } from '../utils/sound';
import BillModal from './BillModal';

export default function KitchenDisplay({ onOrderUpdated, onOpenBill }) {
  const [orders, setOrders] = useState([]);
  const [aiSchedule, setAiSchedule] = useState(null);
  const [schedulingMode, setSchedulingMode] = useState('ai'); // 'ai' | 'fifo'
  const [loading, setLoading] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastKnownCount, setLastKnownCount] = useState(0);
  const [selectedBillOrder, setSelectedBillOrder] = useState(null);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const fetchOrders = async () => {
    try {
      const [ordersRes, aiRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/ai/kds-schedule')
      ]);
      const [data, aiData] = await Promise.all([ordersRes.json(), aiRes.json()]);

      if (Array.isArray(data)) {
        const activeOrders = data.filter(o => o.status !== 'Delivered' && o.status !== 'Completed');
        if (activeOrders.length > lastKnownCount && lastKnownCount > 0 && soundEnabled) {
          soundManager.playKitchenBell();
        }
        setLastKnownCount(activeOrders.length);
        setOrders(data);
      }
      if (aiData && Array.isArray(aiData.orders)) {
        setAiSchedule(aiData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 3000);
    return () => clearInterval(interval);
  }, [soundEnabled, lastKnownCount]);

  const handleUpdateStatus = async (orderId, newStatus, servingAgent = null) => {
    soundManager.playClick();
    try {
      const payload = { status: newStatus };
      if (servingAgent) payload.serving_agent = servingAgent;

      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        soundManager.playSuccessChime();
        fetchOrders();
        if (onOrderUpdated) onOrderUpdated(data.order);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleViewBill = (order) => {
    soundManager.playClick();
    if (onOpenBill) {
      onOpenBill(order);
    } else {
      setSelectedBillOrder(order);
    }
  };

  const fifoActiveOrders = orders.filter(o => o.status !== 'Delivered' && o.status !== 'Completed');
  const activeOrders = schedulingMode === 'ai' && aiSchedule?.orders
    ? aiSchedule.orders
    : fifoActiveOrders;
  const pastOrders = orders.filter(o => o.status === 'Delivered' || o.status === 'Completed');

  return (
    <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* KDS Header */}
      <div className="bg-stone-900 border border-amber-600/30 rounded-3xl p-6 mb-8 text-stone-100 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-300">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-royal text-xl sm:text-2xl font-bold text-amber-200">
                Kitchen Display System (KDS)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-950 text-red-300 border border-red-800">
                Live Kitchen Radar
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5">
              Live orders from dining tables & room suites with chef assignments and taste customisations
            </p>
          </div>
        </div>

        {/* AI Batching Toggle, Audio Toggle & Refresh */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="bg-stone-800 p-1 rounded-xl border border-stone-700 flex items-center gap-1">
            <button
              onClick={() => {
                setSchedulingMode('ai');
                soundManager.playClick();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                schedulingMode === 'ai'
                  ? 'bg-amber-500 text-stone-950 shadow'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              AI Smart Batching
            </button>
            <button
              onClick={() => {
                setSchedulingMode('fifo');
                soundManager.playClick();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                schedulingMode === 'fifo'
                  ? 'bg-amber-500 text-stone-950 shadow'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              Arrival (FIFO)
            </button>
          </div>

          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              soundManager.playClick();
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
              soundEnabled
                ? 'bg-amber-600/20 border-amber-500/40 text-amber-300'
                : 'bg-stone-800 border-stone-700 text-stone-400'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4" />}
            {soundEnabled ? 'Kitchen Bell: ON' : 'Kitchen Bell: OFF'}
          </button>

          <button
            onClick={fetchOrders}
            className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300"
            title="Refresh Orders"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* AI Batching Summary Strip */}
      {schedulingMode === 'ai' && aiSchedule && activeOrders.length > 0 && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-amber-950 font-semibold">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>
              <strong>AI Thermal-Decay & Jain Isolation Scheduler Active:</strong> Synchronizing crisp dish fire-delays so every table receives hot food together.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
              🌱 Jain Batches: {aiSchedule.jainIsolatedCount || 0}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-red-100 text-red-800 font-bold border border-red-200">
              🔥 Crisp-Sync Orders: {aiSchedule.highThermalRiskCount || 0}
            </span>
          </div>
        </div>
      )}

      {/* Orders Grid */}
      {loading ? (
        <div className="text-center py-20 text-stone-500">Loading live kitchen stream...</div>
      ) : activeOrders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-3">
          <div className="w-16 h-16 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto text-amber-600">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="font-royal text-lg font-bold text-stone-800">All Kitchen Orders Cleared!</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            The royal chefs are ready for new orders. When a customer scans a table QR and adds items to the basket, alerts will sound here instantly.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeOrders.map((ord) => {
            const isReceived = ord.status === 'Received';
            const isCooking = ord.status === 'Cooking';
            const isReady = ord.status === 'Ready';
            const isServing = ord.status === 'Serving';

            return (
              <div
                key={ord.id}
                className={`bg-white rounded-3xl border transition-all shadow-md overflow-hidden flex flex-col ${
                  isReceived
                    ? 'border-red-500 ring-2 ring-red-500/30 shadow-red-500/10'
                    : isCooking
                    ? 'border-amber-500 ring-1 ring-amber-500/20'
                    : 'border-emerald-500/60'
                }`}
              >
                {/* Card Top Header */}
                <div className={`p-4 flex items-center justify-between ${
                  isReceived ? 'bg-red-50 border-b border-red-200' : isCooking ? 'bg-amber-50 border-b border-amber-200' : 'bg-emerald-50 border-b border-emerald-200'
                }`}>
                  <div className="flex items-center gap-2 flex-wrap">
                    {schedulingMode === 'ai' && ord.aiSchedule?.fireSequence && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-900 text-amber-300 border border-amber-500/40">
                        Fire #{ord.aiSchedule.fireSequence}
                      </span>
                    )}
                    <span className="font-royal font-bold text-base text-stone-900">
                      {ord.table_number}
                    </span>
                    <span className="text-[11px] font-mono font-bold bg-white px-2 py-0.5 rounded border border-stone-200 text-stone-700">
                      {ord.order_number}
                    </span>
                  </div>

                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase ${
                    isReceived
                      ? 'bg-red-600 text-white animate-pulse'
                      : isCooking
                      ? 'bg-amber-600 text-white'
                      : isReady
                      ? 'bg-purple-600 text-white'
                      : 'bg-emerald-600 text-white'
                  }`}>
                    {ord.status}
                  </span>
                </div>

                {/* Card Body - Dishes & Customizations */}
                <div className="p-4 flex-1 space-y-3">
                  {schedulingMode === 'ai' && ord.aiSchedule && (
                    <div className="space-y-1">
                      {ord.aiSchedule.batchAlerts?.map((alertMsg, aIdx) => (
                        <div
                          key={aIdx}
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1.5 ${
                            alertMsg.includes('Jain')
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-amber-50 text-amber-900 border-amber-200'
                          }`}
                        >
                          <Sparkles className="w-3 h-3 flex-shrink-0" />
                          <span>{alertMsg}</span>
                        </div>
                      ))}
                      {ord.aiSchedule.eta && (
                        <div className="text-[10px] text-stone-500 flex items-center justify-between px-1">
                          <span>Conformal ETA: <strong className="text-stone-800">{ord.aiSchedule.eta.minMins}–{ord.aiSchedule.eta.maxMins} mins</strong></span>
                          <span>Age: {ord.aiSchedule.waitMins}m</span>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs text-stone-500 pb-2 border-b border-stone-100">
                    <span>Guest: <strong className="text-stone-800">{ord.customer_name}</strong></span>
                    <span className="flex items-center gap-1 font-semibold text-stone-700">
                      {ord.serving_agent}
                    </span>
                  </div>

                  {/* Payment Status & Bill Summary in Active Card */}
                  <div className="flex items-center justify-between text-xs py-1.5 px-2.5 bg-stone-50 rounded-xl border border-stone-200/70">
                    <span className="text-stone-600 font-medium">
                      Bill: <strong className="font-mono text-stone-900 font-bold">₹{ord.grand_total}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border inline-flex items-center gap-1 ${
                        ord.payment_status === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-amber-100 text-amber-800 border-amber-300'
                      }`}>
                        {ord.payment_status === 'Paid' ? (
                          <>
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                            Paid ({ord.payment_method || 'UPI'})
                          </>
                        ) : (
                          <>
                            <Clock className="w-2.5 h-2.5 text-amber-600" />
                            Payment Pending
                          </>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleViewBill(ord)}
                        className="text-[11px] font-bold text-amber-800 hover:text-amber-950 underline flex items-center gap-0.5 cursor-pointer"
                        title="View bill invoice"
                      >
                        <Receipt className="w-3 h-3" /> Bill
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {ord.items && ord.items.map((item, idx) => (
                      <div key={idx} className="bg-stone-50 rounded-xl p-2.5 border border-stone-200/80 space-y-1">
                        <div className="flex items-start justify-between">
                          <span className="font-bold text-stone-900 text-sm">
                            {item.quantity}x {item.item_name}
                          </span>
                          <span className="text-xs font-semibold text-stone-600">₹{item.price * item.quantity}</span>
                        </div>

                        {/* Chef assigned */}
                        <div className="flex items-center justify-between text-[11px] text-amber-800 font-semibold">
                          <span className="flex items-center gap-1">
                            <ChefHat className="w-3 h-3 text-amber-700" />
                            Prepared by: {item.chef_name}
                          </span>
                          {schedulingMode === 'ai' && item.fireTag && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200">
                              {item.fireTag}{item.startOffsetMins > 0 ? ` (+${item.startOffsetMins}m hold)` : ''}
                            </span>
                          )}
                        </div>

                        {/* Taste customizations */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px]">
                          <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold border border-red-200 flex items-center gap-0.5">
                            <Flame className="w-2.5 h-2.5" />
                            {item.spice_level}
                          </span>
                          
                          {item.is_jain === 1 && (
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold border border-emerald-200 flex items-center gap-0.5">
                              <Leaf className="w-2.5 h-2.5" />
                              Jain / Sattvik
                            </span>
                          )}

                          <span className="px-1.5 py-0.5 rounded bg-stone-200 text-stone-700 font-medium">
                            {item.oil_level}
                          </span>
                        </div>

                        {item.custom_notes && (
                          <div className="text-[10px] text-amber-900 bg-amber-100/60 p-1.5 rounded border border-amber-200/60 italic mt-1">
                            Chef instruction: "{item.custom_notes}"
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card Workflow Action Buttons */}
                <div className="p-4 bg-stone-50 border-t border-stone-100 flex flex-col gap-2">
                  {isReceived && (
                    <button
                      onClick={() => handleUpdateStatus(ord.id, 'Cooking')}
                      className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                    >
                      <ChefHat className="w-4 h-4" />
                      Accept Order & Start Cooking
                    </button>
                  )}

                  {isCooking && (
                    <button
                      onClick={() => handleUpdateStatus(ord.id, 'Ready')}
                      className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-4 h-4" />
                      Mark Plated & Ready to Serve
                    </button>
                  )}

                  {isReady && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleUpdateStatus(ord.id, 'Serving', 'Smart Delivery Robot 🤖')}
                        className="py-2.5 px-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-300 font-bold text-xs transition-all flex items-center justify-center gap-1.5"
                      >
                        <Bot className="w-4 h-4 text-amber-400" />
                        Dispatch Robot 🤖
                      </button>

                      <button
                        onClick={() => handleUpdateStatus(ord.id, 'Serving', 'Royal Waitstaff 🤵')}
                        className="py-2.5 px-2 rounded-xl bg-amber-700 hover:bg-amber-600 text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5"
                      >
                        <UserCheck className="w-4 h-4" />
                        Dispatch Waiter 🤵
                      </button>
                    </div>
                  )}

                  {isServing && (
                    <button
                      onClick={() => handleUpdateStatus(ord.id, 'Delivered')}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Confirm Delivered at {ord.table_number}
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Completed History Accordion */}
      {pastOrders.length > 0 && (
        <div className="mt-12 bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
            <div>
              <h3 className="font-royal text-base font-bold text-stone-800 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Completed Orders Today ({pastOrders.length})
              </h3>
              <p className="text-xs text-stone-400">
                View itemized bills, tax invoices and payment settlement status
              </p>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto text-xs">
              <span className="font-semibold px-2.5 py-1 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                Total Revenue: <strong className="font-mono text-stone-900">₹{pastOrders.reduce((sum, o) => sum + (o.grand_total || 0), 0)}</strong>
              </span>
            </div>
          </div>

          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {pastOrders.map(o => {
              const isPaid = o.payment_status === 'Paid';
              const isExpanded = expandedOrderId === o.id;

              return (
                <div
                  key={o.id}
                  className="bg-stone-50 hover:bg-stone-100/90 rounded-2xl border border-stone-200/90 transition-all p-3 space-y-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    
                    {/* Left: Order number & table details */}
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-white border border-stone-200 shadow-2xs flex-shrink-0">
                        <Receipt className="w-4 h-4 text-amber-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-stone-900 text-xs sm:text-sm">
                            {o.order_number}
                          </span>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200">
                            {o.table_number}
                          </span>
                        </div>
                        <div className="text-[11px] text-stone-500 flex items-center gap-2 mt-0.5">
                          <span>{o.items?.length || 0} items</span>
                          <span>•</span>
                          <span className="font-mono font-bold text-stone-800">₹{o.grand_total}</span>
                          <span>•</span>
                          <span className="text-stone-400 truncate max-w-[120px]">{o.customer_name}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Payment Status Badge, Delivered tag, and View Bill Button */}
                    <div className="flex items-center flex-wrap sm:flex-nowrap gap-2 self-end sm:self-auto">
                      
                      {/* Payment Status Badge */}
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border shadow-xs transition-all ${
                          isPaid
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-amber-100 text-amber-800 border-amber-300 animate-pulse'
                        }`}
                        title={isPaid ? `Payment settled via ${o.payment_method || 'UPI'}` : 'Payment settlement pending'}
                      >
                        {isPaid ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Paid ({o.payment_method || 'UPI'})</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <span>Payment Pending</span>
                          </>
                        )}
                      </span>

                      {/* Delivery Status Tag */}
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Delivered
                      </span>

                      {/* View Bill Action Button */}
                      <button
                        onClick={() => handleViewBill(o)}
                        className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-300 hover:text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
                        title="Open official itemized bill & payment modal"
                      >
                        <Receipt className="w-3.5 h-3.5 text-amber-400" />
                        View Bill
                      </button>

                      {/* Expand / Collapse items toggle */}
                      <button
                        onClick={() => setExpandedOrderId(isExpanded ? null : o.id)}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors"
                        title={isExpanded ? 'Hide items' : 'View order items breakdown'}
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>

                    </div>

                  </div>

                  {/* Expandable Itemized Bill Breakdown */}
                  {isExpanded && (
                    <div className="pt-2 mt-1 border-t border-stone-200/80 text-xs space-y-2 animate-fadeIn">
                      <div className="bg-white rounded-xl p-3 border border-stone-200 space-y-2">
                        <div className="font-semibold text-stone-700 text-[11px] uppercase tracking-wider flex items-center justify-between">
                          <span>Itemized Delicacies</span>
                          <span className="text-stone-400 font-mono">Invoice: INV-{o.order_number}</span>
                        </div>
                        <div className="divide-y divide-stone-100">
                          {o.items && o.items.map((item, idx) => (
                            <div key={idx} className="py-1.5 flex items-center justify-between text-xs">
                              <span className="text-stone-800 font-medium">
                                {item.quantity}x {item.item_name}
                                {item.chef_name && <span className="text-stone-400 text-[10px] ml-1.5">({item.chef_name})</span>}
                              </span>
                              <span className="font-mono text-stone-700 font-semibold">₹{item.price * item.quantity}</span>
                            </div>
                          ))}
                        </div>
                        <div className="pt-2 border-t border-dashed border-stone-200 flex items-center justify-between font-bold text-stone-900 text-xs">
                          <span>Grand Total (incl. GST):</span>
                          <span className="font-mono text-amber-900 text-sm">₹{o.grand_total}</span>
                        </div>
                        <div className="pt-1 flex items-center justify-between text-[11px]">
                          <span className="text-stone-500">
                            Payment Mode: <strong className="text-stone-800">{o.payment_method || 'Cash / UPI'}</strong>
                          </span>
                          <button
                            onClick={() => handleViewBill(o)}
                            className="font-bold text-amber-800 hover:text-amber-950 underline flex items-center gap-1 cursor-pointer"
                          >
                            Open Official Printable Invoice ➔
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Standalone Fallback Bill Modal */}
      {selectedBillOrder && (
        <BillModal
          order={selectedBillOrder}
          isOpen={!!selectedBillOrder}
          onClose={() => setSelectedBillOrder(null)}
          onBillPaid={() => fetchOrders()}
        />
      )}

    </div>
  );
}
