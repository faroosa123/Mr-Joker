import React, { useState, useRef, useEffect } from 'react';
import { ALL_COUNTRIES, CountryData } from '../data/countries';
import { ChevronDown, Search, Check, AlertCircle } from 'lucide-react';

interface PhoneInputWithCountryProps {
  lang: 'en' | 'ar';
  selectedCountry: CountryData;
  onSelectCountry: (c: CountryData) => void;
  phoneDigits: string;
  onChangePhoneDigits: (digits: string) => void;
  required?: boolean;
}

export const PhoneInputWithCountry: React.FC<PhoneInputWithCountryProps> = ({
  lang,
  selectedCountry,
  onSelectCountry,
  phoneDigits,
  onChangePhoneDigits,
  required = true,
}) => {
  const isAr = lang === 'ar';
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredCountries = ALL_COUNTRIES.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.nameEn.toLowerCase().includes(q) ||
      c.nameAr.includes(q) ||
      c.dialCode.includes(q) ||
      c.code.toLowerCase().includes(q)
    );
  });

  const cleanedDigits = phoneDigits.replace(/\D/g, '');
  const isValidLength = cleanedDigits.length === selectedCountry.phoneLength;
  const isOverLength = cleanedDigits.length > selectedCountry.phoneLength;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '');
    onChangePhoneDigits(val);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-xs font-bold text-slate-800 mb-1.5">
        {isAr ? 'رقم الهاتف / الواتساب مع رمز الدولة *' : 'Phone / WhatsApp with Country Code *'}
      </label>

      {/* Main Container - Curvy squircle h-13 (52px) */}
      <div
        className={`flex items-center h-13 w-full bg-white border-2 rounded-[18px] transition-all shadow-xs ${
          isOverLength
            ? 'border-red-400 focus-within:ring-2 focus-within:ring-red-400'
            : isValidLength
            ? 'border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500'
            : 'border-slate-200 focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-900/10'
        }`}
      >
        {/* Country Selector Button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 h-full px-3.5 bg-slate-50 hover:bg-slate-100 rounded-l-[16px] rtl:rounded-l-none rtl:rounded-r-[16px] border-r-2 rtl:border-r-0 rtl:border-l-2 border-slate-200 text-slate-900 font-semibold text-xs cursor-pointer transition-colors shrink-0"
        >
          <span className="text-xl leading-none select-none">{selectedCountry.flag}</span>
          <span className="font-mono text-xs font-bold text-slate-800" dir="ltr">
            {selectedCountry.dialCode}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </button>

        {/* Number Input Field */}
        <input
          type="tel"
          value={cleanedDigits}
          onChange={handleInputChange}
          placeholder={
            isAr
              ? `أدخل ${selectedCountry.phoneLength} أرقام (مثال: 55551234)`
              : `Enter ${selectedCountry.phoneLength} digits (e.g. 55551234)`
          }
          className="flex-1 h-full px-4 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none bg-transparent"
          dir="ltr"
          required={required}
        />

        {/* Validation Status Indicator */}
        <div className="px-3 shrink-0">
          {isValidLength ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              <Check className="w-3 h-3" />
              <span>{cleanedDigits.length}/{selectedCountry.phoneLength}</span>
            </span>
          ) : (
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                isOverLength
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {cleanedDigits.length}/{selectedCountry.phoneLength}
            </span>
          )}
        </div>
      </div>

      {/* Helper text with exact digits required */}
      <div className="flex items-center justify-between mt-1 text-[11px]">
        <span
          className={`font-medium ${
            isOverLength
              ? 'text-red-600'
              : isValidLength
              ? 'text-emerald-700 font-bold'
              : 'text-slate-500'
          }`}
        >
          {isOverLength
            ? isAr
              ? `الرقم أطول من المطلوب (${selectedCountry.phoneLength} أرقام لدولة ${isAr ? selectedCountry.nameAr : selectedCountry.nameEn})`
              : `Number exceeds ${selectedCountry.phoneLength} digits required for ${selectedCountry.nameEn}`
            : isValidLength
            ? isAr
              ? `✓ الرقم مكتمل وصحيح لدولة ${isAr ? selectedCountry.nameAr : selectedCountry.nameEn}`
              : `✓ Valid ${selectedCountry.nameEn} number (${selectedCountry.phoneLength} digits)`
            : isAr
            ? `مطلوب ${selectedCountry.phoneLength} أرقام بعد رمز الدولة (+${selectedCountry.dialCode.replace('+', '')})`
            : `Requires exactly ${selectedCountry.phoneLength} digits for ${selectedCountry.nameEn}`}
        </span>
      </div>

      {/* Searchable Country Picker Dropdown */}
      {isOpen && (
        <div className="absolute top-full mt-2 left-0 right-0 z-50 bg-white border-2 border-slate-300 rounded-[20px] shadow-2xl p-3 max-h-72 flex flex-col">
          {/* Search box inside dropdown */}
          <div className="relative mb-2 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isAr ? 'ابحث باسم الدولة أو الرمز (+974)...' : 'Search country name or code (+974)...'}
              className="w-full bg-slate-50 border border-slate-200 rounded-[14px] pl-9 pr-3 rtl:pl-3 rtl:pr-9 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
              autoFocus
            />
          </div>

          {/* List of Countries */}
          <div className="overflow-y-auto flex-1 divide-y divide-slate-100 scrollbar-thin">
            {filteredCountries.length === 0 ? (
              <div className="p-3 text-center text-xs text-slate-400">
                {isAr ? 'لا توجد دولة مطابقة' : 'No country found'}
              </div>
            ) : (
              filteredCountries.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    onSelectCountry(c);
                    setIsOpen(false);
                    setSearch('');
                  }}
                  className={`w-full flex items-center justify-between p-2.5 hover:bg-slate-100 rounded-[12px] text-xs transition-colors cursor-pointer ${
                    selectedCountry.code === c.code ? 'bg-slate-100 font-bold' : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl leading-none">{c.flag}</span>
                    <span className="text-slate-900 font-semibold">
                      {isAr ? c.nameAr : c.nameEn}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400">
                      {c.phoneLength} {isAr ? 'أرقام' : 'digits'}
                    </span>
                    <span className="font-mono font-bold text-slate-800 bg-slate-200/80 px-2 py-0.5 rounded-md" dir="ltr">
                      {c.dialCode}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
