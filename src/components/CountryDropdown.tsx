import React, { useState, useRef, useEffect } from 'react';
import { ALL_COUNTRIES, CountryData } from '../data/countries';
import { Search, ChevronDown, Check, Globe } from 'lucide-react';

interface CountryDropdownProps {
  label: string;
  value?: string; // country name or code
  onChange: (country: CountryData) => void;
  lang: 'en' | 'ar';
  placeholder?: string;
  required?: boolean;
  hideEmoji?: boolean;
}

export const CountryDropdown: React.FC<CountryDropdownProps> = ({
  label,
  value,
  onChange,
  lang,
  placeholder,
  required,
  hideEmoji = false,
}) => {
  const isAr = lang === 'ar';
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Find currently selected country only if value is provided
  const selectedCountry = value
    ? ALL_COUNTRIES.find(
        (c) =>
          c.nameEn.toLowerCase() === value.toLowerCase() ||
          c.nameAr === value ||
          c.code.toUpperCase() === value.toUpperCase()
      )
    : undefined;

  // Alphabetical sort based on current active language
  const sortedCountries = [...ALL_COUNTRIES].sort((a, b) => {
    const textA = isAr ? a.nameAr : a.nameEn;
    const textB = isAr ? b.nameAr : b.nameEn;
    return textA.localeCompare(textB, isAr ? 'ar' : 'en');
  });

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  const filteredCountries = sortedCountries.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.nameEn.toLowerCase().includes(q) ||
      c.nameAr.includes(q) ||
      c.code.toLowerCase().includes(q)
    );
  });

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
        {label} {required && <span className="text-slate-900">*</span>}
      </label>

      {/* Trigger Button - Strict curvy squircle matching all other inputs (h-14 rounded-[22px]) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full h-14 bg-white border-2 rounded-[22px] px-5 flex items-center justify-between text-left rtl:text-right cursor-pointer transition-all shadow-2xs ${
          isOpen
            ? 'border-slate-950 ring-2 ring-slate-950/5'
            : 'border-slate-200 hover:border-slate-400'
        }`}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          {selectedCountry ? (
            <>
              {!hideEmoji && <span className="text-2xl select-none shrink-0">{selectedCountry.flag}</span>}
              <span className="text-sm font-semibold text-slate-900 truncate">
                {isAr ? selectedCountry.nameAr : selectedCountry.nameEn}
              </span>
            </>
          ) : (
            <span className="text-sm font-normal text-slate-400 truncate">
              {placeholder || (isAr ? 'اختر الدولة' : 'Select Country')}
            </span>
          )}
        </div>

        <div className="text-slate-400 shrink-0 ml-2 rtl:ml-0 rtl:mr-2">
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-slate-950' : ''
            }`}
          />
        </div>
      </button>

      {/* Popover Dropdown - Curvy Squircle (Zero sharp corners) */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-white border-2 border-slate-200 rounded-[24px] shadow-2xl p-3 max-h-80 flex flex-col animate-in fade-in zoom-in-95 duration-150">
          {/* Search Input inside popover */}
          <div className="relative mb-2 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث باسم الدولة (أبجدي)...'
                  : 'Search country (alphabetical)...'
              }
              className="w-full h-11 bg-slate-50 border-2 border-slate-200 focus:border-slate-950 rounded-[18px] pl-10 pr-3 rtl:pl-3 rtl:pr-10 text-xs font-bold text-slate-900 placeholder-slate-400 focus:outline-none shadow-2xs"
            />
          </div>

          {/* Scrollable list of countries */}
          <div className="overflow-y-auto space-y-1 pr-1 scrollbar-thin flex-1">
            {filteredCountries.length === 0 ? (
              <div className="py-6 text-center text-xs font-bold text-slate-400">
                {isAr ? 'لم يتم العثور على دولة' : 'No country found'}
              </div>
            ) : (
              filteredCountries.map((c) => {
                const isSelected = selectedCountry?.code === c.code;
                return (
                  <button
                    key={`country-opt-${c.code}`}
                    type="button"
                    onClick={() => {
                      onChange(c);
                      setIsOpen(false);
                      setSearch('');
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-[16px] text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer text-left rtl:text-right ${
                      isSelected
                        ? 'bg-slate-950 text-white font-black'
                        : 'hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {!hideEmoji && <span className="text-xl select-none shrink-0">{c.flag}</span>}
                      <span className="truncate">{isAr ? c.nameAr : c.nameEn}</span>
                    </div>

                    {isSelected && (
                      <Check className="w-4 h-4 text-white shrink-0 ml-2 rtl:ml-0 rtl:mr-2" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
