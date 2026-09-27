import React, { useState } from 'react';
import { ALL_COUNTRIES, CountryData, calculateVisaFee, getCountryByCode } from '../data/countries';
import { COMPANY_DETAILS } from '../data/destinations';
import { PhoneInputWithCountry } from './PhoneInputWithCountry';
import { CountryDropdown } from './CountryDropdown';
import { NationalityDropdown } from './NationalityDropdown';
import { ALL_NATIONALITIES, NationalityItem } from '../data/nationalities';
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Clock,
  Eye,
  X,
  CreditCard,
  Search,
  ShieldCheck,
  FileCheck,
} from 'lucide-react';
import { compressImageToDataUrl, requestNotificationPermission } from '../utils/notifications';
import { collection, doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface ApplicationViewProps {
  lang: 'en' | 'ar';
  country: CountryData;
  deviceId: string;
  onBack: () => void;
  onOrderCompleted: (orderId: string) => void;
}

export const ApplicationView: React.FC<ApplicationViewProps> = ({
  lang,
  country: initialCountry,
  deviceId,
  onBack,
  onOrderCompleted,
}) => {
  const isAr = lang === 'ar';

  // Levels: 1: Destination, 2: Personal, 3: Documents, 4: Payment
  const [currentLevel, setCurrentLevel] = useState<1 | 2 | 3 | 4>(2);
  const [selectedCountry, setSelectedCountry] = useState<CountryData>(initialCountry);
  const [countrySearch, setCountrySearch] = useState('');

  // Form states - All uniform h-14 rounded-[22px] (NO SQUARES)
  const [applicantName, setApplicantName] = useState('');
  const [phoneCountry, setPhoneCountry] = useState<CountryData>(getCountryByCode('QA'));
  const [phoneDigits, setPhoneDigits] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState<string>('');
  const [nationalityItem, setNationalityItem] = useState<NationalityItem | null>(null);
  const [residenceCountry, setResidenceCountry] = useState<CountryData | null>(null);

  // Documents
  const [passportDoc, setPassportDoc] = useState<string | null>(null);
  const [passportFileName, setPassportFileName] = useState('');

  const [qidDoc, setQidDoc] = useState<string | null>(null);
  const [qidFileName, setQidFileName] = useState('');

  const [photoDoc, setPhotoDoc] = useState<string | null>(null);
  const [photoFileName, setPhotoFileName] = useState('');

  const [paymentReceiptDoc, setPaymentReceiptDoc] = useState<string | null>(null);
  const [paymentFileName, setPaymentFileName] = useState('');

  // UI state
  const [copiedFawran, setCopiedFawran] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<{ title: string; url: string } | null>(null);

  // Price is calculated strictly for Level 4 (Payment) - NEVER shown in Level 2!
  const numericAge = parseInt(age, 10);
  const priceQar = calculateVisaFee(isNaN(numericAge) || numericAge <= 0 ? 30 : numericAge);

  const handleCopyFawran = () => {
    navigator.clipboard?.writeText(COMPANY_DETAILS.fawranNumber);
    setCopiedFawran(true);
    setTimeout(() => setCopiedFawran(false), 2000);
  };

  const handleFileUpload = async (
    file: File | undefined,
    setter: (val: string) => void,
    nameSetter: (val: string) => void
  ) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setter(dataUrl);
      nameSetter(file.name);
    } catch {
      setErrorMsg(isAr ? 'تعذر معالجة الملف، يرجى اختيار ملف صالح.' : 'Failed to process file. Please select a valid file.');
    }
  };

  // Step 2 validation
  const handleProceedToDocuments = () => {
    setErrorMsg(null);
    if (!applicantName.trim() || applicantName.trim().length < 2) {
      setErrorMsg(isAr ? 'يرجى إدخال الاسم بالكامل كما في جواز السفر.' : 'Please enter your full name as shown in your passport.');
      return;
    }
    const cleanDigits = phoneDigits.replace(/\D/g, '');
    if (cleanDigits.length !== phoneCountry.phoneLength) {
      setErrorMsg(
        isAr
          ? `رقم الهاتف غير مكتمل. يتطلب ${phoneCountry.phoneLength} أرقام لدولة ${isAr ? phoneCountry.nameAr : phoneCountry.nameEn}.`
          : `Phone number must be exactly ${phoneCountry.phoneLength} digits for ${phoneCountry.nameEn}.`
      );
      return;
    }
    const parsedAge = parseInt(age, 10);
    if (!age || isNaN(parsedAge) || parsedAge <= 0 || parsedAge > 120) {
      setErrorMsg(isAr ? 'يرجى إدخال عمر صحيح لمقدم الطلب.' : 'Please enter a valid age for the applicant.');
      return;
    }
    if (!nationalityItem) {
      setErrorMsg(isAr ? 'يرجى اختيار جنسية مقدم الطلب.' : 'Please select the applicant nationality.');
      return;
    }
    if (!residenceCountry) {
      setErrorMsg(isAr ? 'يرجى اختيار دولة الإقامة الحالية.' : 'Please select your current country of residence.');
      return;
    }
    setCurrentLevel(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 3 validation
  const handleProceedToPayment = () => {
    setErrorMsg(null);
    if (!passportDoc) {
      setErrorMsg(isAr ? 'يرجى رفع صورة واضحة لجواز السفر.' : 'Please upload a clear copy of your passport.');
      return;
    }
    if (!qidDoc) {
      setErrorMsg(isAr ? 'يرجى رفع صورة البطاقة الشخصية أو الإقامة.' : 'Please upload your National ID or Residency permit.');
      return;
    }
    if (!photoDoc) {
      setErrorMsg(isAr ? 'يرجى رفع صورة شخصية واضحة.' : 'Please upload a personal passport portrait photo.');
      return;
    }
    setCurrentLevel(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 4: Submit Order to Firestore
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!paymentReceiptDoc) {
      setErrorMsg(
        isAr
          ? 'يرجى إرفاق إشعار تحويل فوران (لقطة الشاشة) لتأكيد بدء معالجة التأشيرة فوراً.'
          : 'Please attach the transfer screenshot to confirm immediate visa processing.'
      );
      return;
    }

    setIsSubmitting(true);

    try {
      await requestNotificationPermission();

      const orderRef = doc(collection(db, 'orders'));
      const orderId = orderRef.id;
      const fullPhone = `${phoneCountry.dialCode} ${phoneDigits.trim()}`;

      const newOrder = {
        id: orderId,
        deviceId,
        destinationId: selectedCountry.code,
        destinationNameEn: selectedCountry.nameEn,
        destinationNameAr: selectedCountry.nameAr,
        destinationFlag: selectedCountry.flag,
        entryTypeEn: selectedCountry.visaTypeEn,
        entryTypeAr: selectedCountry.visaTypeAr,
        applicantName: applicantName.trim(),
        phone: fullPhone,
        phoneCountryCode: phoneCountry.code,
        email: email.trim() || 'applicant@mrjoker.qa',
        age: Number(age) || 0,
        nationality: nationalityItem ? nationalityItem.demonymEn : '',
        nationalityAr: nationalityItem ? nationalityItem.demonymAr : '',
        countryOfResidence: residenceCountry ? residenceCountry.nameEn : '',
        priceQar: Number(priceQar),
        currency: 'QAR',
        paymentMethod: 'fawran',
        fawranNumberUsed: COMPANY_DETAILS.fawranNumber,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        passportDoc: passportDoc || '',
        qidDoc: qidDoc || '',
        photoDoc: photoDoc || '',
        paymentReceiptDoc: paymentReceiptDoc || '',
        visaDoc: null,
        visaNumber: null,
        staffNotes: null,
      };

      await setDoc(orderRef, newOrder);

      // Save order id to local device registry
      try {
        const stored = localStorage.getItem('mrjoker_my_orders');
        const list = stored ? JSON.parse(stored) : [];
        if (!list.includes(orderId)) {
          list.push(orderId);
          localStorage.setItem('mrjoker_my_orders', JSON.stringify(list));
        }
      } catch {
        // Ignored
      }

      setIsSubmitting(false);
      onOrderCompleted(orderId);
    } catch (err: any) {
      console.error('Firebase order error:', err);
      setErrorMsg(
        isAr
          ? `تعذر حفظ الطلب: ${err?.message || 'يرجى مراجعة الصلاحيات والمحاولة ثانية'}`
          : `Failed to submit order: ${err?.message || 'Please check permissions and try again'}`
      );
      setIsSubmitting(false);
    }
  };

  const filteredDestinationCountries = ALL_COUNTRIES.filter((c) => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.nameEn.toLowerCase().includes(q) ||
      c.nameAr.includes(q) ||
      c.code.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-slate-50 min-h-screen">
      {/* Top Header Navigation - Curvy Squircle */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-black text-slate-800 hover:text-black bg-white border-2 border-slate-200/90 px-4 py-2.5 rounded-[20px] cursor-pointer transition-all shadow-2xs active:scale-[0.98]"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{isAr ? 'الرجوع للرئيسية' : 'Back to Home'}</span>
        </button>

        <div className="text-xs font-extrabold text-slate-500 bg-white border-2 border-slate-100 px-4 py-2 rounded-[20px] shadow-2xs">
          {isAr ? 'نموذج تقديم طلب تأشيرة معتمد' : 'Official Visa Application'}
        </div>
      </div>

      {/* 4-Level Stepper Header - Responsive on Mobile, Tablet & Desktop */}
      <div className="bg-white border border-slate-200 rounded-[24px] p-2 sm:p-4 mb-6 shadow-2xs overflow-hidden">
        <div className="grid grid-cols-4 gap-1 sm:gap-2">
          {/* Level 1 */}
          <button
            type="button"
            onClick={() => setCurrentLevel(1)}
            className={`flex flex-col sm:flex-row items-center sm:items-start gap-1.5 sm:gap-2.5 p-2 sm:p-2.5 rounded-[16px] sm:rounded-[20px] text-center sm:text-left rtl:sm:text-right cursor-pointer transition-all active:scale-[0.98] ${
              currentLevel === 1 ? 'bg-slate-100 font-black' : 'hover:bg-slate-50 font-bold'
            }`}
          >
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-[12px] sm:rounded-[14px] flex items-center justify-center text-xs font-black shrink-0 ${
                currentLevel >= 1 ? 'bg-slate-950 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              1
            </div>
            <div className="min-w-0">
              <div className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-wider truncate">
                {isAr ? 'مستوى 1' : 'Level 1'}
              </div>
              <div className="text-[11px] sm:text-xs font-extrabold text-slate-950 truncate">
                {isAr ? 'الوجهة' : 'Destination'}
              </div>
            </div>
          </button>

          {/* Level 2 */}
          <button
            type="button"
            onClick={() => setCurrentLevel(2)}
            className={`flex flex-col sm:flex-row items-center sm:items-start gap-1.5 sm:gap-2.5 p-2 sm:p-2.5 rounded-[16px] sm:rounded-[20px] text-center sm:text-left rtl:sm:text-right cursor-pointer transition-all active:scale-[0.98] ${
              currentLevel === 2 ? 'bg-slate-100 font-black' : 'hover:bg-slate-50 font-bold'
            }`}
          >
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-[12px] sm:rounded-[14px] flex items-center justify-center text-xs font-black shrink-0 ${
                currentLevel >= 2 ? 'bg-slate-950 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              2
            </div>
            <div className="min-w-0">
              <div className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-wider truncate">
                {isAr ? 'مستوى 2' : 'Level 2'}
              </div>
              <div className="text-[11px] sm:text-xs font-extrabold text-slate-950 truncate">
                {isAr ? 'البيانات' : 'Personal Info'}
              </div>
            </div>
          </button>

          {/* Level 3 */}
          <button
            type="button"
            onClick={() => {
              if (applicantName.trim()) setCurrentLevel(3);
            }}
            className={`flex flex-col sm:flex-row items-center sm:items-start gap-1.5 sm:gap-2.5 p-2 sm:p-2.5 rounded-[16px] sm:rounded-[20px] text-center sm:text-left rtl:sm:text-right cursor-pointer transition-all active:scale-[0.98] ${
              currentLevel === 3 ? 'bg-slate-100 font-black' : 'hover:bg-slate-50 font-bold'
            }`}
          >
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-[12px] sm:rounded-[14px] flex items-center justify-center text-xs font-black shrink-0 ${
                currentLevel >= 3 ? 'bg-slate-950 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              3
            </div>
            <div className="min-w-0">
              <div className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-wider truncate">
                {isAr ? 'مستوى 3' : 'Level 3'}
              </div>
              <div className="text-[11px] sm:text-xs font-extrabold text-slate-950 truncate">
                {isAr ? 'المستندات' : 'Documents'}
              </div>
            </div>
          </button>

          {/* Level 4 */}
          <button
            type="button"
            onClick={() => {
              if (passportDoc && qidDoc && photoDoc) setCurrentLevel(4);
            }}
            className={`flex flex-col sm:flex-row items-center sm:items-start gap-1.5 sm:gap-2.5 p-2 sm:p-2.5 rounded-[16px] sm:rounded-[20px] text-center sm:text-left rtl:sm:text-right cursor-pointer transition-all active:scale-[0.98] ${
              currentLevel === 4 ? 'bg-slate-100 font-black' : 'hover:bg-slate-50 font-bold'
            }`}
          >
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-[12px] sm:rounded-[14px] flex items-center justify-center text-xs font-black shrink-0 ${
                currentLevel >= 4 ? 'bg-slate-950 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              4
            </div>
            <div className="min-w-0">
              <div className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-wider truncate">
                {isAr ? 'مستوى 4' : 'Level 4'}
              </div>
              <div className="text-[11px] sm:text-xs font-extrabold text-slate-950 truncate">
                {isAr ? 'الدفع' : 'Payment'}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Selected Country Banner - Flag & Curvy Squircle */}
      <div className="bg-white border-2 border-slate-100 rounded-[26px] p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-[22px] bg-slate-50 border-2 border-slate-100 flex items-center justify-center text-4xl select-none shrink-0 shadow-2xs">
            {selectedCountry.flag}
          </div>
          <div>
            <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
              {isAr ? 'الدولة المحددة' : 'Selected Country'}
            </div>
            <h2 className="text-xl font-black text-slate-950">
              {isAr ? selectedCountry.nameAr : selectedCountry.nameEn}
            </h2>
            <div className="text-xs font-semibold text-slate-600 mt-0.5">
              {isAr ? selectedCountry.visaTypeAr : selectedCountry.visaTypeEn} •{' '}
              <span className="font-black text-slate-950">
                {isAr ? '1–3 أيام عمل' : '1–3 Business Days'}
              </span>
            </div>
          </div>
        </div>

        {currentLevel !== 1 && (
          <button
            type="button"
            onClick={() => setCurrentLevel(1)}
            className="px-4 py-2 rounded-[16px] bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black self-start sm:self-auto cursor-pointer transition-colors active:scale-[0.98]"
          >
            {isAr ? 'تغيير الدولة' : 'Change Country'}
          </button>
        )}
      </div>

      {/* Error Message Alert */}
      {errorMsg && (
        <div className="mb-6 p-4 rounded-[20px] bg-red-50 border-2 border-red-200 text-red-800 text-xs font-bold flex items-start gap-3 shadow-2xs">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
          <div className="leading-relaxed">{errorMsg}</div>
        </div>
      )}

      {/* LEVEL 1: Pick / Change Destination Country */}
      {currentLevel === 1 && (
        <div className="bg-white border-2 border-slate-100 rounded-[30px] p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-xl font-black text-slate-950 mb-1">
                {isAr ? 'المستوى 1: اختر دولة السفر' : 'Level 1: Select Your Destination Country'}
              </h3>
              <p className="text-xs text-slate-500 font-semibold">
                {isAr
                  ? `اختر من بين ${ALL_COUNTRIES.length} دولة متاحة للتأشيرات المعتمدة`
                  : `Choose from all ${ALL_COUNTRIES.length} verified countries`}
              </p>
            </div>

            <div className="w-full sm:w-64 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                placeholder={isAr ? 'ابحث عن دولة...' : 'Search country...'}
                className="w-full h-12 bg-slate-50 border-2 border-slate-200 rounded-[18px] pl-10 pr-3 rtl:pl-3 rtl:pr-10 text-xs font-bold text-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto pr-1 scrollbar-thin">
            {filteredDestinationCountries.map((c) => (
              <div
                key={c.code}
                onClick={() => {
                  setSelectedCountry(c);
                  setCurrentLevel(2);
                }}
                className={`p-4 rounded-[22px] border-2 transition-all cursor-pointer flex items-center justify-between gap-3 active:scale-[0.98] ${
                  selectedCountry.code === c.code
                    ? 'border-slate-950 bg-slate-100/80 font-black'
                    : 'border-slate-100 hover:border-slate-400 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl leading-none select-none">{c.flag}</span>
                  <div>
                    <div className="font-extrabold text-slate-950 text-xs">
                      {isAr ? c.nameAr : c.nameEn}
                    </div>
                    <div className="text-[10px] text-slate-500 font-semibold truncate max-w-[130px]">
                      {isAr ? c.visaTypeAr : c.visaTypeEn}
                    </div>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-black px-2.5 py-1 rounded-[12px] shrink-0 ${
                    selectedCountry.code === c.code
                      ? 'bg-slate-950 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {selectedCountry.code === c.code
                    ? isAr
                      ? 'محدد'
                      : 'Selected'
                    : isAr
                    ? 'اختيار'
                    : 'Select'}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={() => setCurrentLevel(2)}
              className="px-8 py-3 rounded-[20px] bg-slate-950 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-xs active:scale-[0.98]"
            >
              <span>{isAr ? 'متابعة إلى البيانات الشخصية' : 'Continue to Personal Details'}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}

      {/* LEVEL 2: Personal Information - Curvy Squircles Everywhere (NO SQUARES, NO PRICE NEAR AGE) */}
      {currentLevel === 2 && (
        <div className="bg-white border-2 border-slate-100 rounded-[30px] p-6 sm:p-8 shadow-xs">
          <div className="mb-6">
            <h3 className="text-xl font-black text-slate-950 mb-1">
              {isAr ? 'المستوى 2: البيانات الشخصية لمقدم الطلب' : 'Level 2: Personal Details'}
            </h3>
            <p className="text-xs text-slate-500 font-semibold">
              {isAr
                ? 'يرجى كتابة الاسم ورقم الهاتف بدقة مع رمز الدولة.'
                : 'All fields have uniform rounded curves and verified phone numbers.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Full Name - h-14 rounded-[22px] */}
            <div className="md:col-span-2">
              <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
                {isAr ? 'الاسم بالكامل (كما هو في جواز السفر) *' : 'Full Name (as in passport) *'}
              </label>
              <input
                type="text"
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                placeholder={isAr ? 'محمد أحمد العلي' : 'Johnathan Smith'}
                className="w-full h-14 bg-white border-2 border-slate-200 focus:border-slate-900 rounded-[22px] px-5 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none shadow-2xs transition-all"
                required
              />
            </div>

            {/* Searchable Phone Input with Country Code - Exactly h-14 */}
            <div className="md:col-span-2">
              <PhoneInputWithCountry
                lang={lang}
                selectedCountry={phoneCountry}
                onSelectCountry={(c) => setPhoneCountry(c)}
                phoneDigits={phoneDigits}
                onChangePhoneDigits={(d) => setPhoneDigits(d)}
                required
              />
            </div>

            {/* Age - Exact h-14 rounded-[22px] (NO PRICE DISPLAYED HERE AS ORDERED) */}
            <div>
              <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
                {isAr ? 'العمر (بالسنوات) *' : 'Age (in years) *'}
              </label>
              <input
                type="number"
                min="1"
                max="120"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder={isAr ? 'مثال: 28' : 'e.g. 28'}
                className="w-full h-14 bg-white border-2 border-slate-200 focus:border-slate-900 rounded-[22px] px-5 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none shadow-2xs transition-all"
                required
              />
            </div>

            {/* Email - Exact h-14 rounded-[22px] */}
            <div>
              <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
                {isAr ? 'البريد الإلكتروني (اختياري)' : 'Email Address (optional)'}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full h-14 bg-white border-2 border-slate-200 focus:border-slate-900 rounded-[22px] px-5 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none shadow-2xs transition-all"
              />
            </div>

            {/* Nationality - Custom Searchable Curvy Squircle (NO EMOJIS, ALPHABETICAL) */}
            <div>
              <NationalityDropdown
                label={isAr ? 'الجنسية *' : 'Nationality *'}
                value={nationalityItem ? nationalityItem.demonymEn : ''}
                onChange={(n) => setNationalityItem(n)}
                lang={lang}
                placeholder={isAr ? 'اختر الجنسية (مثال: مصري، سعودي، قطري...)' : 'Select Nationality'}
                required
              />
            </div>

            {/* Country of Residence ONLY - Custom Searchable Curvy Squircle (NO EMOJIS, ALPHABETICAL) */}
            <div>
              <CountryDropdown
                label={isAr ? 'دولة الإقامة الحالية (الدولة فقط) *' : 'Current Country of Residence *'}
                value={residenceCountry ? residenceCountry.code : ''}
                onChange={(c) => setResidenceCountry(c)}
                lang={lang}
                placeholder={isAr ? 'اختر دولة الإقامة (مثال: قطر، الكويت، الإمارات...)' : 'Select Country of Residence'}
                required
                hideEmoji={true}
              />
            </div>
          </div>

          {/* Stepper Buttons - Curvy Squircle */}
          <div className="mt-9 pt-6 border-t border-slate-100 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setCurrentLevel(1)}
              className="px-6 py-3 rounded-[20px] border-2 border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-black cursor-pointer transition-all active:scale-[0.98]"
            >
              {isAr ? 'السابق' : 'Previous'}
            </button>

            <button
              type="button"
              onClick={handleProceedToDocuments}
              className="px-8 py-3 rounded-[20px] bg-slate-950 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-xs active:scale-[0.98]"
            >
              <span>{isAr ? 'متابعة إلى رفع المستندات' : 'Continue to Upload Documents'}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}

      {/* LEVEL 3: Document Uploads - Curvy Squircle Dropzones */}
      {currentLevel === 3 && (
        <div className="bg-white border-2 border-slate-100 rounded-[30px] p-6 sm:p-8 shadow-xs">
          <div className="mb-6">
            <h3 className="text-xl font-black text-slate-950 mb-1">
              {isAr ? 'المستوى 3: رفع المستندات المطلوبة' : 'Level 3: Upload Required Documents'}
            </h3>
            <p className="text-xs text-slate-500 font-semibold">
              {isAr
                ? 'يرجى إرفاق صور واضحة لوثائق السفر الرسمية لتسريع إجراءات التدقيق والموافقة.'
                : 'Please upload clear photos or scans of your official travel documents.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* 1. Passport */}
            <div className="border-2 border-slate-200/80 rounded-[26px] p-5 bg-slate-50/70 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-black text-slate-950">
                    {isAr ? 'صورة جواز السفر *' : 'Passport Copy *'}
                  </span>
                  {passportDoc && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <p className="text-[11px] text-slate-500 font-medium mb-3">
                  {isAr ? 'صفحة البيانات الرئيسية واضحة' : 'Main data page with clear MRZ'}
                </p>

                {passportDoc ? (
                  <div className="relative mb-3">
                    <img
                      src={passportDoc}
                      alt="Passport"
                      className="w-full h-32 object-cover rounded-[18px] border border-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() => setPreviewDoc({ title: 'Passport', url: passportDoc })}
                      className="absolute top-2 right-2 p-1.5 rounded-[12px] bg-white/95 text-slate-900 shadow-xs cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="h-32 rounded-[20px] border-2 border-dashed border-slate-300 flex flex-col items-center justify-center p-3 text-center mb-3 bg-white">
                    <Upload className="w-6 h-6 text-slate-400 mb-1" />
                    <span className="text-[11px] font-bold text-slate-500">
                      {isAr ? 'انقر لاختيار ملف' : 'Click to select file'}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <input
                  type="file"
                  id="passport-input"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) =>
                    handleFileUpload(e.target.files?.[0], setPassportDoc, setPassportFileName)
                  }
                />
                <label
                  htmlFor="passport-input"
                  className="w-full py-2.5 px-3 rounded-[18px] bg-white border-2 border-slate-200 hover:border-slate-900 hover:bg-slate-50 text-slate-900 font-black text-xs text-center block cursor-pointer transition-all shadow-2xs active:scale-[0.98]"
                >
                  {passportDoc
                    ? isAr
                      ? 'تغيير الملف'
                      : 'Change File'
                    : isAr
                    ? 'رفع الجواز'
                    : 'Upload Passport'}
                </label>
              </div>
            </div>

            {/* 2. QID / National ID */}
            <div className="border-2 border-slate-200/80 rounded-[26px] p-5 bg-slate-50/70 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-black text-slate-950">
                    {isAr ? 'البطاقة الشخصية / الإقامة *' : 'QID / Residence Permit *'}
                  </span>
                  {qidDoc && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <p className="text-[11px] text-slate-500 font-medium mb-3">
                  {isAr ? 'الوجه الأمامي أو الخلفي' : 'Front or back of ID card'}
                </p>

                {qidDoc ? (
                  <div className="relative mb-3">
                    <img
                      src={qidDoc}
                      alt="QID"
                      className="w-full h-32 object-cover rounded-[18px] border border-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() => setPreviewDoc({ title: 'QID', url: qidDoc })}
                      className="absolute top-2 right-2 p-1.5 rounded-[12px] bg-white/95 text-slate-900 shadow-xs cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="h-32 rounded-[20px] border-2 border-dashed border-slate-300 flex flex-col items-center justify-center p-3 text-center mb-3 bg-white">
                    <Upload className="w-6 h-6 text-slate-400 mb-1" />
                    <span className="text-[11px] font-bold text-slate-500">
                      {isAr ? 'انقر لاختيار ملف' : 'Click to select file'}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <input
                  type="file"
                  id="qid-input"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) =>
                    handleFileUpload(e.target.files?.[0], setQidDoc, setQidFileName)
                  }
                />
                <label
                  htmlFor="qid-input"
                  className="w-full py-2.5 px-3 rounded-[18px] bg-white border-2 border-slate-200 hover:border-slate-900 hover:bg-slate-50 text-slate-900 font-black text-xs text-center block cursor-pointer transition-all shadow-2xs active:scale-[0.98]"
                >
                  {qidDoc
                    ? isAr
                      ? 'تغيير الصورة'
                      : 'Change Photo'
                    : isAr
                    ? 'رفع الهوية'
                    : 'Upload QID'}
                </label>
              </div>
            </div>

            {/* 3. Personal Portrait Photo */}
            <div className="border-2 border-slate-200/80 rounded-[26px] p-5 bg-slate-50/70 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-black text-slate-950">
                    {isAr ? 'الصورة الشخصية *' : 'Passport Portrait *'}
                  </span>
                  {photoDoc && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <p className="text-[11px] text-slate-500 font-medium mb-3">
                  {isAr ? 'خلفية بيضاء حديثة' : 'Recent photo with white background'}
                </p>

                {photoDoc ? (
                  <div className="relative mb-3">
                    <img
                      src={photoDoc}
                      alt="Photo"
                      className="w-full h-32 object-cover rounded-[18px] border border-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() => setPreviewDoc({ title: 'Photo', url: photoDoc })}
                      className="absolute top-2 right-2 p-1.5 rounded-[12px] bg-white/95 text-slate-900 shadow-xs cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="h-32 rounded-[20px] border-2 border-dashed border-slate-300 flex flex-col items-center justify-center p-3 text-center mb-3 bg-white">
                    <Upload className="w-6 h-6 text-slate-400 mb-1" />
                    <span className="text-[11px] font-bold text-slate-500">
                      {isAr ? 'انقر لاختيار ملف' : 'Click to select file'}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <input
                  type="file"
                  id="photo-input"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleFileUpload(e.target.files?.[0], setPhotoDoc, setPhotoFileName)
                  }
                />
                <label
                  htmlFor="photo-input"
                  className="w-full py-2.5 px-3 rounded-[18px] bg-white border-2 border-slate-200 hover:border-slate-900 hover:bg-slate-50 text-slate-900 font-black text-xs text-center block cursor-pointer transition-all shadow-2xs active:scale-[0.98]"
                >
                  {photoDoc
                    ? isAr
                      ? 'تغيير الصورة'
                      : 'Change Photo'
                    : isAr
                    ? 'رفع الصورة'
                    : 'Upload Portrait'}
                </label>
              </div>
            </div>
          </div>

          <div className="mt-9 pt-6 border-t border-slate-100 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setCurrentLevel(2)}
              className="px-6 py-3 rounded-[20px] border-2 border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-black cursor-pointer transition-all active:scale-[0.98]"
            >
              {isAr ? 'السابق' : 'Previous'}
            </button>

            <button
              type="button"
              onClick={handleProceedToPayment}
              className="px-8 py-3 rounded-[20px] bg-slate-950 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-xs active:scale-[0.98]"
            >
              <span>{isAr ? 'متابعة إلى الدفع وتأكيد الحجز' : 'Continue to Payment & Confirmation'}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}

      {/* LEVEL 4: Payment Confirmation - PROMINENT, BLENDED MODERN PRICE BOX (ONLY IN PAYMENT PART) */}
      {currentLevel === 4 && (
        <form onSubmit={handleSubmitOrder} className="bg-white border-2 border-slate-100 rounded-[30px] p-6 sm:p-8 shadow-xs">
          <div className="mb-6">
            <h3 className="text-xl font-black text-slate-950 mb-1">
              {isAr ? 'المستوى 4: تأكيد الدفع وإرسال الطلب' : 'Level 4: Payment & Application Confirmation'}
            </h3>
            <p className="text-xs text-slate-500 font-semibold">
              {isAr
                ? 'يرجى تحويل رسوم التأشيرة عبر خدمة فوران وإرفاق لقطة شاشة للإيصال للبدء فوراً.'
                : 'Please complete the visa fee payment via Fawran and upload your transfer confirmation screenshot.'}
            </p>
          </div>

          {/* TOTAL AMOUNT DUE BOX - BLENDS SEAMLESSLY WITH THE MODERN CURVY SQUIRCLE UI */}
          <div className="bg-white border-2 border-slate-200 rounded-[28px] p-6 sm:p-7 mb-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[12px] bg-slate-100 text-slate-700 text-[11px] font-black uppercase tracking-wider mb-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isAr ? 'بيان الرسوم الرسمية للتأشيرة' : 'Official Visa Processing Fee'}</span>
                </div>
                <div className="text-xs text-slate-500 font-semibold mb-1">
                  {isAr ? 'المبلغ الإجمالي المستحق للدفع' : 'Total Amount Due'}
                </div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-4xl sm:text-5xl font-black tracking-tight text-slate-950">
                    {priceQar}
                  </span>
                  <span className="text-xl font-black text-slate-900">QAR</span>
                  <span className="text-xs font-bold text-slate-400">
                    ({isAr ? `عمر المتقدم: ${age} سنة` : `Applicant Age: ${age} yrs`})
                  </span>
                </div>
              </div>

              <div className="self-start sm:self-auto bg-slate-50 border border-slate-200/80 rounded-[20px] px-4 py-3 text-right rtl:text-left">
                <div className="text-[11px] font-black text-slate-800">
                  {isAr ? 'شامل الرسوم الحكومية وتدقيق السفارة' : 'All Embassy & Processing Fees Included'}
                </div>
                <div className="text-[10px] font-bold text-emerald-700 mt-0.5">
                  {isAr ? 'ضمان القبول أو استرداد الرسوم 100%' : '100% Verified Quality Guarantee'}
                </div>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-900" />
                <span>{isAr ? 'المدة المعتمدة للإصدار:' : 'Standard Turnaround:'}</span>
                <span className="font-black text-slate-950">
                  {isAr ? '1–3 أيام عمل' : '1–3 Business Days'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                <FileCheck className="w-4 h-4" />
                <span>{isAr ? 'شهادة تأشيرة إلكترونية برمز QR' : 'Official QR-Certified e-Visa'}</span>
              </div>
            </div>
          </div>

          {/* Fawran Account Details Box - Curvy Squircle */}
          <div className="border-2 border-slate-200 rounded-[28px] p-6 sm:p-7 mb-6 bg-white shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-[16px] bg-slate-950 text-white flex items-center justify-center font-bold">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-black text-slate-950">
                    {isAr ? 'بيانات التحويل الفوري عبر فوران (Fawran)' : 'Fawran Instant Transfer Details'}
                  </div>
                  <div className="text-xs text-slate-500 font-semibold">
                    {isAr ? 'خدمة التحويل الفوري المعتمدة في قطر' : 'Instant national bank transfer in Qatar'}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-black px-3 py-1 rounded-[12px] bg-emerald-50 text-emerald-800 border border-emerald-200">
                {isAr ? 'دفع فوري' : 'Instant'}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50 rounded-[22px] border-2 border-slate-200/90">
                <div>
                  <div className="text-xs text-slate-500 font-bold">
                    {isAr ? 'رقم حساب فوران / المعرّف (Fawran Alias)' : 'Fawran Identifier / Alias'}
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-950 tracking-wider mt-0.5">
                    {COMPANY_DETAILS.fawranNumber}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyFawran}
                  className="self-start sm:self-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-[16px] bg-white border-2 border-slate-300 text-slate-900 hover:bg-slate-100 text-xs font-black transition-all cursor-pointer shadow-xs active:scale-[0.98]"
                >
                  {copiedFawran ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-slate-700" />
                      <span>{isAr ? 'نسخ الرقم' : 'Copy'}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-xs text-slate-600 flex justify-between px-2 pt-1 font-semibold">
                <span>{isAr ? 'اسم المستفيد المعتمد:' : 'Authorized Beneficiary:'}</span>
                <span className="font-black text-slate-950">{COMPANY_DETAILS.fawranBeneficiary}</span>
              </div>
            </div>
          </div>

          {/* Screenshot Upload for Fawran Payment */}
          <div className="border-2 border-slate-200/90 rounded-[28px] p-6 bg-slate-50/70 mb-8">
            <label className="block text-xs font-black text-slate-950 uppercase tracking-wide mb-1.5">
              {isAr
                ? 'إرفاق لقطة شاشة إيصال التحويل (مطلوب) *'
                : 'Attach Transfer Confirmation Screenshot (Required) *'}
            </label>
            <p className="text-xs text-slate-500 font-medium mb-3">
              {isAr
                ? 'بعد إتمام التحويل من تطبيق البنك الخاص بك، خذ لقطة شاشة للإيصال وارفعها هنا.'
                : 'After completing the transfer from your banking app, upload the screenshot here.'}
            </p>

            {paymentReceiptDoc ? (
              <div className="flex items-center justify-between p-4 bg-white border-2 border-slate-200 rounded-[20px]">
                <div className="flex items-center gap-3">
                  <img
                    src={paymentReceiptDoc}
                    alt="Receipt"
                    className="w-14 h-14 object-cover rounded-[16px] border border-slate-200"
                  />
                  <div>
                    <div className="text-xs font-black text-slate-950 truncate max-w-[200px]">
                      {paymentFileName || (isAr ? 'تم رفع إشعار الدفع' : 'Receipt uploaded')}
                    </div>
                    <div className="text-[11px] text-emerald-700 font-black flex items-center gap-1 mt-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isAr ? 'جاهز للإرسال' : 'Ready for submission'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewDoc({ title: 'Payment Receipt', url: paymentReceiptDoc })}
                    className="p-2 rounded-[14px] bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <label
                    htmlFor="payment-receipt-input"
                    className="px-3 py-1.5 rounded-[14px] bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer hover:bg-slate-50"
                  >
                    {isAr ? 'تغيير' : 'Change'}
                  </label>
                </div>
              </div>
            ) : (
              <div>
                <input
                  type="file"
                  id="payment-receipt-input"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleFileUpload(e.target.files?.[0], setPaymentReceiptDoc, setPaymentFileName)
                  }
                />
                <label
                  htmlFor="payment-receipt-input"
                  className="h-32 rounded-[22px] border-2 border-dashed border-slate-300 hover:border-slate-950 bg-white flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-colors"
                >
                  <Upload className="w-6 h-6 text-slate-400 mb-1.5" />
                  <span className="text-xs font-black text-slate-900">
                    {isAr ? 'انقر لرفع إشعار تحويل فوران' : 'Click to upload Fawran receipt'}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5">
                    PNG, JPG, Screenshot
                  </span>
                </label>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setCurrentLevel(3)}
              className="px-6 py-3 rounded-[20px] border-2 border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-black cursor-pointer transition-all active:scale-[0.98]"
            >
              {isAr ? 'السابق' : 'Previous'}
            </button>

            <button
              type="submit"
              disabled={isSubmitting || !paymentReceiptDoc}
              className={`px-9 py-3.5 rounded-[22px] text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md transition-all active:scale-[0.98] ${
                isSubmitting || !paymentReceiptDoc
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  : 'bg-slate-950 hover:bg-slate-800 text-white'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{isAr ? 'جاري إرسال الطلب...' : 'Submitting Order...'}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{isAr ? 'تأكيد وإرسال طلب التأشيرة' : 'Confirm & Submit Application'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Lightbox / Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="relative max-w-2xl w-full bg-white rounded-[26px] p-4">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <span className="text-sm font-black text-slate-900">{previewDoc.title}</span>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={previewDoc.url}
              alt="Preview"
              className="w-full max-h-[70vh] object-contain rounded-[18px]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
