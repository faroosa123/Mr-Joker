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
  CheckCircle2,
  FileText,
  Globe2,
  Star,
  Hotel,
} from 'lucide-react';

interface LandingViewProps {
  lang: 'en' | 'ar';
  onSelectCountry: (country: CountryData) => void;
  onOpenDestinations: () => void;
  onOpenStaffPortal: () => void;
  onOpenOrders: () => void;
  onStartRequest: () => void;
  onSelectService: (service: 'visa' | 'hotel') => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  lang,
  onSelectCountry,
  onOpenDestinations,
  onOpenStaffPortal,
  onOpenOrders,
  onStartRequest,
  onSelectService,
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
    <div className="space-y-12 sm:space-y-16 bg-slate-50/60 pb-16">
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200/80 pt-10 pb-12 sm:pt-16 sm:pb-18 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          {/* Trust Location Kicker */}
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-600 mb-4">
            <ShieldCheck className="w-4 h-4 text-[#e2232b] shrink-0" />
            <span>
              {isAr
                ? 'مكتب تأشيرات وحجوزات معتمد — إزدان مول الغرافة، قطر'
                : 'Authorized Visa & Travel Services — Ezdan Mall Al Gharafa, Qatar'}
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-950 tracking-tight leading-[1.15] mb-5">
            {isAr ? (
              <>
                خدمات تأشيرات السفر والحجوزات{' '}
                <span className="text-slate-700 block sm:inline">
                  إنجاز مضمون خلال 1–3 أيام عمل
                </span>
              </>
            ) : (
              <>
                From anywhere in the world,{' '}
                <span className="text-slate-700 block sm:inline">
                  to your next destination
                </span>
              </>
            )}
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-slate-600 max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
            {isAr
              ? 'اختر خدمتك، وقدّم طلبك بكل سهولة، وتواصل مع فريق مكتب مستر جوكر في إزدان مول الغرافة لاستخراج تأشيرات السفر وحجوزات الفنادق بأفضل الأسعار.'
              : 'Choose your service, submit your request, and connect with our expert team easily for instant visas and premier hotel reservations.'}
          </p>

          {/* Core Guarantees */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto mb-8 text-xs text-slate-800 font-extrabold">
            <div className="flex items-center justify-center gap-2.5 bg-slate-50 border border-slate-200/90 px-4 py-3 rounded-[16px]">
              <Clock className="w-4 h-4 text-slate-900 shrink-0" />
              <span>{isAr ? 'إنجاز التأشيرات 1–3 أيام عمل' : '1–3 Days Visa Processing'}</span>
            </div>
            <div className="flex items-center justify-center gap-2.5 bg-slate-50 border border-slate-200/90 px-4 py-3 rounded-[16px]">
              <CheckCircle2 className="w-4 h-4 text-[#e2232b] shrink-0" />
              <span>{isAr ? 'ضمان القبول والتدقيق الفوري' : '100% Application Verification'}</span>
            </div>
            <div className="flex items-center justify-center gap-2.5 bg-slate-50 border border-slate-200/90 px-4 py-3 rounded-[16px]">
              <Hotel className="w-4 h-4 text-slate-900 shrink-0" />
              <span>{isAr ? 'أفضل عروض الفنادق العالمية' : 'Best Global Hotel Rates'}</span>
            </div>
          </div>

          {/* Primary Action Buttons: Start Your Request (Hero CTA with Brand Red #e2232b) */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={onStartRequest}
              className="w-full sm:w-auto px-8 py-4 rounded-[20px] bg-[#e2232b] hover:bg-[#c81920] text-white font-black text-sm uppercase tracking-wider transition-all cursor-pointer text-center flex items-center justify-center gap-2.5 shadow-md active:scale-[0.98]"
            >
              <span>{isAr ? 'ابدأ طلبك الآن' : 'Start Your Request'}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>

            <button
              type="button"
              onClick={onOpenOrders}
              className="w-full sm:w-auto px-7 py-4 rounded-[20px] bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-800 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4 text-slate-600" />
              <span>{isAr ? 'متابعة طلباتي السابقة' : 'Track My Orders'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* CHOOSE YOUR SERVICE SECTION */}
      <section id="choose-service" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border-2 border-slate-100 rounded-[32px] p-6 sm:p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
              {isAr ? 'اختر نوع الخدمة' : 'Choose your service'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              {isAr
                ? 'حدد الخدمة المطلوبة للمتابعة فوراً مع مكتب مستر جوكر'
                : 'Select the service you require to submit your application immediately'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Service 1: Visas (تأشيرات) */}
            <button
              type="button"
              onClick={() => onSelectService('visa')}
              className="flex items-center gap-4 p-5 sm:p-6 rounded-[24px] border-2 border-slate-200/90 hover:border-slate-950 bg-slate-50/50 hover:bg-white transition-all cursor-pointer group text-left rtl:text-right shadow-2xs active:scale-[0.99]"
            >
              <div className="w-14 h-14 rounded-[18px] bg-slate-950 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
                <FileCheck className="w-7 h-7" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-black text-slate-950 text-lg sm:text-xl group-hover:text-black transition-colors">
                    {isAr ? 'تأشيرات السفر' : 'Visas'}
                  </h3>
                  <span className="px-2.5 py-1 rounded-[10px] bg-slate-200 text-slate-800 text-[11px] font-black shrink-0">
                    {isAr ? 'إصدار فوري' : 'Express'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-500 mt-1 leading-relaxed">
                  {isAr
                    ? 'استخراج التأشيرات الإلكترونية والسياحية وتجهيز ملفات السفارات لكافة دول العالم.'
                    : 'Fast electronic tourist & visit visas for all global destinations.'}
                </p>
              </div>
            </button>

            {/* Service 2: Hotels (فنادق) with Brand Red Color */}
            <button
              type="button"
              onClick={() => onSelectService('hotel')}
              className="flex items-center gap-4 p-5 sm:p-6 rounded-[24px] border-2 border-slate-200/90 hover:border-[#e2232b] bg-slate-50/50 hover:bg-white transition-all cursor-pointer group text-left rtl:text-right shadow-2xs active:scale-[0.99]"
            >
              <div className="w-14 h-14 rounded-[18px] bg-[#e2232b] text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
                <Hotel className="w-7 h-7" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-black text-slate-950 text-lg sm:text-xl group-hover:text-[#e2232b] transition-colors">
                    {isAr ? 'حجوزات الفنادق' : 'Hotels'}
                  </h3>
                  <span className="px-2.5 py-1 rounded-[10px] bg-red-50 border border-red-100 text-[#e2232b] text-[11px] font-black shrink-0">
                    {isAr ? 'أفضل الأسعار' : 'Best Rates'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-500 mt-1 leading-relaxed">
                  {isAr
                    ? 'حجوزات فندقية عالمية معتمدة بأفضل الأسعار المباشرة ومتابعة فورية مع الفندق.'
                    : 'Personalized global hotel reservations, luxury suites & discounted rates.'}
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 4-LEVEL APPLICATION PROCESS FOR VISAS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <span className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1 block">
            {isAr ? 'آلية استخراج التأشيرات' : 'Official Visa Process'}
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
              {isAr ? 'المستوى الأول: اختيار الوجهة' : 'Level 1: Choose Country'}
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
              {isAr ? 'المستوى الثاني: البيانات الشخصية' : 'Level 2: Personal Info'}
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
              {isAr ? 'المستوى الثالث: رفع المستندات' : 'Level 3: Upload Docs'}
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
              {isAr ? 'المستوى الرابع: تأكيد الدفع' : 'Level 4: Payment Confirmation'}
            </h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              {isAr
                ? 'عرض صندوق الرسوم المستحقة وإرفاق لقطة شاشة تحويل فوران.'
                : 'View official fee box and attach Fawran transfer confirmation.'}
            </p>
          </div>
        </div>
      </section>

      {/* POPULAR DESTINATIONS GRID */}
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
                  <span>{isAr ? 'تقديم طلب تأشيرة' : 'Apply Visa'}</span>
                  <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* View All Destinations Button */}
        <div className="text-center mt-8">
          <button
            type="button"
            onClick={onOpenDestinations}
            className="px-8 py-3.5 rounded-[18px] bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-900 font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer inline-flex items-center gap-2 shadow-2xs active:scale-[0.98]"
          >
            <Globe2 className="w-4 h-4 text-slate-700" />
            <span>{isAr ? 'استعراض كافة الوجهات والدول (250+ دولة)' : 'View All Global Destinations (250+ Countries)'}</span>
          </button>
        </div>
      </section>

      {/* CONTACT & LOCATION SECTION */}
      <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200/90 rounded-[28px] p-7 sm:p-10 shadow-2xs">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-black text-slate-500 uppercase tracking-widest mb-2">
                <Phone className="w-3.5 h-3.5 text-slate-900" />
                <span>{isAr ? 'معلومات التواصل' : 'Contact Information'}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight mb-4">
                {isAr ? 'مكتب مستر جوكر — إزدان مول الغرافة' : 'Mr Joker Office — Ezdan Mall Al Gharafa'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed mb-6">
                {isAr
                  ? 'يسرنا استقبالكم في فرعنا الرسمي بإزدان مول الغرافة، أو تقديم طلباتكم إلكترونياً على مدار الساعة مع دعم فوري عبر الواتساب.'
                  : 'We welcome you at our official branch at Ezdan Mall Al Gharafa, or apply online 24/7 with instant WhatsApp support.'}
              </p>

              <div className="space-y-3 text-xs font-bold text-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-[10px] bg-slate-100 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-slate-900" />
                  </div>
                  <span>{isAr ? COMPANY_DETAILS.branchAr : COMPANY_DETAILS.branchEn}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-[10px] bg-slate-100 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-slate-900" />
                  </div>
                  <a
                    href="tel:+97433301048"
                    dir="ltr"
                    className="font-bold text-sm tracking-normal text-slate-900 hover:text-[#e2232b] transition-colors inline-block"
                  >
                    +974 3330 1048
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-[10px] bg-slate-100 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-slate-900" />
                  </div>
                  <span>
                    {isAr
                      ? 'السبت إلى الخميس: 9:00 ص – 10:00 م | الجمعة: 4:00 م – 10:00 م'
                      : 'Sat – Thu: 9:00 AM – 10:00 PM | Fri: 4:00 PM – 10:00 PM'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Action Box */}
            <div className="bg-slate-50 border border-slate-200/90 rounded-[24px] p-6 sm:p-8 text-center">
              <h3 className="text-lg font-black text-slate-950 mb-2">
                {isAr ? 'هل تحتاج إلى استشارة أو مساعدة فورية؟' : 'Need Instant Assistance or Advice?'}
              </h3>
              <p className="text-xs text-slate-600 font-medium mb-6">
                {isAr
                  ? 'فريق خدمة العملاء جاهز للإجابة على كافة استفساراتكم ومتابعة طلباتكم مباشرة.'
                  : 'Our customer care team is available to assist with inquiries and live order tracking.'}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href={COMPANY_DETAILS.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-6 py-3 rounded-[16px] bg-[#25D366] hover:bg-[#1ebd5b] text-white font-black text-xs uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{isAr ? 'محادثة واتساب فورية' : 'Chat on WhatsApp'}</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenOrders}
                  className="w-full sm:w-auto px-6 py-3 rounded-[16px] bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold text-xs cursor-pointer transition-colors"
                >
                  {isAr ? 'الاستعلام عن طلب' : 'Inquire Order'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200/80 pt-8 text-xs text-slate-500 font-medium">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <MrJokerLogo className="w-6 h-6" />
            <div>
              <div className="font-extrabold text-slate-900">
                {isAr ? COMPANY_DETAILS.nameAr : COMPANY_DETAILS.nameEn}
              </div>
              <div className="text-slate-500 mt-0.5">
                <span>{isAr ? 'إزدان مول الغرافة، قطر' : 'Ezdan Mall Al Gharafa, Qatar'}</span>
                <span className="mx-1.5">•</span>
                <a
                  href="tel:+97433301048"
                  dir="ltr"
                  className="font-bold text-slate-700 hover:text-[#e2232b] transition-colors inline-block"
                >
                  +974 3330 1048
                </a>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onOpenStaffPortal}
              className="text-slate-400 hover:text-slate-950 font-bold text-xs cursor-pointer transition-colors"
            >
              {isAr ? 'بوابة موظفي المكتب' : 'Staff Portal'}
            </button>
            <span>•</span>
            <span>
              © {new Date().getFullYear()} {isAr ? 'مستر جوكر لخدمات التأشيرات والسياحة' : 'Mr Joker Visa & Travel Services'}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
