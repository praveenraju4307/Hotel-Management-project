import React, { useState, useEffect } from 'react';
import { Search, Flame, Leaf, ChefHat, Sparkles, Plus, Clock, Star, X, Tag, Eye, LayoutGrid, Image as ImageIcon } from 'lucide-react';

export default function MenuSection({ menu = [], chefs = [], onSelectItemForCustomization }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'gallery'
  const [previewDish, setPreviewDish] = useState(null); // Full-screen image preview modal
  const [aiSearchState, setAiSearchState] = useState(null); // { detectedIntents, results }

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setAiSearchState(null);
      return;
    }

    const timer = setTimeout(() => {
      fetch(`/api/ai/menu-search?q=${encodeURIComponent(q)}&vegOnly=${vegOnly}`)
        .then(r => r.json())
        .then(data => {
          if (data && Array.isArray(data.results)) {
            setAiSearchState(data);
          }
        })
        .catch(() => {});
    }, 150);

    return () => clearTimeout(timer);
  }, [searchQuery, vegOnly]);

  // Fallback image helper
  const handleImageError = (e, isVeg) => {
    e.target.onerror = null;
    e.target.src = isVeg
      ? 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80'
      : 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80';
  };

  // Dynamic categories from database dishes
  const dynamicCategories = ['All', ...Array.from(new Set(menu.map(dish => dish.category).filter(Boolean)))];

  // Quick search keywords (including Smart AI Intent & Hinglish examples)
  const popularKeywords = [
    { label: '✨ Light Jain ≤ ₹400', query: 'light jain food under 400' },
    { label: '🔥 Teekha Seafood', query: 'teekha seafood' },
    { label: '🍨 Meetha Dessert', query: 'meetha' },
    { label: '🦞 Western Seafood', query: 'lobster' },
    { label: '🥞 Dosa (डोसा)', query: 'dosa' },
    { label: '🍱 South Indian Meals', query: 'meals' },
    { label: '🐟 Atlantic Salmon', query: 'salmon' },
    { label: '🦐 Tiger Prawn Scampi', query: 'scampi' },
    { label: '☕ Filter Coffee', query: 'filter coffee' },
    { label: '🍲 Biryani', query: 'biryani' }
  ];

  const baseFilteredMenu = menu.filter((dish) => {
    const matchesCategory = selectedCategory === 'All' || dish.category === selectedCategory;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = !query || 
      dish.name.toLowerCase().includes(query) ||
      dish.description.toLowerCase().includes(query) ||
      dish.category.toLowerCase().includes(query) ||
      (dish.chef_name && dish.chef_name.toLowerCase().includes(query));

    const matchesVeg = !vegOnly || dish.is_veg === 1;
    return matchesCategory && matchesSearch && matchesVeg;
  });

  const filteredMenu = searchQuery.trim() && aiSearchState && aiSearchState.query?.trim() === searchQuery.trim()
    ? aiSearchState.results.filter(d => selectedCategory === 'All' || d.category === selectedCategory)
    : baseFilteredMenu;

  const handleQuickTagClick = (kw) => {
    setSelectedCategory('All');
    setSearchQuery(kw);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setVegOnly(false);
  };

  return (
    <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-amber-600 font-serif text-xs uppercase tracking-widest mb-1">
            <Sparkles className="w-3.5 h-3.5" /> Pan-Indian & Western Coastal Repertoire • अखिल भारतीय एवं वेस्टर्न सीफूड
          </div>
          <h2 className="font-royal text-2xl sm:text-4xl font-bold text-stone-900">
            शाही व्यंजन सूची • Royal Visual Menu
          </h2>
          <p className="text-stone-600 text-xs sm:text-sm mt-1 max-w-xl">
            Click on any dish photo to view in high-resolution, customize spices with the assigned chef, and order directly to your table.
          </p>
        </div>

        {/* View Mode & Veg Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Gallery View vs Grid View Toggle */}
          <div className="bg-stone-200 p-1 rounded-2xl flex items-center gap-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'grid'
                  ? 'bg-amber-600 text-stone-950 shadow-sm'
                  : 'text-stone-700 hover:text-stone-900'
              }`}
              title="Standard Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              onClick={() => setViewMode('gallery')}
              className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'gallery'
                  ? 'bg-amber-600 text-stone-950 shadow-sm'
                  : 'text-stone-700 hover:text-stone-900'
              }`}
              title="Large Visual Photo Gallery"
            >
              <ImageIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Photo Gallery</span>
            </button>
          </div>

          {/* Veg Only Toggle */}
          <button
            onClick={() => setVegOnly(!vegOnly)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all shadow-sm ${
              vegOnly
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-md ring-2 ring-emerald-500/30'
                : 'bg-white text-stone-700 border-stone-300 hover:border-emerald-500'
            }`}
          >
            <div className={`w-3.5 h-3.5 border-2 rounded-sm flex items-center justify-center ${vegOnly ? 'border-white' : 'border-emerald-600'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${vegOnly ? 'bg-white' : 'bg-emerald-600'}`}></div>
            </div>
            {vegOnly ? 'Pure Veg Only' : 'Veg Filter'}
          </button>
        </div>
      </div>

      {/* PROMINENT SEARCH BAR */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200/90 shadow-sm space-y-3">
        <div className="relative flex items-center">
          <Search className="w-5 h-5 text-amber-600 absolute left-4 pointer-events-none" />
          <input
            type="text"
            placeholder='AI Smart Search: try "light jain food under 400", "teekha seafood", "meetha", or "dosa"...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-stone-50 border border-stone-200 focus:border-amber-500 focus:bg-white text-sm text-stone-900 placeholder:text-stone-400 outline-none transition-all shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 p-1 rounded-full bg-stone-200 hover:bg-stone-300 text-stone-600 transition-colors"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Search Shortcut Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scrollbar-none">
          <span className="text-stone-400 font-semibold text-[11px] whitespace-nowrap flex items-center gap-1">
            <Tag className="w-3 h-3 text-amber-600" /> Popular:
          </span>
          {popularKeywords.map((tag) => (
            <button
              key={tag.label}
              onClick={() => handleQuickTagClick(tag.query)}
              className={`px-3 py-1 rounded-full whitespace-nowrap font-medium transition-all ${
                searchQuery.toLowerCase() === tag.query
                  ? 'bg-amber-600 text-stone-950 font-bold shadow-sm'
                  : 'bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 border border-stone-200/80'
              }`}
            >
              {tag.label}
            </button>
          ))}
        </div>

        {/* AI Intent Detection Pills */}
        {searchQuery.trim() && aiSearchState?.detectedIntents?.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-bold text-amber-800 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" /> AI Intent Parsed:
            </span>
            {aiSearchState.detectedIntents.map((intent, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300"
              >
                {intent}
              </span>
            ))}
          </div>
        )}

        {/* Search Results Summary */}
        <div className="flex items-center justify-between text-xs text-stone-500 pt-1 border-t border-stone-100">
          <span>
            {searchQuery ? (
              <>
                Found <strong className="text-amber-800">{filteredMenu.length}</strong> delicacies matching "{searchQuery}"
              </>
            ) : (
              <>
                Showing <strong className="text-stone-800">{filteredMenu.length}</strong> verified photo delicacies
              </>
            )}
          </span>

          {(searchQuery || selectedCategory !== 'All' || vegOnly) && (
            <button
              onClick={handleClearSearch}
              className="text-amber-700 hover:text-amber-900 font-bold underline text-xs"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Regional Categories Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {dynamicCategories.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setSearchQuery('');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-amber-600 text-stone-950 font-bold shadow-md shadow-amber-600/20 scale-105'
                  : 'bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 hover:border-amber-400 shadow-sm'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Menu Grid or Big Visual Gallery */}
      {filteredMenu.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-stone-200 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto text-amber-700">
            <Search className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-royal text-lg font-bold text-stone-800">No dishes found matching "{searchQuery}"</h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              Try searching for "lobster", "dosa", "salmon", "meals", "biryani", or reset your search filters.
            </p>
          </div>
          <button
            onClick={handleClearSearch}
            className="px-5 py-2.5 rounded-xl bg-amber-600 text-stone-950 font-bold text-xs shadow hover:bg-amber-500 transition-all"
          >
            View All Dishes
          </button>
        </div>
      ) : (
        <div className={
          viewMode === 'gallery'
            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
        }>
          {filteredMenu.map((dish) => {
            const isGallery = viewMode === 'gallery';

            return (
              <div
                key={dish.id}
                className="group bg-white rounded-3xl border border-stone-200/90 hover:border-amber-500/50 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                {/* Dish Image Container */}
                <div 
                  className={`relative w-full overflow-hidden bg-stone-100 cursor-pointer ${
                    isGallery ? 'h-64 sm:h-72' : 'h-48'
                  }`}
                  onClick={() => setPreviewDish(dish)}
                  title="Click to view full-size photo"
                >
                  <img
                    src={dish.image_url}
                    alt={dish.name}
                    onError={(e) => handleImageError(e, dish.is_veg === 1)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent"></div>

                  {/* Veg / Non-Veg Indicator */}
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md p-1 rounded-lg border border-stone-200 shadow-sm">
                    <div className={`w-4 h-4 border-2 rounded-sm flex items-center justify-center ${dish.is_veg ? 'border-emerald-600' : 'border-red-600'}`}>
                      <div className={`w-2 h-2 rounded-full ${dish.is_veg ? 'bg-emerald-600' : 'bg-red-600'}`}></div>
                    </div>
                  </div>

                  {/* Eye Zoom Hover Pill */}
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-stone-900/80 backdrop-blur-md px-2.5 py-1 rounded-full text-xs text-amber-300 flex items-center gap-1 border border-amber-500/40">
                    <Eye className="w-3.5 h-3.5" /> Full Photo
                  </div>

                  {/* Rating & Prep Time */}
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs text-white drop-shadow">
                    <span className="flex items-center gap-1 font-bold bg-stone-900/80 px-2.5 py-0.5 rounded-md backdrop-blur-sm">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      {dish.rating}
                    </span>
                    <span className="flex items-center gap-1 bg-stone-900/80 px-2.5 py-0.5 rounded-md backdrop-blur-sm text-[11px]">
                      <Clock className="w-3 h-3 text-stone-300" />
                      {dish.prep_time}m
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-royal font-bold text-stone-900 text-sm sm:text-base leading-snug group-hover:text-amber-800 transition-colors">
                        {dish.name}
                      </h3>
                      <span className="font-bold text-amber-800 text-sm sm:text-base whitespace-nowrap">
                        ₹{dish.price}
                      </span>
                    </div>

                    <p className={`text-xs text-stone-500 mt-1 leading-relaxed ${isGallery ? 'line-clamp-3' : 'line-clamp-2'}`}>
                      {dish.description}
                    </p>
                  </div>

                  {/* Chef Specialty Pill & Action */}
                  <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] text-stone-400 block uppercase font-medium">Master Chef</span>
                      <span className="text-xs font-semibold text-stone-700 truncate block">
                        {dish.chef_name ? dish.chef_name.split(' ')[1] : 'Executive Chef'}
                      </span>
                    </div>

                    <button
                      onClick={() => onSelectItemForCustomization(dish)}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-xs shadow-sm hover:scale-105 active:scale-95 transition-all"
                    >
                      <Plus className="w-3.5 h-3.5 text-stone-950" />
                      Customize & Add
                    </button>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FULL SCREEN FOOD PHOTO ZOOM MODAL */}
      {previewDish && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-stone-900 border border-amber-600/40 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative text-stone-100">
            
            {/* Modal Image Display */}
            <div className="relative h-80 sm:h-96 w-full overflow-hidden bg-stone-950">
              <img 
                src={previewDish.image_url} 
                alt={previewDish.name} 
                onError={(e) => handleImageError(e, previewDish.is_veg === 1)}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-transparent to-transparent"></div>
              
              <button
                onClick={() => setPreviewDish(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-stone-950/80 hover:bg-stone-900 text-stone-200 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute top-4 left-4 bg-stone-900/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-amber-300 border border-amber-500/30">
                {previewDish.category}
              </div>

              <div className="absolute bottom-4 left-6 right-6">
                <div className="flex items-center gap-2 mb-1 text-xs">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    previewDish.is_veg ? 'bg-emerald-950 border border-emerald-500 text-emerald-300' : 'bg-red-950 border border-red-500 text-red-300'
                  }`}>
                    {previewDish.is_veg ? '🌱 Pure Veg' : '🍗 Non-Veg / Seafood'}
                  </span>
                  <span className="text-amber-400 font-bold">★ {previewDish.rating}</span>
                  <span className="text-stone-300">• {previewDish.prep_time} mins</span>
                </div>
                <h3 className="font-royal text-2xl font-bold text-white drop-shadow">{previewDish.name}</h3>
                <span className="font-bold text-amber-400 text-xl font-royal">₹{previewDish.price}</span>
              </div>
            </div>

            {/* Modal Footer & Actions */}
            <div className="p-6 space-y-4">
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                {previewDish.description}
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-stone-800">
                <div className="text-xs">
                  <span className="text-stone-400 block">Prepared by</span>
                  <span className="font-bold text-amber-300">{previewDish.chef_name || 'Executive Master Chef'}</span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setPreviewDish(null)}
                    className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold transition-colors"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      const d = previewDish;
                      setPreviewDish(null);
                      onSelectItemForCustomization(d);
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-xs shadow-lg transition-all"
                  >
                    <Plus className="w-4 h-4 text-stone-950" />
                    Customize & Add to Basket
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </section>
  );
}
