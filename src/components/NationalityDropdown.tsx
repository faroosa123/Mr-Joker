import React, { useState, useRef, useEffect } from 'react';
import { ALL_NATIONALITIES, NationalityItem } from '../data/nationalities';
import { Search, ChevronDown, Check } from 'lucide-react';

interface NationalityDropdownProps {
  label: string;
  value?: string; // demonymEn (e.g. 'Egyptian') or code ('EG')
  onChange: (nat: NationalityItem) => void;
  lang: 'en' | 'ar';
  placeholder?: string;
  required?: boolean;
}

export const NationalityDropdown: React.FC<NationalityDropdownProps> = ({
  label,
  value,
  onChange,
  lang,
  placeholder,
  required,
}) => {
  const isAr = lang === 'ar';
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Match selected nationality only if value is provided
  const selectedNat = value
    ? ALL_NATIONALITIES.find(
        (n) =>
          n.demonymEn.toLowerCase() === value.toLowerCase() ||
          n.demonymAr === value ||
          n.code.toUpperCase() === value.toUpperCase() ||
          (value.toLowerCase() === 'egypt' && n.demonymEn === 'Egyptian') ||
          (value.toLowerCase() === 'qatar' && n.demonymEn === 'Qatari')
      )
    : undefined;

  // Alphabetical sort based on current active language
  const sortedNationalities = [...ALL_NATIONALITIES].sort((a, b) => {
    const textA = isAr ? a.demonymAr : a.demonymEn;
    const textB = isAr ? b.demonymAr : b.demonymEn;
    return textA.localeCompare(textB, isAr ? 'ar' : 'en');
  });

  // Filter based on search query (NO EMOJIS)
  const filteredList = sortedNationalities.filter((n) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      n.demonymEn.toLowerCase().includes(q) ||
      n.demonymAr.includes(q) ||
      n.code.toLowerCase().includes(q)
    );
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
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
        {label} {required && <span className="text-slate-900">*</span>}
      </label>

      {/* Trigger Button - Strict curvy squircle (h-14 rounded-[22px]), NO EMOJIS */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full h-14 bg-white border-2 rounded-[22px] px-5 flex items-center justify-between text-left rtl:text-right cursor-pointer transition-all shadow-2xs ${
          isOpen
            ? 'border-slate-950 ring-2 ring-slate-950/5'
            : 'border-slate-200 hover:border-slate-400'
        }`}
      >
        <span
          className={`text-sm truncate ${
            selectedNat ? 'font-semibold text-slate-900' : 'font-normal text-slate-400'
          }`}
        >
          {selectedNat
            ? isAr
              ? selectedNat.demonymAr
              : selectedNat.demonymEn
            : placeholder || (isAr ? 'اختر الجنسية (مثال: مصري، سعودي، قطري...)' : 'Select Nationality')}
        </span>

        <div className="text-slate-400 shrink-0 ml-2 rtl:ml-0 rtl:mr-2">
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-slate-950' : ''
            }`}
          />
        </div>
      </button>

      {/* Popover Dropdown - Curvy Squircle, Alphabetical, Searchable, NO EMOJIS */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-white border-2 border-slate-200 rounded-[24px] shadow-2xl p-3 max-h-80 flex flex-col animate-in fade-in zoom-in-95 duration-150">
          {/* Search Input */}
          <div className="relative mb-2 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isAr ? 'ابحث عن الجنسية (أبجدي)...' : 'Search nationality (A-Z)...'}
              className="w-full h-11 bg-slate-50 border-2 border-slate-200 focus:border-slate-950 rounded-[18px] pl-10 pr-3 rtl:pl-3 rtl:pr-10 text-xs font-bold text-slate-900 placeholder-slate-400 focus:outline-none shadow-2xs"
            />
          </div>

          {/* Scrollable list of nationalities (Alphabetical, NO EMOJIS) */}
          <div className="overflow-y-auto space-y-1 pr-1 scrollbar-thin flex-1">
            {filteredList.length === 0 ? (
              <div className="py-6 text-center text-xs font-bold text-slate-400">
                {isAr ? 'لم يتم العثور على جنسية مطابقة' : 'No nationality found'}
              </div>
            ) : (
              filteredList.map((n) => {
                const isSelected = selectedNat?.code === n.code;
                return (
                  <button
                    key={`nat-${n.code}`}
                    type="button"
                    onClick={() => {
                      onChange(n);
                      setIsOpen(false);
                      setSearch('');
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-[16px] text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer text-left rtl:text-right ${
                      isSelected
                        ? 'bg-slate-950 text-white font-black'
                        : 'hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <span className="truncate">{isAr ? n.demonymAr : n.demonymEn}</span>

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
