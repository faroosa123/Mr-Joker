import React, { useState } from 'react';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { PhoneInputWithCountry } from './PhoneInputWithCountry';
import { CountryData, getCountryByCode } from '../data/countries';
import {
  Hotel,
  Calendar,
  Users,
  Building2,
  DollarSign,
  MessageSquare,
  Send,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Clock,
  Phone,
  Compass,
} from 'lucide-react';
import { playAudioNotification, sendBrowserNotification } from '../utils/notifications';

interface HotelBookingViewProps {
  lang: 'en' | 'ar';
  deviceId: string;
  onSuccess: (orderId: string) => void;
  onBack: () => void;
}

export const HotelBookingView: React.FC<HotelBookingViewProps> = ({
  lang,
  deviceId,
  onSuccess,
  onBack,
}) => {
  const isAr = lang === 'ar';

  const [fullName, setFullName] = useState('');
  const [phoneCountry, setPhoneCountry] = useState<CountryData>(() => getCountryByCode('QA'));
  const [phoneDigits, setPhoneDigits] = useState('');
  const [countryOfResidence, setCountryOfResidence] = useState('Qatar');
  const [destination, setDestination] = useState('');
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [numberOfRooms, setNumberOfRooms] = useState('1');
  const [numberOfGuests, setNumberOfGuests] = useState('2');
  const [hotelCategory, setHotelCategory] = useState('4_star');
  const [budget, setBudget] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [submittedOrderId, setSubmittedOrderId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim()) {
      setErrorMessage(isAr ? 'يرجى إدخال الاسم بالكامل.' : 'Please enter your full name.');
      return;
    }
    if (!phoneDigits.trim()) {
      setErrorMessage(isAr ? 'يرجى إدخال رقم الهاتف أو الواتساب للتواصل.' : 'Please enter your phone/WhatsApp number.');
      return;
    }
    if (!destination.trim()) {
      setErrorMessage(isAr ? 'يرجى تحديد وجهة السفر أو المدينة المطلوبة.' : 'Please specify the destination or city.');
      return;
    }
    if (!checkInDate) {
      setErrorMessage(isAr ? 'يرجى تحديد تاريخ الوصول.' : 'Please select your check-in date.');
      return;
    }
    if (!checkOutDate) {
      setErrorMessage(isAr ? 'يرجى تحديد تاريخ المغادرة.' : 'Please select your check-out date.');
      return;
    }

    const fullPhoneNumber = `${phoneCountry.dialCode} ${phoneDigits.trim()}`;

    setIsSubmitting(true);
    try {
      const orderPayload = {
        orderType: 'hotel',
        deviceId,
        applicantName: fullName.trim(),
        phone: fullPhoneNumber,
        phoneCountryCode: phoneCountry.code,
        countryOfResidence,
        destinationId: destination.trim(),
        destinationNameEn: destination.trim(),
        destinationNameAr: destination.trim(),
        destinationFlag: '🏨',
        entryTypeEn: `Hotel Booking (${hotelCategory.replace('_', ' ')})`,
        entryTypeAr: isAr ? 'طلب حجز فندقي مخصص' : 'Custom Hotel Reservation',
        checkInDate,
        checkOutDate,
        numberOfRooms: parseInt(numberOfRooms, 10) || 1,
        numberOfGuests: parseInt(numberOfGuests, 10) || 1,
        hotelCategory,
        budget: budget.trim(),
        customerNotes: customerNotes.trim(),
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, 'orders'), orderPayload);
      const newId = docRef.id;

      // Track locally
      try {
        const raw = localStorage.getItem('mrjoker_my_orders');
        const list = raw ? JSON.parse(raw) : [];
        if (!list.includes(newId)) {
          list.unshift(newId);
          localStorage.setItem('mrjoker_my_orders', JSON.stringify(list));
        }
      } catch {
        // Ignored
      }

      playAudioNotification('order');
      sendBrowserNotification(
        isAr ? 'تم استلام طلب الحجز الفندقي! 🏨' : 'Hotel Request Received! 🏨',
        isAr
          ? `تم تسجيل طلب حجز الفندق في (${destination}). سيتواصل معكم فريقنا قريباً بأفضل الأسعار.`
          : `Your hotel booking request for ${destination} was submitted. Our team will contact you with best rates.`
      );

      setSubmittedOrderId(newId);
      setSubmittedSuccess(true);
      setIsSubmitting(false);
    } catch (err) {
      console.error('Error submitting hotel booking:', err);
      setErrorMessage(
        isAr
          ? 'حدث خطأ أثناء إرسال الطلب. يرجى التحقق من الاتصال والمحاولة مجدداً.'
          : 'Failed to submit hotel request. Please check your connection and try again.'
      );
      setIsSubmitting(false);
    }
  };

  if (submittedSuccess && submittedOrderId) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white border-2 border-slate-100 rounded-[30px] p-8 sm:p-10 shadow-lg text-center">
          <div className="w-16 h-16 rounded-[22px] bg-emerald-500 text-white flex items-center justify-center mx-auto mb-5 shadow-sm">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <span className="text-xs font-black uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3.5 py-1.5 rounded-[12px] inline-block mb-3">
            {isAr ? 'تم استلام طلب الحجز الفندقي بنجاح' : 'Hotel Request Received Successfully'}
          </span>

          <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight mb-3">
            {isAr ? 'شكراً لثقتكم بمكتب مستر جوكر' : 'Thank You for Choosing Mr Joker'}
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed max-w-lg mx-auto mb-6">
            {isAr
              ? `تم تسجيل طلب حجز الفندق في (${destination}) برقم مرجعي مميز. سيقوم فريق الحجوزات بمكتبنا في إزدان مول بالتواصل معكم مباشرة عبر الواتساب أو الهاتف لتزويدكم بأفضل عروض وأسعار الفنادق المعتمدة.`
              : `Your hotel booking inquiry for (${destination}) has been registered. Our hospitality desk at Ezdan Mall will contact you via WhatsApp / phone shortly with exclusive rates.`}
          </p>

          <div className="bg-slate-50 border border-slate-200/90 rounded-[22px] p-4 max-w-sm mx-auto mb-8 text-xs font-bold text-slate-700">
            <div className="text-[11px] text-slate-400 uppercase tracking-widest mb-1">
              {isAr ? 'الرقم المرجعي للطلب' : 'Order Reference'}
            </div>
            <div className="font-mono text-sm font-black text-slate-950">{submittedOrderId}</div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onSuccess(submittedOrderId)}
              className="w-full sm:w-auto px-7 py-3.5 rounded-[22px] bg-slate-950 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider cursor-pointer transition-all shadow-xs active:scale-[0.98]"
            >
              {isAr ? 'متابعة حالة الطلب' : 'Track Booking Request'}
            </button>
            <button
              type="button"
              onClick={onBack}
              className="w-full sm:w-auto px-7 py-3.5 rounded-[22px] bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer transition-all active:scale-[0.98]"
            >
              {isAr ? 'العودة للرئيسية' : 'Return Home'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 md:py-12">
      {/* Back Header */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-600 hover:text-slate-950 mb-6 cursor-pointer transition-colors"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        <span>{isAr ? 'العودة لاختيار نوع الخدمة' : 'Back to Services'}</span>
      </button>

      {/* Main Form Container - Curvy Squircle [30px] */}
      <div className="bg-white border-2 border-slate-100 rounded-[30px] p-6 sm:p-8 shadow-xs">
        {/* Title Header */}
        <div className="border-b border-slate-100 pb-6 mb-7">
          <div className="flex items-center gap-2 text-xs font-black text-[#e2232b] uppercase tracking-widest mb-1.5">
            <Hotel className="w-4 h-4 text-[#e2232b]" />
            <span>{isAr ? 'خدمات الحجوزات الفندقية' : 'Hotel Booking Services'}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight mb-1">
            {isAr ? 'طلب حجز فندقي مخصص' : 'Hotel Booking Request'}
          </h1>
          <p className="text-xs text-slate-500 font-semibold leading-relaxed">
            {isAr
              ? 'املأ التفاصيل أدناه وسيقوم فريق مستر جوكر في إزدان مول بالتواصل معك بأفضل عروض وأسعار الفنادق الحصرية.'
              : 'Fill in the details below and the Mr Joker team will contact you with the best hotel offers.'}
          </p>
        </div>

        {errorMessage && (
          <div className="p-4 bg-red-50 border-2 border-red-200 rounded-[20px] text-xs font-bold text-red-800 mb-6">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name - Identical to Visa Form: h-14 bg-white border-2 border-slate-200 focus:border-slate-900 rounded-[22px] px-5 */}
          <div>
            <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
              {isAr ? 'الاسم بالكامل (كما هو في جواز السفر) *' : 'Full Name (as in passport) *'}
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={isAr ? 'محمد أحمد العلي' : 'Johnathan Smith'}
              className="w-full h-14 bg-white border-2 border-slate-200 focus:border-slate-900 rounded-[22px] px-5 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none shadow-2xs transition-all"
              required
            />
          </div>

          {/* Searchable Phone Input with Country Code - Identical to Visa Form */}
          <div>
            <PhoneInputWithCountry
              lang={lang}
              selectedCountry={phoneCountry}
              onSelectCountry={(c) => setPhoneCountry(c)}
              phoneDigits={phoneDigits}
              onChangePhoneDigits={(d) => setPhoneDigits(d)}
              required
            />
          </div>

          {/* Country of Residence - Curvy Squircle [22px] */}
          <div>
            <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
              {isAr ? 'دولة الإقامة الحالية' : 'Current Country of Residence'}
              <span className="text-slate-400 font-normal ml-1">
                {isAr ? ' (اختياري)' : ' (Optional – determines your follow-up agent)'}
              </span>
            </label>
            <select
              value={countryOfResidence}
              onChange={(e) => setCountryOfResidence(e.target.value)}
              className="w-full h-14 bg-white border-2 border-slate-200 focus:border-slate-900 rounded-[22px] px-5 text-sm font-semibold text-slate-900 focus:outline-none shadow-2xs transition-all cursor-pointer"
            >
              <option value="Qatar">{isAr ? 'قطر' : 'Qatar'}</option>
              <option value="Saudi Arabia">{isAr ? 'المملكة العربية السعودية' : 'Saudi Arabia'}</option>
              <option value="United Arab Emirates">{isAr ? 'الإمارات العربية المتحدة' : 'United Arab Emirates'}</option>
              <option value="Kuwait">{isAr ? 'الكويت' : 'Kuwait'}</option>
              <option value="Bahrain">{isAr ? 'البحرين' : 'Bahrain'}</option>
              <option value="Oman">{isAr ? 'عُمان' : 'Oman'}</option>
              <option value="United Kingdom">{isAr ? 'المملكة المتحدة' : 'United Kingdom'}</option>
              <option value="Other">{isAr ? 'دولة أخرى' : 'Other'}</option>
            </select>
          </div>

          {/* Destination - Curvy Squircle [22px] */}
          <div>
            <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
              {isAr ? 'وجهة السفر أو المدينة المطلوبة *' : 'Destination *'}
            </label>
            <div className="relative">
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder={isAr ? 'مثال: دبي، لندن، باريس، مكة المكرمة، إسطنبول...' : 'e.g. Dubai, London, Paris, Makkah, Istanbul...'}
                className="w-full h-14 bg-white border-2 border-slate-200 focus:border-slate-900 rounded-[22px] px-5 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none shadow-2xs transition-all"
                required
              />
              <Compass className="w-5 h-5 text-slate-400 absolute right-5 rtl:right-auto rtl:left-5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Dates: Check-in and Check-out - Curvy Squircles [22px] */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
                {isAr ? 'تاريخ الوصول *' : 'Check-in date *'}
              </label>
              <input
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                className="w-full h-14 bg-white border-2 border-slate-200 focus:border-slate-900 rounded-[22px] px-5 text-sm font-semibold text-slate-900 focus:outline-none shadow-2xs transition-all cursor-pointer"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
                {isAr ? 'تاريخ المغادرة *' : 'Check-out date *'}
              </label>
              <input
                type="date"
                value={checkOutDate}
                min={checkInDate || undefined}
                onChange={(e) => setCheckOutDate(e.target.value)}
                className="w-full h-14 bg-white border-2 border-slate-200 focus:border-slate-900 rounded-[22px] px-5 text-sm font-semibold text-slate-900 focus:outline-none shadow-2xs transition-all cursor-pointer"
                required
              />
            </div>
          </div>

          {/* Rooms and Guests - Curvy Squircles [22px] */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
                {isAr ? 'عدد الغرف المطلوبة *' : 'Number of rooms *'}
              </label>
              <select
                value={numberOfRooms}
                onChange={(e) => setNumberOfRooms(e.target.value)}
                className="w-full h-14 bg-white border-2 border-slate-200 focus:border-slate-900 rounded-[22px] px-5 text-sm font-semibold text-slate-900 focus:outline-none shadow-2xs transition-all cursor-pointer"
              >
                <option value="1">{isAr ? '1 غرفة' : '1 Room'}</option>
                <option value="2">{isAr ? '2 غرف' : '2 Rooms'}</option>
                <option value="3">{isAr ? '3 غرف' : '3 Rooms'}</option>
                <option value="4">{isAr ? '4 غرف' : '4 Rooms'}</option>
                <option value="5+">{isAr ? '5 غرف أو أكثر' : '5+ Rooms'}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
                {isAr ? 'عدد النزلاء والضيوف *' : 'Number of guests *'}
              </label>
              <select
                value={numberOfGuests}
                onChange={(e) => setNumberOfGuests(e.target.value)}
                className="w-full h-14 bg-white border-2 border-slate-200 focus:border-slate-900 rounded-[22px] px-5 text-sm font-semibold text-slate-900 focus:outline-none shadow-2xs transition-all cursor-pointer"
              >
                <option value="1">{isAr ? 'شخص واحد (فردي)' : '1 Guest (Solo)'}</option>
                <option value="2">{isAr ? 'شخصين (زوجي)' : '2 Guests (Double)'}</option>
                <option value="3">{isAr ? '3 أشخاص' : '3 Guests'}</option>
                <option value="4">{isAr ? '4 أشخاص (عائلة)' : '4 Guests (Family)'}</option>
                <option value="5">{isAr ? '5 أشخاص' : '5 Guests'}</option>
                <option value="6+">{isAr ? 'مجموعة أو عائلة كبيرة' : '6+ Guests (Group)'}</option>
              </select>
            </div>
          </div>

          {/* Hotel Category - Curvy Squircle [22px] */}
          <div>
            <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
              {isAr ? 'تصنيف الفندق المفضل *' : 'Hotel category *'}
            </label>
            <select
              value={hotelCategory}
              onChange={(e) => setHotelCategory(e.target.value)}
              className="w-full h-14 bg-white border-2 border-slate-200 focus:border-slate-900 rounded-[22px] px-5 text-sm font-semibold text-slate-900 focus:outline-none shadow-2xs transition-all cursor-pointer"
            >
              <option value="5_star">{isAr ? 'فندق 5 نجوم فاخر' : '5-Star Luxury Hotel'}</option>
              <option value="4_star">{isAr ? 'فندق 4 نجوم مميز' : '4-Star Premium Hotel'}</option>
              <option value="3_star">{isAr ? 'فندق 3 نجوم اقتصادي' : '3-Star Standard / Economy'}</option>
              <option value="resort">{isAr ? 'منتجع سياحي أو شاطئي' : 'Beach / Holiday Resort'}</option>
              <option value="hotel_apartment">{isAr ? 'شقق فندقية عائلية' : 'Serviced Hotel Apartments'}</option>
            </select>
          </div>

          {/* Budget - Curvy Squircle [22px] */}
          <div>
            <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
              {isAr ? 'الميزانية التقريبية' : 'Budget'}
              <span className="text-slate-400 font-normal ml-1">
                {isAr ? ' (اختياري)' : ' (Optional - approximate budget)'}
              </span>
            </label>
            <input
              type="text"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder={isAr ? 'مثال: 500 - 1000 ريال قطري لليلة' : 'e.g. 500 - 1000 QAR per night'}
              className="w-full h-14 bg-white border-2 border-slate-200 focus:border-slate-900 rounded-[22px] px-5 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none shadow-2xs transition-all"
            />
          </div>

          {/* Customer notes - Curvy Squircle [22px] */}
          <div>
            <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
              {isAr ? 'ملاحظات وتفضيلات إضافية' : 'Customer notes'}
            </label>
            <textarea
              value={customerNotes}
              rows={4}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder={
                isAr
                  ? 'أية طلبات خاصة (إطلالة على البحر، سرير مزدوج، شامل الإفطار، قرب من الحرم أو المركز، إلخ)...'
                  : 'Any additional notes or preferences (sea view, breakfast included, near city center / Haram, etc.)...'
              }
              className="w-full bg-white border-2 border-slate-200 focus:border-slate-900 rounded-[22px] p-5 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none shadow-2xs transition-all"
            />
          </div>

          {/* Submit Action Button - Curvy Squircle [22px], matching primary CTA */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-14 bg-slate-950 hover:bg-slate-800 disabled:bg-slate-300 text-white rounded-[22px] font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 cursor-pointer transition-all shadow-md active:scale-[0.99]"
            >
              {isSubmitting ? (
                <span>{isAr ? 'جاري إرسال الطلب...' : 'Submitting Request...'}</span>
              ) : (
                <>
                  <Send className="w-4 h-4 rtl:rotate-180" />
                  <span>{isAr ? 'إرسال طلب الحجز الفندقي' : 'Submit request'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
