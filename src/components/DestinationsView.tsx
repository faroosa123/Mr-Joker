import React, { useState, useMemo } from 'react';
import { ALL_COUNTRIES, CountryData } from '../data/countries';
import { Search, Globe2, ArrowRight, Clock, ShieldCheck, X } from 'lucide-react';

interface DestinationsViewProps {
  lang: 'en' | 'ar';
  onSelectCountry: (country: CountryData) => void;
  onBackToHome: () => void;
}

export const DestinationsView: React.FC<DestinationsViewProps> = ({
  lang,
  onSelectCountry,
  onBackToHome,
}) => {
  const isAr = lang === 'ar';
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');

  // Filter countries by search term and selected region
  const filteredCountries = useMemo(() => {
    return ALL_COUNTRIES.filter((c) => {
      const matchesRegion = selectedRegion === 'all' || c.region === selectedRegion;
      const q = searchTerm.trim().toLowerCase();
      if (!q) return matchesRegion;
      return (
        matchesRegion &&
        (c.nameEn.toLowerCase().includes(q) ||
          c.nameAr.includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.visaTypeEn.toLowerCase().includes(q) ||
          c.visaTypeAr.includes(q) ||
          c.dialCode.includes(q))
      );
    });
  }, [searchTerm, selectedRegion]);

  const regionTabs = [
    { id: 'all', en: `All (${ALL_COUNTRIES.length})`, ar: `كافة الدول (${ALL_COUNTRIES.length})` },
    { id: 'gcc', en: 'GCC & Gulf', ar: 'دول الخليج' },
    { id: 'europe', en: 'Europe & Schengen', ar: 'أوروبا والشنغن' },
    { id: 'asia', en: 'Asia & Pacific', ar: 'آسيا' },
    { id: 'middle_east', en: 'Middle East', ar: 'الشرق الأوسط' },
    { id: 'americas', en: 'Americas', ar: 'الأمريكتين' },
    { id: 'africa', en: 'Africa', ar: 'أفريقيا' },
    { id: 'oceania', en: 'Oceania', ar: 'أوقيانوسيا' },
  ];

  return (
    <div className="bg-slate-50/70 min-h-screen pb-16">
      {/* Top Header Banner - Full Tab View */}
      <section className="bg-white border-b border-slate-200/90 pt-8 pb-10 px-4 sm:px-6 lg:px-8 shadow-2xs">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb / Status */}
          <div className="flex items-center justify-between gap-4 mb-4">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-2 text-xs font-black text-slate-700 hover:text-black bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-[18px] transition-all cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5 ltr:rotate-180" />
              <span>{isAr ? 'العودة للرئيسية' : 'Back to Home'}</span>
            </button>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[16px] bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>{isAr ? 'إصدار سريع معتمد خلال 1–3 أيام عمل' : 'Fast 1–3 Business Days Turnaround'}</span>
            </div>
          </div>

          <div className="max-w-3xl">
            <h1 className="text-2xl sm:text-4xl font-black text-slate-950 tracking-tight mb-2">
              {isAr ? 'دليل كافة وجهات وتأشيرات العالم' : 'All Verified World Visa Destinations'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
              {isAr
                ? `تصفح وابحث في جميع الدول المتاحة (${ALL_COUNTRIES.length} دولة). اختر وجهتك وقدم طلب التأشيرة مباشرة بخطوات سريعة ومضمونة.`
                : `Browse and search all ${ALL_COUNTRIES.length} verified destination countries. Select any country to start your instant visa application.`}
            </p>
          </div>

          {/* SEARCH BAR - Front and Center so no endless scrolling is needed */}
          <div className="mt-6 max-w-2xl relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث باسم أي دولة بالعربية أو الإنجليزية، أو رمز الدولة...'
                  : 'Search by country name (Arabic or English), or country code...'
              }
              className="w-full h-14 bg-slate-50 hover:bg-white focus:bg-white border-2 border-slate-200 focus:border-slate-950 rounded-[22px] pl-12 pr-12 rtl:pl-12 rtl:pr-12 text-sm font-bold text-slate-900 placeholder-slate-400 focus:outline-none shadow-2xs transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-4 rtl:right-auto rtl:left-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* REGION FILTER CHIPS (Curvy Squircles) */}
          <div className="flex items-center gap-2 overflow-x-auto pt-5 pb-1 scrollbar-none">
            {regionTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedRegion(tab.id)}
                className={`px-4 py-2 rounded-[16px] text-xs font-black whitespace-nowrap cursor-pointer transition-all active:scale-[0.98] ${
                  selectedRegion === tab.id
                    ? 'bg-slate-950 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {isAr ? tab.ar : tab.en}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* COUNTRIES GRID (Full Tab) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex items-center justify-between mb-6">
          <div className="text-xs font-bold text-slate-500">
            {isAr
              ? `عرض ${filteredCountries.length} دولة`
              : `Showing ${filteredCountries.length} countries`}
          </div>

          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedRegion('all');
              }}
              className="text-xs font-black text-slate-900 hover:underline cursor-pointer"
            >
              {isAr ? 'إعادة ضبط البحث' : 'Reset search'}
            </button>
          )}
        </div>

        {filteredCountries.length === 0 ? (
          <div className="bg-white border-2 border-slate-200/90 rounded-[28px] p-12 text-center shadow-xs">
            <Globe2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-black text-slate-900 mb-1">
              {isAr ? 'لم يتم العثور على أي دولة مطابقة' : 'No matching countries found'}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
              {isAr
                ? 'تأكد من صحة كتابة اسم الدولة أو جرب البحث بكلمة أخرى'
                : 'Double check the spelling or try searching with another keyword'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedRegion('all');
              }}
              className="px-6 py-2.5 rounded-[18px] bg-slate-950 text-white text-xs font-black"
            >
              {isAr ? 'عرض كافة الدول' : 'Show All Countries'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredCountries.map((c) => (
              <div
                key={`dest-${c.code}`}
                onClick={() => onSelectCountry(c)}
                className="bg-white border-2 border-slate-200/90 hover:border-slate-950 rounded-[26px] p-5 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group active:scale-[0.98]"
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <span className="text-4xl leading-none select-none drop-shadow-2xs">{c.flag}</span>
                    <span className="text-[10px] font-black text-slate-400 bg-slate-100 border border-slate-200/60 px-2 py-0.5 rounded-[8px]">
                      {c.code}
                    </span>
                  </div>

                  <h3 className="font-black text-slate-950 text-base mb-1 group-hover:text-slate-800 transition-colors">
                    {isAr ? c.nameAr : c.nameEn}
                  </h3>

                  <p className="text-xs font-semibold text-slate-500 mb-4 line-clamp-2 leading-relaxed">
                    {isAr ? c.visaTypeAr : c.visaTypeEn}
                  </p>
                </div>

                <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-slate-700" />
                    <span>{isAr ? '1–3 أيام عمل' : '1–3 Days'}</span>
                  </div>

                  <button
                    type="button"
                    className="px-3.5 py-1.5 rounded-[14px] bg-slate-950 text-white text-xs font-black group-hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {isAr ? 'تقديم طلب' : 'Apply'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
