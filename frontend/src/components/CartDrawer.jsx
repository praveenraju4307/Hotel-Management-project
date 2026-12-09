import React, { useState, useEffect } from 'react';
import { X, Trash2, Plus, Minus, QrCode, Bot, UserCheck, Sparkles, ChefHat, Flame, Leaf, Receipt, BellRing, Wand2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/sound';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onAddToCart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  selectedTable,
  onOpenQRScanner,
  onOrderConfirmed
}) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [servingAgent, setServingAgent] = useState('Smart Delivery Robot 🤖');
  const [carrierManuallySet, setCarrierManuallySet] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || cartItems.length === 0) {
      setAiAnalysis(null);
      return;
    }

    let cancelled = false;
    setAiLoading(true);
    fetch('/api/ai/basket-optimize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cartItems, selectedTable })
    })
      .then(r => r.json())
      .then(data => {
        if (cancelled) return;
        setAiAnalysis(data);
        if (!carrierManuallySet && data?.carrierRecommendation?.recommended) {
          setServingAgent(data.carrierRecommendation.recommended);
        }
      })
      .catch(err => console.error('AI basket optimize error:', err))
      .finally(() => !cancelled && setAiLoading(false));

    return () => {
      cancelled = true;
    };
  }, [isOpen, cartItems, selectedTable]);

  if (!isOpen) return null;

  const handleAddRecommended = (rec) => {
    if (!onAddToCart || !rec?.item) return;
    soundManager.playClick();
    onAddToCart({
      menu_item_id: rec.item.id,
      name: rec.item.name,
      price: rec.item.price,
      quantity: 1,
      image_url: rec.item.image_url,
      is_veg: rec.item.is_veg,
      chef_id: rec.item.chef_id,
      chef_name: rec.item.chef_name || 'Grand Master Chef',
      spice_level: rec.suggestedCustomization?.spice_level || 'Mild',
      oil_level: rec.suggestedCustomization?.oil_level || 'Standard (Pure Ghee & Butter)',
      is_jain: Boolean(rec.suggestedCustomization?.is_jain),
      custom_notes: 'AI Sensory Equilibrium Pair'
    });
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.05); // 5% GST
  const grandTotal = subtotal + tax;

  const handlePlaceOrder = async () => {
    if (!selectedTable) {
      alert('Please scan or select your table number first!');
      onOpenQRScanner();
      return;
    }

    if (cartItems.length === 0) return;

    setSubmitting(true);
    soundManager.playKitchenBell(); // Alert chime for kitchen!

    try {
      const orderPayload = {
        table_number: selectedTable,
        customer_name: customerName || `Guest at ${selectedTable}`,
        customer_phone: customerPhone,
        items: cartItems,
        serving_agent: servingAgent,
        subtotal,
        tax_amount: tax,
        grand_total: grandTotal,
        payment_method: 'Cash'
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      const data = await res.json();

      if (data.success) {
        soundManager.playSuccessChime();
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.5 }
        });

        // Trigger parent callback with new order data
        onOrderConfirmed({
          order_id: data.order_id,
          order_number: data.order_number,
          table_number: selectedTable,
          customer_name: customerName || `Guest at ${selectedTable}`,
          items: cartItems,
          grand_total: grandTotal,
          subtotal,
          tax_amount: tax,
          serving_agent: servingAgent,
          status: 'Received'
        });

        onClearCart();
        onClose();
      } else {
        alert(data.error || 'Failed to place order');
      }
    } catch (err) {
      console.error(err);
      alert('Network error while placing order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-stone-900 border-l border-amber-600/30 w-full max-w-lg h-full flex flex-col shadow-2xl text-stone-100">
        
        {/* Drawer Header */}
        <div className="p-5 border-b border-amber-600/20 bg-stone-950/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-300">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-royal text-lg font-bold text-amber-200">Royal Order Basket</h3>
              <p className="text-xs text-stone-400">
                {selectedTable ? `Assigned to ${selectedTable}` : 'No table scanned yet'}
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

        {/* Table Banner Check */}
        {!selectedTable && (
          <div className="bg-amber-950/60 border-b border-amber-500/30 p-3 px-5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-amber-300">
              <QrCode className="w-4 h-4" />
              <span>Please connect your Table to send order to kitchen</span>
            </div>
            <button
              onClick={onOpenQRScanner}
              className="text-xs font-bold px-3 py-1 bg-amber-500 text-stone-950 rounded-lg shadow"
            >
              Scan Table
            </button>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-20 space-y-3">
              <div className="w-16 h-16 rounded-full bg-stone-800 flex items-center justify-center mx-auto text-stone-500">
                <Receipt className="w-8 h-8" />
              </div>
              <p className="text-stone-400 font-royal text-base">Your Basket is Empty</p>
              <p className="text-xs text-stone-500 max-w-xs mx-auto">
                Explore our authentic menu, customize spices and assign your favorite chef.
              </p>
            </div>
          ) : (
            cartItems.map((item, index) => (
              <div
                key={index}
                className="bg-stone-950/70 border border-stone-800 rounded-2xl p-3.5 space-y-2.5 transition-all hover:border-amber-600/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h4 className="font-royal text-sm font-bold text-amber-100">{item.name}</h4>
                    <span className="text-xs font-semibold text-amber-400">₹{item.price} each</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-sm text-amber-300">₹{item.price * item.quantity}</span>
                  </div>
                </div>

                {/* Customization Badges */}
                <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                  {/* Chef badge */}
                  <span className="px-2 py-0.5 rounded-md bg-stone-800 text-amber-300 border border-stone-700 flex items-center gap-1">
                    <ChefHat className="w-3 h-3 text-amber-400" />
                    {item.chef_name}
                  </span>

                  {/* Spice badge */}
                  <span className="px-2 py-0.5 rounded-md bg-red-950/60 text-red-300 border border-red-800/40 flex items-center gap-1">
                    <Flame className="w-3 h-3 text-red-400" />
                    {item.spice_level}
                  </span>

                  {/* Jain badge */}
                  {item.is_jain && (
                    <span className="px-2 py-0.5 rounded-md bg-emerald-950/60 text-emerald-300 border border-emerald-800/40 flex items-center gap-1">
                      <Leaf className="w-3 h-3 text-emerald-400" />
                      Jain / Sattvik
                    </span>
                  )}

                  {/* Oil badge */}
                  <span className="px-2 py-0.5 rounded-md bg-stone-800/80 text-stone-300">
                    {item.oil_level}
                  </span>
                </div>

                {/* Notes */}
                {item.custom_notes && (
                  <p className="text-[11px] text-amber-200/70 bg-stone-900 px-2 py-1 rounded border border-stone-800 italic">
                    Note: "{item.custom_notes}"
                  </p>
                )}

                {/* Quantity Controls & Remove */}
                <div className="flex items-center justify-between pt-1 border-t border-stone-850">
                  <button
                    onClick={() => onRemoveItem(index)}
                    className="text-stone-500 hover:text-red-400 text-xs flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>

                  <div className="flex items-center gap-2 bg-stone-800 px-2 py-1 rounded-xl border border-stone-700">
                    <button
                      onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                      className="p-1 hover:text-amber-400 text-stone-300"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold px-1.5">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                      className="p-1 hover:text-amber-400 text-stone-300"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

              </div>
            ))
          )}

          {/* AI SENSORY EQUILIBRIUM OPTIMIZER PANEL */}
          {cartItems.length > 0 && (
            <div className="bg-gradient-to-br from-amber-950/50 via-stone-950 to-stone-950 border border-amber-500/35 rounded-2xl p-4 space-y-3 shadow-lg">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300">
                    <Wand2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-royal text-xs font-bold text-amber-200">
                      AI Royal Palate Balance (5D Sensory)
                    </h4>
                    <p className="text-[10px] text-stone-400">
                      {aiLoading ? 'Computing 5D spice-cooling equilibrium...' : (aiAnalysis?.diagnosis || 'Sensory analyzer active')}
                    </p>
                  </div>
                </div>
                {aiAnalysis && !aiAnalysis.empty && (
                  <div className="text-right flex-shrink-0">
                    <span className="text-sm font-royal font-bold text-emerald-400">{aiAnalysis.harmonyScore}%</span>
                    <span className="block text-[9px] text-stone-400">Harmony</span>
                  </div>
                )}
              </div>

              {aiAnalysis?.basketProfile && (
                <div className="grid grid-cols-5 gap-1.5 pt-1">
                  {[
                    { key: 'heat', label: 'Spice', color: 'bg-red-500' },
                    { key: 'richness', label: 'Ghee/Oil', color: 'bg-amber-500' },
                    { key: 'cooling', label: 'Cooling', color: 'bg-cyan-400' },
                    { key: 'texture', label: 'Crisp', color: 'bg-orange-400' },
                    { key: 'satiety', label: 'Filling', color: 'bg-emerald-500' }
                  ].map((dim) => {
                    const pct = aiAnalysis.basketProfile[dim.key] || 0;
                    return (
                      <div key={dim.key} className="bg-stone-900/90 rounded-lg p-1.5 border border-stone-800">
                        <div className="flex items-center justify-between text-[9px] text-stone-400 mb-1">
                          <span>{dim.label}</span>
                          <span className="font-bold text-stone-200">{pct}%</span>
                        </div>
                        <div className="h-1 bg-stone-800 rounded-full overflow-hidden">
                          <div className={`h-full ${dim.color} transition-all duration-500`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Recommended Balancing Pair */}
              {aiAnalysis?.recommendations?.length > 0 && (
                <div className="space-y-2 pt-1 border-t border-amber-500/20">
                  <div className="flex items-center justify-between text-[10px] text-amber-300 font-bold uppercase tracking-wider">
                    <span>AI Suggested Balancing Pair</span>
                    {aiAnalysis.dietaryLocks?.strictJain && (
                      <span className="text-emerald-300 bg-emerald-950/70 px-1.5 py-0.5 rounded border border-emerald-700/50 normal-case">
                        🌱 Jain Locked
                      </span>
                    )}
                  </div>

                  {aiAnalysis.recommendations.slice(0, 1).map((rec) => (
                    <div key={rec.item.id} className="bg-stone-900/90 border border-stone-800 rounded-xl p-2.5 flex items-center gap-2.5">
                      <img
                        src={rec.item.image_url}
                        alt={rec.item.name}
                        className="w-11 h-11 rounded-lg object-cover border border-stone-700 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <h5 className="text-xs font-bold text-amber-100 truncate">{rec.item.name}</h5>
                          <span className="text-xs font-bold text-amber-400 flex-shrink-0">₹{rec.item.price}</span>
                        </div>
                        <p className="text-[10px] text-stone-400 line-clamp-1">{rec.reason}</p>
                        <div className="flex items-center justify-between mt-1.5">
                          <span className="text-[9px] text-emerald-400 font-semibold">
                            +{rec.harmonyGain}% Harmony ({rec.suggestedCustomization?.spice_level})
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAddRecommended(rec)}
                            className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-[10px] shadow transition-all flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Add Balanced Pair
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Guest Details & Service Mode (Robot vs Waitstaff) */}
        {cartItems.length > 0 && (
          <div className="p-5 border-t border-amber-600/20 bg-stone-950/90 space-y-4">
            
            {/* Serving Agent Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Food Delivery Mode (Robot or Waitstaff)
                </label>
                {aiAnalysis?.carrierRecommendation && (
                  <span className="text-[10px] bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-semibold">
                    AI Pick ({aiAnalysis.carrierRecommendation.confidence}%)
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCarrierManuallySet(true);
                    setServingAgent('Smart Delivery Robot 🤖');
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                    servingAgent.includes('Robot')
                      ? 'bg-amber-600 text-stone-950 border-amber-400 shadow-md'
                      : 'bg-stone-800 border-stone-700 text-stone-300 hover:border-stone-600'
                  }`}
                >
                  <Bot className="w-4 h-4" />
                  Smart Robot 🤖
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCarrierManuallySet(true);
                    setServingAgent('Royal Waitstaff 🤵');
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                    servingAgent.includes('Waitstaff')
                      ? 'bg-amber-600 text-stone-950 border-amber-400 shadow-md'
                      : 'bg-stone-800 border-stone-700 text-stone-300 hover:border-stone-600'
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  Royal Waitstaff 🤵
                </button>
              </div>
              {aiAnalysis?.carrierRecommendation?.reason && (
                <p className="text-[10px] text-stone-400 mt-1.5">
                  🤖 {aiAnalysis.carrierRecommendation.reason}
                </p>
              )}
            </div>

            {/* Bill Summary */}
            <div className="bg-stone-900 rounded-2xl p-3.5 border border-stone-800 space-y-1.5 text-xs">
              <div className="flex justify-between text-stone-400">
                <span>Subtotal ({cartItems.reduce((acc, i) => acc + i.quantity, 0)} items):</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-stone-400">
                <span>GST (5% SGST + CGST):</span>
                <span>₹{tax}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-amber-300 pt-1 border-t border-stone-800">
                <span>Grand Total:</span>
                <span className="text-base text-amber-400 font-royal">₹{grandTotal}</span>
              </div>
            </div>

            {/* Submit / Confirm Button */}
            <button
              onClick={handlePlaceOrder}
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-sm shadow-xl shadow-amber-500/25 active:scale-98 transition-all flex items-center justify-center gap-2 animate-pulse-ring"
            >
              <BellRing className="w-4 h-4 text-stone-950" />
              {submitting ? 'Alerting Kitchen...' : 'Confirm Order & Send Alert to Kitchen'}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
