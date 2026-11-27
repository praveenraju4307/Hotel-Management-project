import React from 'react';
import { Utensils, BedDouble, ChefHat, LayoutDashboard, QrCode, ShoppingBag, Sparkles, Calendar, Phone } from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  selectedTable,
  onOpenQRScanner,
  onOpenReservation,
  cartCount,
  cartTotal,
  onOpenCart,
  activeOrdersCount = 0
}) {
  return (
    <header className="sticky top-0 z-40 bg-stone-900/95 backdrop-blur-md border-b border-amber-600/30 text-amber-50 shadow-xl">
      {/* Top Royal Indian Marquee Accent */}
      <div className="bg-gradient-to-r from-amber-700 via-amber-500 to-amber-700 h-1.5 w-full"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Hotel Brand */}
          <div 
            onClick={() => setActiveTab('menu')}
            className="flex items-center gap-3.5 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 p-0.5 shadow-lg group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-stone-900 rounded-[10px] flex items-center justify-center border border-amber-500/40">
                <span className="text-2xl font-heritage text-amber-400">ॐ</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-royal font-bold text-xl sm:text-2xl tracking-wider text-amber-300 drop-shadow">SWAGATAM</span>
                <span className="text-xs uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">Heritage</span>
              </div>
              <p className="text-[11px] text-amber-200/70 tracking-widest uppercase font-serif">Royal Dining & Luxury Suites</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5 bg-stone-800/80 p-1.5 rounded-2xl border border-amber-600/20">
            <button
              onClick={() => setActiveTab('menu')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'menu'
                  ? 'bg-amber-600 text-stone-950 font-semibold shadow-md'
                  : 'text-stone-300 hover:text-amber-300 hover:bg-stone-700/50'
              }`}
            >
              <Utensils className="w-4 h-4" />
              Restaurant Menu
            </button>

            <button
              onClick={() => setActiveTab('rooms')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'rooms'
                  ? 'bg-amber-600 text-stone-950 font-semibold shadow-md'
                  : 'text-stone-300 hover:text-amber-300 hover:bg-stone-700/50'
              }`}
            >
              <BedDouble className="w-4 h-4" />
              Room Stays
            </button>

            <button
              onClick={() => setActiveTab('kitchen')}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'kitchen'
                  ? 'bg-amber-600 text-stone-950 font-semibold shadow-md'
                  : 'text-stone-300 hover:text-amber-300 hover:bg-stone-700/50'
              }`}
            >
              <ChefHat className="w-4 h-4" />
              Kitchen (KDS)
              {activeOrdersCount > 0 && (
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'admin'
                  ? 'bg-amber-600 text-stone-950 font-semibold shadow-md'
                  : 'text-stone-300 hover:text-amber-300 hover:bg-stone-700/50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Admin
            </button>
          </nav>

          {/* Table / QR Scanner & Basket Trigger */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            {/* Table Indicator or QR Scanner Button */}
            <button
              onClick={onOpenQRScanner}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-amber-950/60 border border-amber-500/40 hover:border-amber-400 text-amber-200 text-xs sm:text-sm font-medium transition-all shadow-sm"
              title="Click to scan table QR code or select table"
            >
              <QrCode className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Table:</span>
              <span className="font-bold text-amber-300">{selectedTable || 'Scan QR'}</span>
            </button>

            {/* 24/7 Reception Hotline */}
            <a
              href="tel:+911412899000"
              className="hidden xl:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-950/60 border border-amber-600/40 text-amber-300 hover:text-white hover:border-amber-400 text-xs font-mono transition-all"
              title="24/7 Palace Reception & Front Desk Hotline"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>Reception: +91 141 289 9000</span>
            </a>

            {/* Table Reservation Button */}
            <button
              onClick={onOpenReservation}
              className="hidden lg:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-800 border border-amber-600/30 text-amber-300 hover:bg-stone-700 text-xs font-medium transition-all"
            >
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              Reserve Table
            </button>

            {/* Cart / Basket Button */}
            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-sm shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Basket</span>
              {cartCount > 0 && (
                <span className="bg-stone-950 text-amber-300 text-xs px-2 py-0.5 rounded-full font-extrabold border border-amber-400">
                  {cartCount}
                </span>
              )}
              {cartTotal > 0 && (
                <span className="hidden xl:inline border-l border-stone-950/20 pl-2 text-stone-950 font-bold">
                  ₹{cartTotal}
                </span>
              )}
            </button>
          </div>

        </div>

        {/* Mobile View Tab Bar */}
        <div className="flex md:hidden overflow-x-auto py-2.5 gap-2 border-t border-amber-500/20 scrollbar-none">
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium ${
              activeTab === 'menu' ? 'bg-amber-600 text-stone-950 font-bold' : 'text-stone-300 bg-stone-800'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            Menu
          </button>
          <button
            onClick={() => setActiveTab('rooms')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium ${
              activeTab === 'rooms' ? 'bg-amber-600 text-stone-950 font-bold' : 'text-stone-300 bg-stone-800'
            }`}
          >
            <BedDouble className="w-3.5 h-3.5" />
            Rooms
          </button>
          <button
            onClick={() => setActiveTab('kitchen')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium ${
              activeTab === 'kitchen' ? 'bg-amber-600 text-stone-950 font-bold' : 'text-stone-300 bg-stone-800'
            }`}
          >
            <ChefHat className="w-3.5 h-3.5" />
            Kitchen
            {activeOrdersCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium ${
              activeTab === 'admin' ? 'bg-amber-600 text-stone-950 font-bold' : 'text-stone-300 bg-stone-800'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Admin
          </button>
          <button
            onClick={onOpenReservation}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium text-amber-300 bg-stone-800 border border-amber-600/30"
          >
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            Book Table
          </button>
        </div>
      </div>
    </header>
  );
}
