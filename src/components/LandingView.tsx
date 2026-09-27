import React, { useMemo } from 'react';
import { ALL_COUNTRIES, CountryData } from '../data/countries';
import { COMPANY_DETAILS } from '../data/destinations';
import { MrJokerLogo } from './MrJokerLogo';
import {
  ArrowRight,
  ShieldCheck,
  Clock,
  MapPin,
  Phone,
  FileCheck,
  Lock,
  CheckCircle2,
  FileText,
  Globe2,
  Star,
  Compass,
} from 'lucide-react';

interface LandingViewProps {
  lang: 'en' | 'ar';
  onSelectCountry: (country: CountryData) => void;
  onOpenDestinations: () => void;
  onOpenStaffPortal: () => void;
  onOpenOrders: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  lang,
  onSelectCountry,
  onOpenDestinations,
  onOpenStaffPortal,
  onOpenOrders,
}) => {
  const isAr = lang === 'ar';

  // Top 4 most popular destinations requested
  const top4Popular = useMemo(() => {
    const codes = ['SA', 'AE', 'GB', 'TR'];
    return codes
      .map((code) => ALL_COUNTRIES.find((c) => c.code === code))
      .filter(Boolean) as CountryData[];
  }, []);

  return (
    <div className="space-y-16 bg-slate-50/60">
      {/* Hero Section - Clean, High-End Minimalist Editorial (No Gradients, No Floating Elements) */}
      <section className="bg-white border-b border-slate-200/80 pt-14 pb-16 md:pt-18 md:pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          {/* Trust Location Kicker - Clean unboxed typography */}
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-600 mb-5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isAr
                ? 'مكتب تأشيرات معتمد — إزدان مول الغرافة، قطر'
                : 'Authorized Visa Office — Ezdan Mall Al Gharafa, Qatar'}
            </span>
          </div>

          {/* Headline - Pure Solid Slate Black Typography (No Gradients) */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-950 tracking-tight leading-[1.15] mb-5">
            {isAr ? (
              <>
                خدمات تأشيرات السفر المعتمدة{' '}
                <span className="text-slate-700 block sm:inline">
                  إنجاز مضمون خلال 1–3 أيام عمل
                </span>
              </>
            ) : (
              <>
                Express Visa Services Worldwide{' '}
                <span className="text-slate-700 block sm:inline">
                  Guaranteed in 1–3 Business Days
                </span>
              </>
            )}
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-slate-600 max-w-2xl mx-auto mb-9 font-normal leading-relaxed">
            {isAr
              ? 'مكتب مستر جوكر في إزدان مول الغرافة يقدّم خدمات استخراج التأشيرات الإلكترونية والسياحية وتجهيز ملفات السفارات لكافة دول العالم باحترافية وسرعة فائقة.'
              : 'Mr Joker Visa Services at Ezdan Mall Al Gharafa provides verified e-visas, tourist clearances, and embassy processing for all world destinations.'}
          </p>

          {/* Core Guarantees - Clean Solid Minimal Containers (No Turnaround Wording, No Gradients) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto mb-10 text-xs text-slate-800 font-extrabold">
            <div className="flex items-center justify-center gap-2.5 bg-slate-50 border border-slate-200/90 px-4 py-3 rounded-[16px]">
              <Clock className="w-4 h-4 text-slate-900 shrink-0" />
              <span>{isAr ? 'إنجاز خلال 1–3 أيام عمل' : '1–3 Business Days'}</span>
            </div>
            <div className="flex items-center justify-center gap-2.5 bg-slate-50 border border-slate-200/90 px-4 py-3 rounded-[16px]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{isAr ? 'ضمان القبول والتدقيق الفوري' : '100% Application Verification'}</span>
            </div>
            <div className="flex items-center justify-center gap-2.5 bg-slate-50 border border-slate-200/90 px-4 py-3 rounded-[16px]">
              <FileCheck className="w-4 h-4 text-slate-900 shrink-0" />
              <span>{isAr ? 'حفظ وتنزيل دائم للتأشيرات' : 'Permanent Visa Re-Download'}</span>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="#popular-destinations"
              className="w-full sm:w-auto px-7 py-3.5 rounded-[18px] bg-slate-950 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider transition-colors cursor-pointer text-center flex items-center justify-center gap-2"
            >
              <Compass className="w-4 h-4" />
              <span>
                {isAr
                  ? 'استعراض الوجهات الأكثر طلباً'
                  : 'Browse Popular Destinations'}
              </span>
            </a>
            <button
              type="button"
              onClick={onOpenOrders}
              className="w-full sm:w-auto px-7 py-3.5 rounded-[18px] bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-black text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4 text-slate-600" />
              <span>{isAr ? 'متابعة طلباتي السابقة' : 'Track My Orders'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-LEVEL APPLICATION PROCESS - Clean Human Editorial (NO "Al Safwa", NO Gradients, NO Code Prefixes) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <span className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1 block">
            {isAr ? 'آلية التقديم المعتمدة' : 'Official Application Process'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
            {isAr ? 'أربعة مستويات سريعة للحصول على تأشيرتك' : 'Four Simple Levels to Your Official Visa'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-[22px] p-6 shadow-2xs">
            <div className="w-9 h-9 rounded-[12px] bg-slate-950 text-white flex items-center justify-center text-xs font-black mb-4">
              1
            </div>
            <h3 className="font-black text-slate-950 text-base mb-1.5">
              {isAr ? 'المستوى 1: اختيار الوجهة' : 'Level 1: Choose Country'}
            </h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              {isAr
                ? 'اختر وجهة سفرك من بين كافة دول العالم المتوفرة بإصدار فوري.'
                : 'Select your travel destination with instant electronic issuance.'}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-[22px] p-6 shadow-2xs">
            <div className="w-9 h-9 rounded-[12px] bg-slate-950 text-white flex items-center justify-center text-xs font-black mb-4">
              2
            </div>
            <h3 className="font-black text-slate-950 text-base mb-1.5">
              {isAr ? 'المستوى 2: البيانات الشخصية' : 'Level 2: Personal Info'}
            </h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              {isAr
                ? 'أدخل الاسم ورقم الهاتف مع رمز الدولة وعمر المسافر والجنسية.'
                : 'Enter passport name, verified phone length, age, and nationality.'}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-[22px] p-6 shadow-2xs">
            <div className="w-9 h-9 rounded-[12px] bg-slate-950 text-white flex items-center justify-center text-xs font-black mb-4">
              3
            </div>
            <h3 className="font-black text-slate-950 text-base mb-1.5">
              {isAr ? 'المستوى 3: رفع المستندات' : 'Level 3: Upload Docs'}
            </h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              {isAr
                ? 'أرفق صورة واضحة لجواز السفر والبطاقة الشخصية والصورة الشخصية.'
                : 'Upload clear scans of passport, national QID, and portrait photo.'}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-[22px] p-6 shadow-2xs">
            <div className="w-9 h-9 rounded-[12px] bg-slate-950 text-white flex items-center justify-center text-xs font-black mb-4">
              4
            </div>
            <h3 className="font-black text-slate-950 text-base mb-1.5">
              {isAr ? 'المستوى 4: تأكيد الدفع' : 'Level 4: Payment Confirmation'}
            </h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              {isAr
                ? 'عرض صندوق الرسوم المستحقة وإرفاق لقطة شاشة تحويل فوران.'
                : 'View official fee box and attach Fawran transfer confirmation.'}
            </p>
          </div>
        </div>
      </section>

      {/* POPULAR DESTINATIONS ONLY - Only ONE single button on the whole page to open All Destinations tab */}
      <section id="popular-destinations" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-xs font-black text-amber-600 uppercase tracking-widest mb-1">
            <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
            <span>{isAr ? 'الوجهات الأكثر طلباً' : 'Most Popular Destinations'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
            {isAr ? 'أكثر الدول طلباً والأسرع إنجازاً' : 'Most Popular & Express Destinations'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-semibold mt-1">
            {isAr
              ? 'إصدار سريع خلال 1–3 أيام عمل مع اعتماد رسمي مباشر'
              : 'Fastest 1–3 business days processing with guaranteed embassy dossier'}
          </p>
        </div>

        {/* Top 4 Most Popular Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {top4Popular.map((c) => (
            <div
              key={`pop-${c.code}`}
              onClick={() => onSelectCountry(c)}
              className="bg-white border border-slate-200 hover:border-slate-400 rounded-[22px] p-6 shadow-2xs transition-colors cursor-pointer flex flex-col justify-between group active:scale-[0.98]"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-13 h-13 rounded-[14px] bg-slate-100 flex items-center justify-center text-3xl select-none">
                    {c.flag}
                  </div>
                  <span className="text-[11px] font-bold text-slate-500">
                    {isAr ? 'الأكثر طلباً' : 'Popular'}
                  </span>
                </div>
                <h3 className="font-black text-slate-950 text-lg mb-1 group-hover:text-slate-800 transition-colors">
                  {isAr ? c.nameAr : c.nameEn}
                </h3>
                <p className="text-xs font-semibold text-slate-500 mb-6 line-clamp-2">
                  {isAr ? c.visaTypeAr : c.visaTypeEn}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{isAr ? '1–3 أيام عمل' : '1–3 Days'}</span>
                </div>
                <button
                  type="button"
                  className="px-4 py-2 rounded-[12px] bg-slate-950 group-hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <span>{isAr ? 'تقديم طلب' : 'Apply'}</span>
                  <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* The ONLY button on the landing page to open All Destinations tab */}
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={onOpenDestinations}
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-[22px] bg-slate-950 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs active:scale-[0.98]"
          >
            <Globe2 className="w-4 h-4" />
            <span>
              {isAr
                ? `عرض جميع الوجهات والدول (${ALL_COUNTRIES.length} دولة)`
                : `View All Destinations (${ALL_COUNTRIES.length} Countries)`}
            </span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </button>
        </div>
      </section>

      {/* OFFICE & TRUST SECTION */}
      <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-[28px] p-7 sm:p-10 shadow-2xs">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-black text-slate-500 uppercase tracking-widest mb-2">
                <Phone className="w-3.5 h-3.5 text-slate-900" />
                <span>{isAr ? 'معلومات التواصل' : 'Contact Information'}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight mb-4">
                {isAr ? 'مكتب مستر جوكر — إزدان مول الغرافة' : 'Mr Joker Office — Ezdan Mall Al Gharafa'}
              </h2>
              <p className="text-sm text-slate-600 font-medium mb-6 leading-relaxed">
                {isAr
                  ? 'نسعد بخدمتكم في فرعنا الرسمي بإزدان مول الغرافة في دولة قطر، أو إنجاز كافة معاملاتكم إلكترونياً واستلام تأشيراتكم مباشرة عبر الموقع.'
                  : 'Visit our flagship branch at Ezdan Mall Al Gharafa, Qatar, or complete your visa applications online for instant delivery.'}
              </p>

              <div className="space-y-3 text-xs sm:text-sm text-slate-800 font-bold">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-[10px] bg-slate-100 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-slate-900" />
                  </div>
                  <span>{isAr ? 'قطر، الغرافة — إزدان مول، الدور الأرضي' : 'Qatar, Al Gharafa — Ezdan Mall, Ground Level'}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-[10px] bg-slate-100 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-slate-900" />
                  </div>
                  <a
                    href="tel:+97433301048"
                    dir="ltr"
                    className="font-bold text-sm tracking-normal text-slate-900 hover:text-emerald-700 transition-colors inline-block"
                  >
                    +974 3330 1048
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-[10px] bg-slate-100 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-slate-900" />
                  </div>
                  <span>{isAr ? 'السبت إلى الخميس: 9:00 ص – 10:00 م' : 'Sat – Thu: 9:00 AM – 10:00 PM'}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200/90 rounded-[22px] p-6 sm:p-7">
              <h3 className="text-base font-black text-slate-950 mb-3">
                {isAr ? 'معايير جودة مستر جوكر' : 'Mr Joker Quality Guarantee'}
              </h3>
              <ul className="space-y-3 text-xs sm:text-sm text-slate-700 font-medium">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{isAr ? 'إصدار التأشيرة خلال 1–3 أيام عمل مضمونة 100%' : '1–3 business days guaranteed'}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{isAr ? 'تدقيق وثائق السفر وصلاحية الجواز من قبل أخصائيين' : 'Specialist document pre-screening'}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{isAr ? 'إشعارات متزامنة وتنبيهات فورية على جهازك' : 'Live real-time status alerts to your device'}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{isAr ? 'حفظ دائم للتأشيرات وإمكانية إعادة التنزيل والطباعة' : 'Permanent visa repository for instant reprint'}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer with Staff Portal Entry (without passcode disclosure) - Sits cleanly at bottom */}
      <footer className="border-t border-slate-200/80 pt-10 pb-10 bg-white text-slate-600 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <MrJokerLogo className="w-9 h-9 shrink-0 drop-shadow-2xs" />
              <div>
                <div className="font-black text-slate-950 text-sm">
                  {isAr ? COMPANY_DETAILS.nameAr : COMPANY_DETAILS.nameEn}
                </div>
                <div className="text-slate-500 mt-0.5">
                  <span>{isAr ? 'إزدان مول الغرافة، قطر' : 'Ezdan Mall Al Gharafa, Qatar'}</span>
                  <span className="mx-1.5">•</span>
                  <a
                    href="tel:+97433301048"
                    dir="ltr"
                    className="font-bold text-slate-700 hover:text-emerald-700 transition-colors inline-block"
                  >
                    +974 3330 1048
                  </a>
                </div>
              </div>
            </div>

            {/* Staff Portal Entry - Curvy Squircle */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenStaffPortal}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-[18px] bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 hover:text-black font-black cursor-pointer transition-all shadow-2xs active:scale-[0.98]"
              >
                <Lock className="w-3.5 h-3.5 text-slate-500" />
                <span>{isAr ? 'تسجيل دخول موظفي مستر جوكر' : 'Staff Login'}</span>
              </button>
            </div>
          </div>

          <div className="text-center text-slate-400 mt-8 pt-6 border-t border-slate-100">
            © {new Date().getFullYear()} {COMPANY_DETAILS.nameEn}. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};
