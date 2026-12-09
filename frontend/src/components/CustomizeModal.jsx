import React, { useState, useEffect } from 'react';
import { X, ChefHat, Flame, Leaf, Plus, Minus, ShoppingBag, Sparkles, MessageSquare, AlertTriangle, Clock } from 'lucide-react';
import { soundManager } from '../utils/sound';

export default function CustomizeModal({ item, chefs = [], isOpen, onClose, onAddToCart }) {
  const defaultChef = chefs.find(c => c.id === item?.recommended_chef_id) || chefs[0] || null;
  const [selectedChef, setSelectedChef] = useState(defaultChef);
  const [chefManuallyPicked, setChefManuallyPicked] = useState(false);
  const [spiceLevel, setSpiceLevel] = useState(item?.spice_default || 'Medium');
  const [oilLevel, setOilLevel] = useState('Standard (Pure Ghee & Butter)');
  const [isJain, setIsJain] = useState(false);
  const [customNotes, setCustomNotes] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [aiChefData, setAiChefData] = useState(null);
  const [conflictData, setConflictData] = useState({ hasConflicts: false, warnings: [] });

  // Reset form when a new dish opens
  useEffect(() => {
    if (isOpen && item) {
      const fallback = chefs.find(c => c.id === item.recommended_chef_id) || chefs[0] || null;
      setSelectedChef(fallback);
      setChefManuallyPicked(false);
      setSpiceLevel(item.spice_default || 'Medium');
      setOilLevel('Standard (Pure Ghee & Butter)');
      setIsJain(false);
      setCustomNotes('');
      setQuantity(1);
    }
  }, [isOpen, item?.id]);

  // Fetch Chef-Load Contextual Bandit recommendation
  useEffect(() => {
    if (!isOpen || !item?.id) return;
    let cancelled = false;
    fetch(`/api/ai/recommend-chef?menu_item_id=${item.id}&is_jain=${isJain}&spice_level=${encodeURIComponent(spiceLevel)}`)
      .then(r => r.json())
      .then(data => {
        if (cancelled) return;
        setAiChefData(data);
        if (!chefManuallyPicked && data?.recommendedChefId) {
          const matched = chefs.find(c => c.id === data.recommendedChefId);
          if (matched) setSelectedChef(matched);
        }
      })
      .catch(err => console.error('AI chef bandit error:', err));
    return () => { cancelled = true; };
  }, [isOpen, item?.id, isJain, spiceLevel]);

  // Live Jain & Allergen Conflict Guard
  useEffect(() => {
    if (!isOpen || !item?.id) return;
    if (!customNotes.trim()) {
      setConflictData({ hasConflicts: false, warnings: [] });
      return;
    }
    const timer = setTimeout(() => {
      fetch('/api/ai/jain-guard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ custom_notes: customNotes, is_jain: isJain, menu_item_id: item.id })
      })
        .then(r => r.json())
        .then(data => setConflictData(data))
        .catch(() => {});
    }, 180);
    return () => clearTimeout(timer);
  }, [isOpen, item?.id, isJain, customNotes]);

  if (!isOpen || !item) return null;

  const spiceOptions = [
    { label: 'Mild', icon: '🌸', desc: 'Aromatic & gentle herbs' },
    { label: 'Medium', icon: '🌶️', desc: 'Balanced royal spices' },
    { label: 'Spicy', icon: '🌶️🌶️', desc: 'Robust desi heat' },
    { label: 'Extra Desi Spicy', icon: '🔥', desc: 'Fiery chillies & crushed pepper' },
  ];

  const oilOptions = [
    'Standard (Pure Ghee & Butter)',
    'Less Oil / Healthy Prep',
    'Extra Crispy / Charred Tandoori',
  ];

  const handleAdd = () => {
    soundManager.playClick();
    onAddToCart({
      menu_item_id: item.id,
      name: item.name,
      price: item.price,
      quantity,
      image_url: item.image_url,
      is_veg: item.is_veg,
      chef_id: selectedChef?.id,
      chef_name: selectedChef?.name || 'Grand Master Chef',
      spice_level: spiceLevel,
      oil_level: oilLevel,
      is_jain: isJain,
      custom_notes: customNotes
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-stone-900 border border-amber-600/40 rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl relative text-stone-100 max-h-[90vh] flex flex-col">
        
        {/* Header with Food Image Banner */}
        <div className="relative h-44 sm:h-52 w-full overflow-hidden flex-shrink-0">
          <img 
            src={item.image_url} 
            alt={item.name} 
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = item.is_veg
                ? 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80'
                : 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80';
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/60 to-transparent"></div>
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-stone-950/70 hover:bg-stone-900 text-stone-200 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-3 left-6 right-6">
            <div className="flex items-center gap-2 mb-1">
              {item.is_veg ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 border border-emerald-500/50 text-emerald-300 flex items-center gap-1">
                  <Leaf className="w-3 h-3 text-emerald-400" /> Pure Veg
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-950 border border-red-500/50 text-red-300">
                  🍗 Non-Veg
                </span>
              )}
              <span className="text-xs text-amber-300 font-bold">★ {item.rating}</span>
              <span className="text-xs text-stone-300">• {item.prep_time} mins</span>
            </div>
            <h3 className="font-royal text-xl sm:text-2xl font-bold text-white drop-shadow">{item.name}</h3>
            <p className="text-amber-400 font-bold text-base sm:text-lg">₹{item.price}</p>
          </div>
        </div>

        {/* Scrollable Customization Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          
          {/* STEP 2: SELECT CHEF */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <ChefHat className="w-4 h-4 text-amber-400" />
                Step 1: Select Master Chef (AI Load-Balanced)
              </label>
              <span className="text-[11px] text-stone-400">Chosen: {selectedChef?.name?.split(' ')[1] || 'Master'}</span>
            </div>

            {aiChefData?.chefs?.[0]?.reason && (
              <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span>{aiChefData.chefs[0].reason}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {chefs.map((c) => {
                const isSelected = selectedChef?.id === c.id;
                const aiInfo = aiChefData?.chefs?.find(ac => ac.chef_id === c.id);
                const isAiPick = aiInfo?.isAiBest;
                const isRecommended = item.recommended_chef_id === c.id;

                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setChefManuallyPicked(true);
                      setSelectedChef(c);
                    }}
                    className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                      isSelected
                        ? 'bg-amber-950/70 border-amber-400 shadow-md ring-1 ring-amber-400'
                        : 'bg-stone-800/80 border-stone-700 hover:border-amber-500/50'
                    }`}
                  >
                    <img 
                      src={c.avatar} 
                      alt={c.name} 
                      className="w-11 h-11 rounded-full object-cover border border-amber-400 flex-shrink-0" 
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <h5 className="font-royal text-xs font-bold text-amber-200 truncate">{c.name}</h5>
                        {isAiPick ? (
                          <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-bold border border-emerald-500/40 whitespace-nowrap">
                            AI Match
                          </span>
                        ) : isRecommended && (
                          <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-bold border border-amber-500/40 whitespace-nowrap">
                            Specialist
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-stone-400 truncate">{c.specialty}</p>
                      <div className="flex items-center justify-between text-[10px] mt-0.5">
                        <span className="text-amber-400 font-semibold">★ {aiInfo?.rating || c.rating}</span>
                        {aiInfo && (
                          <span className={`font-semibold flex items-center gap-1 ${
                            aiInfo.activeQueueItems >= 4 ? 'text-red-300' : 'text-emerald-300'
                          }`}>
                            <Clock className="w-2.5 h-2.5" />
                            {aiInfo.activeQueueItems} q • ~{aiInfo.predictedEtaMins}m
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 3: CUSTOMISE THE FOOD TASTE */}
          <div className="space-y-4 pt-2 border-t border-stone-800">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5 mb-2.5">
                <Flame className="w-4 h-4 text-red-400" />
                Step 2: Customise Spice Level
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {spiceOptions.map((opt) => {
                  const isSelected = spiceLevel === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setSpiceLevel(opt.label)}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        isSelected
                          ? 'bg-red-950/60 border-red-500 text-amber-200 shadow-md ring-1 ring-red-500'
                          : 'bg-stone-800/80 border-stone-700 text-stone-300 hover:border-stone-600'
                      }`}
                    >
                      <div className="text-xl mb-1">{opt.icon}</div>
                      <div className="text-xs font-bold">{opt.label}</div>
                      <div className="text-[9px] text-stone-400 mt-0.5 truncate">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Preparation & Oil Style */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2 block">
                Cooking Preparation & Ghee/Oil
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {oilOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setOilLevel(opt)}
                    className={`px-3 py-2 rounded-xl border text-xs font-medium text-left transition-all ${
                      oilLevel === opt
                        ? 'bg-amber-950/60 border-amber-400 text-amber-200 font-bold'
                        : 'bg-stone-800/80 border-stone-700 text-stone-300 hover:border-stone-600'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Jain Dietary Checkbox */}
            {item.is_jain_possible === 1 && (
              <div className="bg-stone-950/60 rounded-2xl p-3 border border-emerald-600/30 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Leaf className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h5 className="text-xs font-bold text-emerald-300">Sattvik / Jain Preparation</h5>
                    <p className="text-[10px] text-stone-400">Strictly no onion, no garlic, and root vegetables</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isJain}
                  onChange={(e) => setIsJain(e.target.checked)}
                  className="w-5 h-5 rounded accent-emerald-500 cursor-pointer"
                />
              </div>
            )}

            {/* Chef Special Custom Notes */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5 mb-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                Special Cooking Notes for the Chef
              </label>
              <input
                type="text"
                placeholder="e.g. Extra crisp tandoori edges, less salt, coriander garnish on side..."
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-700 focus:border-amber-400 text-xs text-stone-100 outline-none"
              />

              {conflictData?.hasConflicts && (
                <div className="mt-2 space-y-1.5">
                  {conflictData.warnings.map((w, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-[11px] flex items-start gap-2"
                    >
                      <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <strong className="block text-red-300">{w.title}</strong>
                        <span>{w.message}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Modal Footer (Quantity & Add to Cart) */}
        <div className="p-4 sm:p-5 border-t border-amber-600/20 bg-stone-950 flex items-center justify-between gap-4 flex-shrink-0">
          {/* Quantity Counter */}
          <div className="flex items-center gap-2 bg-stone-800 rounded-2xl p-1 border border-stone-700">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="p-1.5 rounded-xl bg-stone-700 hover:bg-stone-600 text-stone-200 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-bold text-sm text-amber-200">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="p-1.5 rounded-xl bg-stone-700 hover:bg-stone-600 text-stone-200 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add Button */}
          <button
            onClick={handleAdd}
            className="flex-1 py-3 px-5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-sm shadow-xl shadow-amber-500/20 active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-4 h-4 text-stone-950" />
            Add to Basket • ₹{item.price * quantity}
          </button>
        </div>

      </div>
    </div>
  );
}
