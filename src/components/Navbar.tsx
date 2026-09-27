import React from 'react';
import { USFlag, SaudiFlag } from './Flags';
import { MrJokerLogo } from './MrJokerLogo';
import { COMPANY_DETAILS } from '../data/destinations';
import { FileText, Lock, Globe } from 'lucide-react';

interface NavbarProps {
  lang: 'en' | 'ar';
  activeView: 'home' | 'destinations' | 'application' | 'orders' | 'staff';
  onChangeView: (view: 'home' | 'destinations' | 'application' | 'orders' | 'staff') => void;
  onToggleLang: () => void;
  orderCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  activeView,
  onChangeView,
  onToggleLang,
  orderCount,
}) => {
  const isAr = lang === 'ar';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand / Logo (Pure Logo, No Shape Box, Pristine Alignment) */}
        <button
          type="button"
          onClick={() => onChangeView('home')}
          className="flex items-center gap-2 sm:gap-3 text-left rtl:text-right cursor-pointer group active:scale-[0.98] transition-transform min-w-0"
        >
          <MrJokerLogo className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 transition-transform group-hover:scale-105 drop-shadow-2xs" />
          <div className="min-w-0">
            <div className="font-extrabold text-slate-950 tracking-tight leading-tight text-sm sm:text-lg group-hover:text-slate-800 transition-colors truncate">
              {isAr ? COMPANY_DETAILS.nameAr : COMPANY_DETAILS.nameEn}
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 font-semibold mt-0.5 truncate">
              {isAr ? 'إزدان مول الغرافة، قطر' : 'Ezdan Mall Al Gharafa, Qatar'}
            </div>
          </div>
        </button>

        {/* Navigation Links - Curvy Squircle Pills (Desktop lg: 1024px+) */}
        <nav className="hidden lg:flex items-center gap-1.5 p-1.5 bg-slate-100/80 rounded-[20px] border border-slate-200/60 text-xs font-bold text-slate-600">
          <button
            type="button"
            onClick={() => onChangeView('home')}
            className={`px-4 py-2 rounded-[16px] cursor-pointer transition-all ${
              activeView === 'home'
                ? 'bg-white text-slate-950 shadow-xs font-extrabold'
                : 'hover:text-slate-950 hover:bg-white/50'
            }`}
          >
            {isAr ? 'الرئيسية' : 'Home'}
          </button>

          <button
            type="button"
            onClick={() => onChangeView('destinations')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-[16px] cursor-pointer transition-all ${
              activeView === 'destinations'
                ? 'bg-white text-slate-950 shadow-xs font-extrabold'
                : 'hover:text-slate-950 hover:bg-white/50'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-slate-700" />
            <span>{isAr ? 'جميع الوجهات والدول' : 'All Destinations'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('orders')}
            className={`flex items-center gap-2 px-4 py-2 rounded-[16px] cursor-pointer transition-all ${
              activeView === 'orders'
                ? 'bg-white text-slate-950 shadow-xs font-extrabold'
                : 'hover:text-slate-950 hover:bg-white/50'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-slate-700" />
            <span>{isAr ? 'طلباتي والتأشيرات' : 'My Orders'}</span>
            {orderCount > 0 && (
              <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-emerald-100 text-emerald-800">
                {orderCount}
              </span>
            )}
          </button>

          <a
            href="#contact"
            onClick={(e) => {
              if (activeView !== 'home') {
                e.preventDefault();
                onChangeView('home');
                setTimeout(() => {
                  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }
            }}
            className="px-4 py-2 rounded-[16px] hover:text-slate-950 hover:bg-white/50 transition-all"
          >
            {isAr ? 'الموقع والتواصل' : 'Location & Contact'}
          </a>
        </nav>

        {/* Action Buttons: Language Switcher & Staff Portal Button */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mobile Orders Shortcut for small screens */}
          <button
            type="button"
            onClick={() => onChangeView('orders')}
            className="lg:hidden relative p-2.5 rounded-[18px] bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 cursor-pointer transition-colors"
            title="My Orders"
          >
            <FileText className="w-4 h-4" />
            {orderCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center">
                {orderCount}
              </span>
            )}
          </button>

          {/* Language Switcher - Curvy Squircle Button */}
          <button
            type="button"
            onClick={onToggleLang}
            className="flex items-center gap-2 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-[18px] bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 transition-all cursor-pointer shadow-2xs active:scale-[0.98]"
            title={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
          >
            {isAr ? (
              <>
                <USFlag className="w-4.5 sm:w-5 h-3 sm:h-3.5 rounded-[2px]" />
                <span className="font-semibold text-xs">English</span>
              </>
            ) : (
              <>
                <SaudiFlag className="w-4.5 sm:w-5 h-3 sm:h-3.5 rounded-[2px]" />
                <span className="font-arabic font-bold text-xs">العربية</span>
              </>
            )}
          </button>

          {/* Staff Portal Button - Curvy Squircle */}
          <button
            type="button"
            onClick={() => onChangeView('staff')}
            className={`hidden sm:flex items-center gap-1.5 px-3.5 py-2.5 rounded-[18px] text-xs font-bold transition-all cursor-pointer active:scale-[0.98] ${
              activeView === 'staff'
                ? 'bg-slate-950 text-white shadow-xs'
                : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-950 shadow-2xs'
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-slate-500" />
            <span>
              {isAr ? 'بوابة الموظفين' : 'Staff Portal'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Sub-Navigation Bar - 10/10 Touch Experience across all Phones & Tablets (< 1024px) */}
      <div className="lg:hidden border-t border-slate-100 bg-white/95 backdrop-blur-md px-3 sm:px-6 py-2 flex items-center justify-between sm:justify-center gap-1 sm:gap-3 overflow-x-auto scrollbar-none text-xs font-bold shadow-2xs">
        <button
          type="button"
          onClick={() => onChangeView('home')}
          className={`flex items-center gap-1 px-3 sm:px-4 py-2 rounded-[14px] cursor-pointer whitespace-nowrap transition-all ${
            activeView === 'home'
              ? 'bg-slate-950 text-white font-black shadow-xs'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <span>{isAr ? 'الرئيسية' : 'Home'}</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeView('destinations')}
          className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-[14px] cursor-pointer whitespace-nowrap transition-all ${
            activeView === 'destinations'
              ? 'bg-slate-950 text-white font-black shadow-xs'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{isAr ? 'كافة الوجهات' : 'All Destinations'}</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeView('orders')}
          className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-[14px] cursor-pointer whitespace-nowrap transition-all ${
            activeView === 'orders'
              ? 'bg-slate-950 text-white font-black shadow-xs'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>{isAr ? 'طلباتي والتأشيرات' : 'My Orders'}</span>
          {orderCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black">
              {orderCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onChangeView('staff')}
          className={`sm:hidden flex items-center gap-1 px-2.5 py-2 rounded-[14px] cursor-pointer whitespace-nowrap transition-all ${
            activeView === 'staff'
              ? 'bg-slate-950 text-white font-black shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Lock className="w-3 h-3 text-slate-500" />
          <span>{isAr ? 'الموظفين' : 'Staff'}</span>
        </button>
      </div>
    </header>
  );
};
