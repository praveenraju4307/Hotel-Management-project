import React from 'react';
import { QrCode, Calendar, Sparkles, ChefHat, Award, ShieldCheck, Flame, HeartHandshake } from 'lucide-react';

export default function WelcomeHero({ onOpenQRScanner, onOpenReservation, onExploreMenu, chefs = [] }) {
  return (
    <div className="relative overflow-hidden bg-stone-900 text-stone-100 border-b border-amber-600/30">
      {/* Decorative Traditional Indian Mandala / Mughal Arch Background */}
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:24px_24px]"></div>
      
      {/* Ambient Glows */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-amber-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-red-700/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          
          {/* Traditional Welcome Crest */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs sm:text-sm font-medium tracking-wide">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="font-serif">अतिथि देवो भव: • Atithi Devo Bhava</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>

          {/* Grand Hotel Title */}
          <h1 className="font-royal text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-tight">
            SWAGATAM <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500">HERITAGE</span>
          </h1>
          <p className="font-serif text-sm sm:text-lg text-amber-200/80 max-w-2xl mx-auto leading-relaxed">
            Welcome to authentic Indian royal dining and luxury suites. Order directly from your table via QR, handpick your Master Chef, customize spices to your palate, and experience robot & royal waitstaff service.
          </p>

          {/* Action CTAs */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-3.5">
            <button
              onClick={onOpenQRScanner}
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-sm sm:text-base shadow-xl shadow-amber-500/25 transition-all hover:scale-105 active:scale-95"
            >
              <QrCode className="w-5 h-5 text-stone-950" />
              Scan Table QR to Order
            </button>

            <button
              onClick={onOpenReservation}
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-stone-800/90 hover:bg-stone-700/90 border border-amber-500/40 text-amber-200 font-semibold text-sm sm:text-base transition-all hover:border-amber-400"
            >
              <Calendar className="w-5 h-5 text-amber-400" />
              Reserve Dining Table
            </button>

            <button
              onClick={onExploreMenu}
              className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-stone-900/60 hover:bg-stone-800 text-stone-300 hover:text-white border border-stone-700 text-sm font-medium transition-all"
            >
              Explore Royal Menu
            </button>
          </div>
        </div>

        {/* Feature Badges */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto">
          <div className="bg-stone-800/60 backdrop-blur-sm border border-amber-600/20 rounded-2xl p-4 text-center">
            <ChefHat className="w-6 h-6 text-amber-400 mx-auto mb-2" />
            <h4 className="font-royal text-sm font-bold text-amber-200">Select Your Chef</h4>
            <p className="text-xs text-stone-400 mt-1">Pick master chefs with 20+ years heritage expertise</p>
          </div>

          <div className="bg-stone-800/60 backdrop-blur-sm border border-amber-600/20 rounded-2xl p-4 text-center">
            <Flame className="w-6 h-6 text-red-400 mx-auto mb-2" />
            <h4 className="font-royal text-sm font-bold text-amber-200">Customise Taste</h4>
            <p className="text-xs text-stone-400 mt-1">Adjust spice levels, Sattvik/Jain & oil preferences</p>
          </div>

          <div className="bg-stone-800/60 backdrop-blur-sm border border-amber-600/20 rounded-2xl p-4 text-center">
            <Award className="w-6 h-6 text-amber-400 mx-auto mb-2" />
            <h4 className="font-royal text-sm font-bold text-amber-200">Robot & Butler Service</h4>
            <p className="text-xs text-stone-400 mt-1">Automated robot food rover or royal traditional waitstaff</p>
          </div>

          <div className="bg-stone-800/60 backdrop-blur-sm border border-amber-600/20 rounded-2xl p-4 text-center">
            <HeartHandshake className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
            <h4 className="font-royal text-sm font-bold text-amber-200">Instant UPI & Cash</h4>
            <p className="text-xs text-stone-400 mt-1">Itemized GST billing, split cash or scan UPI QR</p>
          </div>
        </div>

        {/* Master Chefs Strip */}
        {chefs && chefs.length > 0 && (
          <div className="mt-10 pt-8 border-t border-amber-500/20">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-300 flex items-center gap-2">
                <ChefHat className="w-4 h-4 text-amber-400" />
                Featured Grand Master Chefs on Duty Today
              </span>
              <span className="text-xs text-emerald-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                In Royal Kitchen Now
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {chefs.map((chef) => (
                <div 
                  key={chef.id}
                  className="flex items-center gap-3 bg-stone-800/80 border border-amber-600/20 rounded-xl p-3 hover:border-amber-400 transition-all"
                >
                  <img 
                    src={chef.avatar} 
                    alt={chef.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-amber-400 shadow-md" 
                  />
                  <div className="min-w-0 flex-1">
                    <h5 className="font-royal text-xs font-bold text-amber-200 truncate">{chef.name}</h5>
                    <p className="text-[11px] text-stone-400 truncate">{chef.title}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[10px] text-amber-400 font-bold">★ {chef.rating}</span>
                      <span className="text-[10px] text-stone-500">•</span>
                      <span className="text-[10px] text-stone-400 truncate">{chef.experience}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
