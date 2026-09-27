import React from 'react';
import { USFlag, SaudiFlag } from './Flags';
import { MrJokerLogo } from './MrJokerLogo';
import { COMPANY_DETAILS } from '../data/destinations';
import { MapPin, Bell } from 'lucide-react';
import { requestNotificationPermission } from '../utils/notifications';

interface LanguageEntryModalProps {
  onSelectLanguage: (lang: 'en' | 'ar') => void;
}

export const LanguageEntryModal: React.FC<LanguageEntryModalProps> = ({ onSelectLanguage }) => {
  const handleSelect = async (lang: 'en' | 'ar') => {
    await requestNotificationPermission();
    onSelectLanguage(lang);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-[28px] p-7 sm:p-9 shadow-[0_20px_50px_rgba(0,0,0,0.1)] text-slate-900 relative">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <MrJokerLogo className="w-14 h-14 drop-shadow-2xs" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">
            {COMPANY_DETAILS.nameEn}
          </h1>
          <p className="text-slate-800 text-lg font-bold mt-1" dir="rtl">
            {COMPANY_DETAILS.nameAr}
          </p>
          <div className="inline-flex items-center justify-center gap-1.5 text-xs text-slate-500 mt-2.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-[14px]">
            <MapPin className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span>{COMPANY_DETAILS.branchEn}</span>
          </div>
        </div>

        {/* Prompt */}
        <div className="text-center mb-6">
          <p className="text-sm font-bold text-slate-800">
            Please choose your language to continue
          </p>
          <p className="text-xs text-slate-500 mt-0.5" dir="rtl">
            يرجى اختيار لغة التصفح للمتابعة إلى بوابة التأشيرات
          </p>
        </div>

        {/* Language Selection Buttons - Curvy Squircle */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => handleSelect('en')}
            className="flex items-center gap-4 p-4 rounded-[20px] bg-slate-50 border-2 border-slate-200 hover:border-slate-900 hover:bg-white transition-all text-left cursor-pointer group shadow-xs active:scale-[0.98]"
          >
            <USFlag className="w-10 h-7 shrink-0 rounded-[4px] shadow-2xs" />
            <div>
              <div className="font-extrabold text-slate-950 group-hover:text-black transition-colors">
                English
              </div>
              <div className="text-[11px] text-slate-500">
                Continue in English
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelect('ar')}
            dir="rtl"
            className="flex items-center gap-4 p-4 rounded-[20px] bg-slate-50 border-2 border-slate-200 hover:border-slate-900 hover:bg-white transition-all text-right cursor-pointer group shadow-xs active:scale-[0.98]"
          >
            <SaudiFlag className="w-10 h-7 shrink-0 rounded-[4px] shadow-2xs" />
            <div>
              <div className="font-extrabold text-slate-950 group-hover:text-black transition-colors font-arabic">
                العربية
              </div>
              <div className="text-[11px] text-slate-500 font-arabic">
                المتابعة باللغة العربية
              </div>
            </div>
          </button>
        </div>

        {/* Browser notification alert reminder */}
        <div className="mt-7 pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-500 text-center">
          <Bell className="w-3.5 h-3.5 text-slate-700 shrink-0" />
          <span>Real-time visa updates will be delivered directly to your device</span>
        </div>
      </div>
    </div>
  );
};
