import React, { useState, useEffect, useRef } from 'react';
import { db } from '../lib/firebase';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
} from 'firebase/firestore';
import {
  Lock,
  ArrowLeft,
  Search,
  CheckCircle2,
  Clock,
  Send,
  Eye,
  X,
  Upload,
  Download,
  AlertCircle,
  FileCheck,
  ShieldCheck,
  RefreshCw,
  LogOut,
  ChevronDown,
  FileText,
  Phone,
  Hotel,
  Calendar,
} from 'lucide-react';
import {
  compressImageToDataUrl,
  playAudioNotification,
  sendBrowserNotification,
} from '../utils/notifications';
import { formatNationality } from '../data/nationalities';
import { ALL_COUNTRIES } from '../data/countries';

interface StaffPortalViewProps {
  lang: 'en' | 'ar';
  onExit: () => void;
}

export const StaffPortalView: React.FC<StaffPortalViewProps> = ({ lang, onExit }) => {
  const isAr = lang === 'ar';

  const [passcode, setPasscode] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('mrjoker_staff_authed') === 'true';
    } catch {
      return false;
    }
  });
  const [loginError, setLoginError] = useState<string | null>(null);

  // Smooth Switcher between Visas and Hotels only (NO "all")
  const [staffServiceType, setStaffServiceType] = useState<'visas' | 'hotels'>('visas');

  // Orders from Firestore
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'processing' | 'approved'>('all');
  const [hideIssued, setHideIssued] = useState(false);
  const [expandedDocs, setExpandedDocs] = useState<Record<string, boolean>>({});

  const toggleDocs = (orderId: string) => {
    setExpandedDocs((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  // Lightbox
  const [activeLightbox, setActiveLightbox] = useState<{ title: string; url: string } | null>(null);

  // Send Visa Modal state
  const [issuingOrder, setIssuingOrder] = useState<any | null>(null);
  const [visaNumberInput, setVisaNumberInput] = useState('');
  const [staffNoteInput, setStaffNoteInput] = useState('');
  const [attachedVisaDoc, setAttachedVisaDoc] = useState<string | null>(null);
  const [attachedFileName, setAttachedFileName] = useState('');
  const [issueError, setIssueError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  // Track previous count for real-time notifications
  const initialLoadRef = useRef(true);
  const previousOrderCountRef = useRef(0);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === 'mrjokerad1') {
      setIsAuthenticated(true);
      setLoginError(null);
      try {
        sessionStorage.setItem('mrjoker_staff_authed', 'true');
      } catch {
        // Ignored
      }
    } else {
      setLoginError(
        isAr
          ? 'رمز المرور غير صحيح. الوصول مقتصر على موظفي المكتب المصرح لهم.'
          : 'Incorrect passcode. Authorized staff access only.'
      );
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem('mrjoker_staff_authed');
    } catch {
      // Ignored
    }
    onExit();
  };

  // Real-time Firestore sync for all orders
  useEffect(() => {
    if (!isAuthenticated) return;

    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() });
        });

        // Trigger real-time alert and chime if new orders arrived
        if (!initialLoadRef.current && list.length > previousOrderCountRef.current) {
          playAudioNotification('order');
          const newest = list[0];
          sendBrowserNotification(
            newest.orderType === 'hotel'
              ? (isAr ? 'طلب حجز فندق جديد! 🏨' : 'New Hotel Booking Request! 🏨')
              : (isAr ? 'طلب تأشيرة جديد مستلم! ⚡' : 'New Visa Order Received! ⚡'),
            `${newest.applicantName} - ${newest.destinationNameEn || 'Order'}`
          );
        }

        initialLoadRef.current = false;
        previousOrderCountRef.current = list.length;
        setOrders(list);
        setLoading(false);
      },
      (err) => {
        console.error('Staff orders listener error:', err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isAuthenticated, isAr]);

  // Update order status to 'processing'
  const handleMarkProcessing = async (orderId: string) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, {
        status: 'processing',
        updatedAt: new Date().toISOString(),
      });
      playAudioNotification('visa');
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  // Open Issue / Fulfillment modal
  const handleOpenIssueModal = (order: any) => {
    setIssuingOrder(order);
    setVisaNumberInput(order.visaNumber || order.hotelConfirmationNumber || '');
    setStaffNoteInput(order.staffNotes || '');
    setAttachedVisaDoc(order.visaDoc || order.hotelOfferDoc || null);
    setAttachedFileName(order.visaDoc || order.hotelOfferDoc ? (isAr ? 'الوثيقة المرفقة' : 'Official Document') : '');
    setIssueError(null);
  };

  // Confirm sending visa / confirmation
  const handleConfirmSendVisa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issuingOrder) return;

    const isHotel = issuingOrder.orderType === 'hotel';

    if (!visaNumberInput.trim()) {
      setIssueError(
        isHotel
          ? isAr
            ? 'يرجى إدخال رقم تأكيد الحجز الفندقي أو الرمز المرجعي.'
            : 'Please enter the hotel booking confirmation number.'
          : isAr
          ? 'يرجى إدخال رقم التأشيرة الصادرة من السفارة أو النظام.'
          : 'Please enter the official visa number.'
      );
      return;
    }

    if (!isHotel && !attachedVisaDoc) {
      setIssueError(
        isAr
          ? 'إرفاق ملف التأشيرة إلزامي لإتمام الإصدار.'
          : 'Visa document upload is required to issue the visa.'
      );
      return;
    }

    setIssueError(null);
    setIsSending(true);
    try {
      const orderRef = doc(db, 'orders', issuingOrder.id);
      const updatePayload: any = {
        status: 'approved',
        staffNotes: staffNoteInput.trim(),
        updatedAt: new Date().toISOString(),
      };

      if (isHotel) {
        updatePayload.hotelConfirmationNumber = visaNumberInput.trim();
        if (attachedVisaDoc) updatePayload.hotelOfferDoc = attachedVisaDoc;
      } else {
        updatePayload.visaNumber = visaNumberInput.trim();
        updatePayload.visaDoc = attachedVisaDoc;
      }

      await updateDoc(orderRef, updatePayload);

      playAudioNotification('visa');
      sendBrowserNotification(
        isHotel
          ? (isAr ? 'تم إرسال تأكيد الحجز للعميل! ✅' : 'Hotel Confirmation Sent! ✅')
          : (isAr ? 'تم إرسال التأشيرة للعميل! ✅' : 'Visa Sent to Customer! ✅'),
        `#${visaNumberInput.trim()} - ${issuingOrder.applicantName}`
      );

      setIsSending(false);
      setIssuingOrder(null);
    } catch (err) {
      console.error('Error issuing order:', err);
      setIssueError(isAr ? 'حدث خطأ أثناء حفظ البيانات.' : 'Error saving fulfillment document.');
      setIsSending(false);
    }
  };

  // Filtered orders: only visas OR only hotels
  const filteredOrders = orders.filter((o) => {
    const isHotel = o.orderType === 'hotel';
    if (staffServiceType === 'visas' && isHotel) return false;
    if (staffServiceType === 'hotels' && !isHotel) return false;

    if (hideIssued && o.status === 'approved') return false;
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    const term = searchTerm.trim().toLowerCase();
    if (!term) return matchesStatus;

    return (
      matchesStatus &&
      (o.id.toLowerCase().includes(term) ||
        (o.applicantName && o.applicantName.toLowerCase().includes(term)) ||
        (o.phone && o.phone.toLowerCase().includes(term)) ||
        (o.destinationNameEn && o.destinationNameEn.toLowerCase().includes(term)) ||
        (o.destinationNameAr && o.destinationNameAr.includes(term)) ||
        (o.destinationId && o.destinationId.toLowerCase().includes(term)))
    );
  });

  const countVisas = orders.filter((o) => o.orderType !== 'hotel').length;
  const countHotels = orders.filter((o) => o.orderType === 'hotel').length;

  const currentCategoryOrders = orders.filter((o) =>
    staffServiceType === 'visas' ? o.orderType !== 'hotel' : o.orderType === 'hotel'
  );

  const countTotalCategory = currentCategoryOrders.length;
  const countPending = currentCategoryOrders.filter((o) => o.status === 'pending').length;
  const countProcessing = currentCategoryOrders.filter((o) => o.status === 'processing').length;
  const countApproved = currentCategoryOrders.filter((o) => o.status === 'approved').length;

  // Unauthenticated screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border-2 border-slate-100 rounded-[32px] p-7 sm:p-9 shadow-xl text-slate-900">
          <div className="text-center mb-7">
            <div className="w-14 h-14 rounded-[20px] bg-slate-950 text-white flex items-center justify-center mx-auto mb-3 shadow-xs">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-slate-950 tracking-tight">
              {isAr ? 'بوابة موظفي مستر جوكر' : 'Mr Joker Staff Console'}
            </h1>
            <p className="text-xs text-slate-500 font-semibold mt-1">
              {isAr
                ? 'إزدان مول الغرافة — إدارة وتدقيق طلبات التأشيرات والفنادق'
                : 'Ezdan Mall Al Gharafa — Visa & Hotel Operations Management'}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
                {isAr ? 'رمز المرور السري' : 'Staff Access Passcode'}
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="••••••••"
                className="w-full h-13 bg-slate-50 border-2 border-slate-200 focus:border-slate-950 rounded-[18px] px-4 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none shadow-xs"
                autoFocus
              />
            </div>

            {loginError && (
              <div className="p-3.5 rounded-[14px] bg-red-50 border-2 border-red-200 text-red-800 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full h-13 rounded-[18px] bg-slate-950 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs active:scale-[0.98]"
            >
              {isAr ? 'دخول لوحة العمليات' : 'Sign in to Console'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Top Bar - Clean & Minimal Toolbar with Smooth Visas vs Hotels Switcher in the Middle */}
      <div className="bg-white border-b border-slate-100 sticky top-16 sm:top-20 z-30 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Live Operations indicator */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-black text-slate-800 uppercase tracking-wider hidden sm:inline">
              {isAr ? 'العمليات المباشرة' : 'Live Operations'}
            </span>
          </div>

          {/* MIDDLE: Smooth, Ultra-Fast Visas vs Hotels Switcher (NO "all", NO lag) */}
          <div className="relative flex items-center p-1 bg-slate-100 border border-slate-200 rounded-[20px] text-xs font-black shadow-inner">
            {/* Smooth animated sliding background pill */}
            <div
              className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-[16px] shadow-xs transition-all duration-300 ease-out pointer-events-none ${
                staffServiceType === 'visas'
                  ? 'left-1 rtl:left-auto rtl:right-1 bg-slate-950'
                  : 'left-[calc(50%+2px)] rtl:left-auto rtl:right-[calc(50%+2px)] bg-[#e2232b]'
              }`}
            />

            {/* Visas Tab */}
            <button
              type="button"
              onClick={() => setStaffServiceType('visas')}
              className={`relative z-10 flex items-center justify-center gap-2 px-4 sm:px-6 py-2 rounded-[16px] cursor-pointer transition-colors duration-200 min-w-[110px] sm:min-w-[130px] active:scale-[0.98] ${
                staffServiceType === 'visas' ? 'text-white' : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <FileCheck className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'تأشيرات' : 'Visas'}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold transition-colors ${
                staffServiceType === 'visas' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {countVisas}
              </span>
            </button>

            {/* Hotels Tab */}
            <button
              type="button"
              onClick={() => setStaffServiceType('hotels')}
              className={`relative z-10 flex items-center justify-center gap-2 px-4 sm:px-6 py-2 rounded-[16px] cursor-pointer transition-colors duration-200 min-w-[110px] sm:min-w-[130px] active:scale-[0.98] ${
                staffServiceType === 'hotels' ? 'text-white' : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <Hotel className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'فنادق' : 'Hotels'}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold transition-colors ${
                staffServiceType === 'hotels' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {countHotels}
              </span>
            </button>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-[14px] border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold cursor-pointer transition-all active:scale-[0.98]"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span className="hidden sm:inline">{isAr ? 'الموقع' : 'Site'}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-[14px] bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold cursor-pointer transition-all border border-red-200 active:scale-[0.98]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? 'خروج' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="bg-white border-2 border-slate-100 rounded-[24px] p-4 sm:p-5 shadow-xs">
            <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1">
              {staffServiceType === 'visas'
                ? isAr
                  ? 'إجمالي طلبات التأشيرات'
                  : 'Total Visa Orders'
                : isAr
                ? 'إجمالي طلبات الفنادق'
                : 'Total Hotel Requests'}
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-950">{countTotalCategory}</div>
          </div>

          <div className="bg-white border-2 border-slate-100 rounded-[24px] p-4 sm:p-5 shadow-xs">
            <div className="text-[11px] font-black text-amber-600 uppercase tracking-widest mb-1">
              {isAr ? 'بانتظار التحقق والمراجعة' : 'Pending Review'}
            </div>
            <div className="text-2xl sm:text-3xl font-black text-amber-600">{countPending}</div>
          </div>

          <div className="bg-white border-2 border-slate-100 rounded-[24px] p-4 sm:p-5 shadow-xs">
            <div className="text-[11px] font-black text-blue-600 uppercase tracking-widest mb-1">
              {isAr ? 'قيد الإجراء والمتابعة' : 'In Processing'}
            </div>
            <div className="text-2xl sm:text-3xl font-black text-blue-600">{countProcessing}</div>
          </div>

          <div className="bg-white border-2 border-slate-100 rounded-[24px] p-4 sm:p-5 shadow-xs">
            <div className="text-[11px] font-black text-emerald-600 uppercase tracking-widest mb-1">
              {isAr ? 'تم الإصدار والتأكيد' : 'Completed / Issued'}
            </div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-600">{countApproved}</div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white border-2 border-slate-100 rounded-[24px] p-4 mb-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
              {[
                { id: 'all', labelEn: 'All', labelAr: 'الكل' },
                { id: 'pending', labelEn: 'Pending Review', labelAr: 'قيد المراجعة' },
                { id: 'processing', labelEn: 'In Processing', labelAr: 'قيد الإجراء' },
                { id: 'approved', labelEn: 'Issued & Sent', labelAr: 'تم الإصدار' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id as any)}
                  className={`px-3.5 py-2 rounded-[14px] text-xs font-black cursor-pointer whitespace-nowrap transition-all active:scale-[0.98] ${
                    statusFilter === f.id
                      ? 'bg-slate-950 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {isAr ? f.labelAr : f.labelEn}
                </button>
              ))}
            </div>

            {/* Checkbox: Hide / Show Issued */}
            <label className="flex items-center gap-2 cursor-pointer select-none px-3.5 py-2 rounded-[14px] bg-slate-100 hover:bg-slate-200/80 border border-slate-200/70 transition-all text-xs font-bold text-slate-800 shrink-0">
              <input
                type="checkbox"
                checked={hideIssued}
                onChange={(e) => setHideIssued(e.target.checked)}
                className="w-4 h-4 rounded text-slate-950 accent-slate-950 focus:ring-0 cursor-pointer"
              />
              <span>{isAr ? 'إخفاء المكتملة' : 'Hide Completed'}</span>
              {countApproved > 0 && (
                <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {countApproved}
                </span>
              )}
            </label>
          </div>

          <div className="w-full lg:w-80 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isAr ? 'بحث بالاسم، رقم الهاتف، أو الوجهة...' : 'Search applicant, phone, or destination...'}
              className="w-full h-11 bg-slate-50 border-2 border-slate-200 rounded-[16px] pl-10 pr-4 rtl:pl-4 rtl:pr-10 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 shadow-2xs"
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-16">
            <RefreshCw className="w-6 h-6 text-slate-400 animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500 font-semibold">
              {isAr ? 'جارِ مزامنة الطلبات من قاعدة البيانات...' : 'Syncing orders from database...'}
            </p>
          </div>
        )}

        {!loading && filteredOrders.length === 0 && (
          <div className="bg-white border-2 border-slate-100 rounded-[28px] p-12 text-center shadow-xs">
            <FileCheck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-extrabold text-slate-800">
              {isAr ? 'لا توجد طلبات مطابقة للمعايير' : 'No Orders Found'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {isAr
                ? 'أي طلب يقدمه العميل سيظهر هنا تلقائياً مع تنبيه صوتي فوري.'
                : 'New client submissions will appear here live with instant alerts.'}
            </p>
          </div>
        )}

        {!loading && filteredOrders.length > 0 && (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const isHotel = order.orderType === 'hotel';
              const isApproved = order.status === 'approved';
              const isProcessing = order.status === 'processing';
              const isPending = order.status === 'pending';
              const isDocsOpen = !!expandedDocs[order.id];

              const destName = isAr
                ? order.destinationNameAr ||
                  ALL_COUNTRIES.find(
                    (c) =>
                      c.code === order.destinationId ||
                      c.nameEn === order.destinationNameEn
                  )?.nameAr ||
                  order.destinationNameEn
                : order.destinationNameEn;

              return (
                <div
                  key={order.id}
                  className="bg-white border-2 border-slate-100 hover:border-slate-200/90 rounded-[24px] p-4 sm:p-5 shadow-xs transition-all"
                >
                  {/* Order Header: Country Flag / Hotel Icon + Type Badge + Applicant + Status */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Service Indicator Badge */}
                      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[14px] border shrink-0 shadow-2xs ${
                        isHotel
                          ? 'bg-red-50 border-red-200 text-[#e2232b]'
                          : 'bg-slate-100 border-slate-200 text-slate-900'
                      }`}>
                        <span className="text-lg leading-none select-none">
                          {order.destinationFlag || (isHotel ? '🏨' : '🌍')}
                        </span>
                        <span className="font-bold text-xs tracking-wider">
                          {isHotel ? (isAr ? 'فندق' : 'HOTEL') : (isAr ? 'تأشيرة' : 'VISA')}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs font-mono font-bold text-slate-400">
                            #{order.id.slice(0, 8).toUpperCase()}
                          </span>
                          <span className="text-xs text-slate-300">•</span>
                          <span className="text-xs text-slate-500 font-semibold truncate">
                            {order.createdAt
                              ? new Date(order.createdAt).toLocaleDateString(isAr ? 'ar-QA' : 'en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : ''}
                          </span>
                        </div>
                        <h3 className="text-base sm:text-lg font-black text-slate-950 truncate">
                          {order.applicantName}{' '}
                          <span className="text-slate-600 font-bold text-sm sm:text-base">
                            — {destName}
                          </span>
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
                      {!isHotel && (
                        <div className="text-right rtl:text-left mr-1 rtl:mr-0 rtl:ml-1">
                          <span className="text-sm sm:text-base font-black text-slate-950">
                            {order.priceQar || 600} {isAr ? 'ر.ق' : 'QAR'}
                          </span>
                        </div>
                      )}

                      {isApproved && (
                        <span className="px-3 py-1 rounded-[12px] bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isHotel ? (isAr ? 'تم تأكيد الحجز' : 'Confirmed') : (isAr ? 'تم الإصدار' : 'Issued')}</span>
                        </span>
                      )}
                      {isProcessing && (
                        <span className="px-3 py-1 rounded-[12px] bg-blue-50 text-blue-800 border border-blue-200 text-xs font-black inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{isAr ? 'قيد المعالجة' : 'Processing'}</span>
                        </span>
                      )}
                      {isPending && (
                        <span className="px-3 py-1 rounded-[12px] bg-amber-50 text-amber-800 border border-amber-200 text-xs font-black inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{isAr ? 'بانتظار المتابعة' : 'Pending'}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Details Row */}
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 py-2.5 text-xs">
                    {/* Phone / WhatsApp */}
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[10px] bg-slate-50 border border-slate-200/80 text-slate-700 shadow-2xs">
                      <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                      <a href={`tel:${order.phone}`} className="font-bold text-slate-900 hover:underline font-mono text-[11px]" dir="ltr">
                        {order.phone}
                      </a>
                    </div>

                    {isHotel ? (
                      <>
                        {/* Dates */}
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[10px] bg-slate-50 border border-slate-200/80 text-slate-700 shadow-2xs">
                          <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="font-bold text-slate-900 text-[11px]" dir="ltr">
                            {order.checkInDate} ➔ {order.checkOutDate}
                          </span>
                        </div>

                        {/* Rooms & Guests */}
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-slate-50 border border-slate-200/80 text-slate-700 shadow-2xs">
                          <span className="text-[10px] font-bold text-slate-400">{isAr ? 'الغرف والضيوف:' : 'Rooms/Guests:'}</span>
                          <span className="font-black text-slate-900 text-[11px]">
                            {order.numberOfRooms || 1} {isAr ? 'غرفة' : 'R'} • {order.numberOfGuests || 2} {isAr ? 'نزيل' : 'G'}
                          </span>
                        </div>

                        {/* Category */}
                        {order.hotelCategory && (
                          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-red-50 border border-red-200 text-red-950 shadow-2xs">
                            <span className="font-bold text-[11px]">
                              {order.hotelCategory === '5_star'
                                ? (isAr ? '5 نجوم فاخر' : '5-Star Luxury')
                                : order.hotelCategory === '4_star'
                                ? (isAr ? '4 نجوم مميز' : '4-Star Premium')
                                : order.hotelCategory === '3_star'
                                ? (isAr ? '3 نجوم اقتصادي' : '3-Star Economy')
                                : order.hotelCategory === 'resort'
                                ? (isAr ? 'منتجع سياحي' : 'Resort')
                                : (isAr ? 'شقق فندقية' : 'Hotel Apartments')}
                            </span>
                          </div>
                        )}

                        {/* Budget */}
                        {order.budget && (
                          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-slate-50 border border-slate-200/80 text-slate-700 shadow-2xs">
                            <span className="text-[10px] font-bold text-slate-400">{isAr ? 'الميزانية:' : 'Budget:'}</span>
                            <span className="font-bold text-slate-900 text-[11px]">{order.budget}</span>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        {/* Age */}
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-slate-50 border border-slate-200/80 text-slate-700 shadow-2xs">
                          <span className="text-[10px] font-bold text-slate-400">{isAr ? 'العمر:' : 'Age:'}</span>
                          <span className="font-black text-slate-900 text-[11px]">{order.age} {isAr ? 'سنة' : 'yrs'}</span>
                        </div>

                        {/* Nationality */}
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-slate-50 border border-slate-200/80 text-slate-700 shadow-2xs">
                          <span className="text-[10px] font-bold text-slate-400">{isAr ? 'الجنسية:' : 'Nat:'}</span>
                          <span className="font-black text-slate-900 text-[11px] truncate max-w-[130px]">
                            {formatNationality(order.nationality || order.nationalityAr, isAr ? 'ar' : 'en')}
                          </span>
                        </div>

                        {/* Residence */}
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-slate-50 border border-slate-200/80 text-slate-700 shadow-2xs">
                          <span className="text-[10px] font-bold text-slate-400">{isAr ? 'الإقامة:' : 'Res:'}</span>
                          <span className="font-black text-slate-900 text-[11px] truncate max-w-[130px]">
                            {isAr && (order.countryOfResidence === 'Qatar' || !order.countryOfResidence)
                              ? 'قطر'
                              : isAr
                              ? ALL_COUNTRIES.find((c) => c.nameEn === order.countryOfResidence)?.nameAr ||
                                order.countryOfResidence
                              : order.countryOfResidence || 'Qatar'}
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Customer Notes */}
                  {isHotel && order.customerNotes && (
                    <div className="p-3 bg-red-50/50 border border-red-200/60 rounded-[14px] text-xs text-red-950 mb-3">
                      <span className="font-black block mb-0.5">{isAr ? 'ملاحظات العميل للغرفة أو الفندق:' : 'Client Notes & Preferences:'}</span>
                      {order.customerNotes}
                    </div>
                  )}

                  {/* Actions Toolbar */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {!isHotel ? (
                      <button
                        type="button"
                        onClick={() => toggleDocs(order.id)}
                        className="inline-flex items-center justify-between sm:justify-start gap-2 px-3.5 py-2 rounded-[14px] bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-bold transition-all cursor-pointer w-full sm:w-auto active:scale-[0.98]"
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 text-slate-600" />
                          <span>
                            {isAr ? 'المستندات المرفقة وإيصال فوران' : 'Attached Documents & Receipt'}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${
                            isDocsOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    ) : (
                      <a
                        href={`https://wa.me/${order.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-[14px] bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#1ebd5b] border border-[#25D366]/30 text-xs font-black transition-all cursor-pointer w-full sm:w-auto active:scale-[0.98]"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#25D366]" />
                        <span>{isAr ? 'مراسلة العميل عبر الواتساب' : 'WhatsApp Client Directly'}</span>
                      </a>
                    )}

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      {isPending && (
                        <button
                          type="button"
                          onClick={() => handleMarkProcessing(order.id)}
                          className="flex-1 sm:flex-initial px-3.5 py-2 rounded-[14px] bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-black cursor-pointer transition-all active:scale-[0.98]"
                        >
                          {isAr ? 'بدء الإجراء' : 'Start Processing'}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleOpenIssueModal(order)}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[14px] bg-slate-950 hover:bg-slate-800 text-white font-black text-xs cursor-pointer shadow-xs transition-all active:scale-[0.98]"
                      >
                        <Send className="w-3 h-3" />
                        <span>
                          {isHotel
                            ? isApproved
                              ? isAr
                                ? 'تحديث تأكيد الحجز'
                                : 'Update Hotel Booking'
                              : isAr
                              ? 'إرسال تأكيد الحجز'
                              : 'Confirm Hotel Booking'
                            : isApproved
                            ? isAr
                              ? 'إعادة إرسال أو تعديل'
                              : 'Update / Re-Issue'
                            : isAr
                            ? 'إصدار التأشيرة للعميل'
                            : 'Issue Visa to Client'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Collapsible Documents Content */}
                  {!isHotel && isDocsOpen && (
                    <div className="mt-3 pt-3 border-t border-slate-100 animate-in fade-in duration-150">
                      <div className="text-[11px] font-extrabold text-slate-500 mb-2">
                        {isAr ? 'المستندات المرفقة من قبل مقدم الطلب:' : 'Applicant Uploaded Documents:'}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {/* Fawran Receipt */}
                        <div className="border border-slate-200/90 rounded-[16px] p-2.5 bg-slate-50/70">
                          <div className="text-[11px] font-black text-slate-800 mb-1.5 flex items-center justify-between">
                            <span className="truncate">{isAr ? 'إشعار تحويل فوران' : 'Fawran Receipt'}</span>
                            <span className="text-emerald-700 font-black">✓</span>
                          </div>
                          {order.paymentReceiptDoc ? (
                            <div
                              onClick={() =>
                                setActiveLightbox({
                                  title: isAr ? 'إشعار تحويل فوران' : 'Fawran Payment Receipt',
                                  url: order.paymentReceiptDoc,
                                })
                              }
                              className="relative h-20 rounded-[10px] overflow-hidden cursor-pointer group bg-slate-200"
                            >
                              <img
                                src={order.paymentReceiptDoc}
                                alt="Receipt"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                              <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                                <Eye className="w-4 h-4" />
                              </div>
                            </div>
                          ) : (
                            <div className="h-20 rounded-[10px] bg-slate-200 flex items-center justify-center text-[10px] text-slate-400 font-bold">
                              {isAr ? 'لا يوجد إيصال' : 'No Receipt'}
                            </div>
                          )}
                        </div>

                        {/* Passport */}
                        <div className="border border-slate-200/90 rounded-[16px] p-2.5 bg-slate-50/70">
                          <div className="text-[11px] font-black text-slate-800 mb-1.5 flex items-center justify-between">
                            <span className="truncate">{isAr ? 'جواز السفر' : 'Passport'}</span>
                            <span className="text-slate-500 font-bold">✓</span>
                          </div>
                          {order.passportDoc ? (
                            <div
                              onClick={() =>
                                setActiveLightbox({
                                  title: isAr ? 'جواز السفر' : 'Passport Document',
                                  url: order.passportDoc,
                                })
                              }
                              className="relative h-20 rounded-[10px] overflow-hidden cursor-pointer group bg-slate-200"
                            >
                              <img
                                src={order.passportDoc}
                                alt="Passport"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                              <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                                <Eye className="w-4 h-4" />
                              </div>
                            </div>
                          ) : (
                            <div className="h-20 rounded-[10px] bg-slate-200 flex items-center justify-center text-[10px] text-slate-400 font-bold">
                              {isAr ? 'لا يوجد جواز' : 'No Passport'}
                            </div>
                          )}
                        </div>

                        {/* QID */}
                        <div className="border border-slate-200/90 rounded-[16px] p-2.5 bg-slate-50/70">
                          <div className="text-[11px] font-black text-slate-800 mb-1.5 flex items-center justify-between">
                            <span className="truncate">{isAr ? 'الهوية أو الإقامة' : 'QID / Residence'}</span>
                            <span className="text-slate-500 font-bold">✓</span>
                          </div>
                          {order.qidDoc ? (
                            <div
                              onClick={() =>
                                setActiveLightbox({
                                  title: isAr ? 'الهوية الشخصية' : 'National ID Document',
                                  url: order.qidDoc,
                                })
                              }
                              className="relative h-20 rounded-[10px] overflow-hidden cursor-pointer group bg-slate-200"
                            >
                              <img
                                src={order.qidDoc}
                                alt="QID"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                              <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                                <Eye className="w-4 h-4" />
                              </div>
                            </div>
                          ) : (
                            <div className="h-20 rounded-[10px] bg-slate-200 flex items-center justify-center text-[10px] text-slate-400 font-bold">
                              {isAr ? 'لا توجد هوية' : 'No ID'}
                            </div>
                          )}
                        </div>

                        {/* Photo */}
                        <div className="border border-slate-200/90 rounded-[16px] p-2.5 bg-slate-50/70">
                          <div className="text-[11px] font-black text-slate-800 mb-1.5 flex items-center justify-between">
                            <span className="truncate">{isAr ? 'الصورة الشخصية' : 'Portrait'}</span>
                            <span className="text-slate-500 font-bold">✓</span>
                          </div>
                          {order.photoDoc ? (
                            <div
                              onClick={() =>
                                setActiveLightbox({
                                  title: isAr ? 'الصورة الشخصية' : 'Applicant Portrait',
                                  url: order.photoDoc,
                                })
                              }
                              className="relative h-20 rounded-[10px] overflow-hidden cursor-pointer group bg-slate-200"
                            >
                              <img
                                src={order.photoDoc}
                                alt="Photo"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                              <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                                <Eye className="w-4 h-4" />
                              </div>
                            </div>
                          ) : (
                            <div className="h-20 rounded-[10px] bg-slate-200 flex items-center justify-center text-[10px] text-slate-400 font-bold">
                              {isAr ? 'لا توجد صورة' : 'No Photo'}
                            </div>
                          )}
                        </div>

                        {/* Issued Official Visa */}
                        {order.visaDoc && (
                          <div className="border-2 border-emerald-200 rounded-[16px] p-2.5 bg-emerald-50/70 col-span-2 sm:col-span-4">
                            <div className="text-[11px] font-black text-emerald-950 mb-1.5 flex items-center justify-between">
                              <span className="truncate">
                                {isAr ? 'ملف التأشيرة الرسمية الصادرة:' : 'Issued Official Visa File:'}{' '}
                                <span className="font-mono">{order.visaNumber}</span>
                              </span>
                              <span className="text-emerald-700 font-black">✓ {isAr ? 'تم الإصدار' : 'Issued'}</span>
                            </div>
                            <div
                              onClick={() =>
                                setActiveLightbox({
                                  title: `${isAr ? 'التأشيرة الرسمية الصادرة' : 'Official Issued Visa'} (#${order.visaNumber})`,
                                  url: order.visaDoc,
                                })
                              }
                              className="relative h-28 rounded-[10px] overflow-hidden cursor-pointer group bg-white border border-emerald-100 flex items-center justify-center"
                            >
                              <img
                                src={order.visaDoc}
                                alt="Official Visa"
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                              />
                              <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity gap-2">
                                <Eye className="w-5 h-5" />
                                <span className="text-xs font-bold">{isAr ? 'معاينة التأشيرة' : 'Preview Visa'}</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Send / Issue Visa or Hotel Confirmation Modal */}
      {issuingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white border-2 border-slate-100 rounded-[28px] p-6 sm:p-7 shadow-2xl text-slate-900 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-black text-slate-950">
                  {issuingOrder.orderType === 'hotel'
                    ? isAr
                      ? 'تأكيد الحجز الفندقي للعميل'
                      : 'Confirm & Finalize Hotel Reservation'
                    : isAr
                    ? 'إصدار وإرسال التأشيرة الرسمية'
                    : 'Issue & Send Official Visa'}
                </h3>
                <div className="text-xs text-slate-500 font-bold">
                  {issuingOrder.applicantName} •{' '}
                  {isAr ? issuingOrder.destinationNameAr : issuingOrder.destinationNameEn}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIssuingOrder(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmSendVisa} className="space-y-4">
              {issueError && (
                <div className="p-3 bg-red-50 border-2 border-red-200 rounded-[16px] text-xs font-bold text-red-700">
                  {issueError}
                </div>
              )}

              <div>
                <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1">
                  {issuingOrder.orderType === 'hotel'
                    ? isAr
                      ? 'رقم تأكيد الحجز أو القسيمة *'
                      : 'Hotel Confirmation / Voucher # *'
                    : isAr
                    ? 'رقم التأشيرة الصادرة *'
                    : 'Official Visa Number *'}
                </label>
                <input
                  type="text"
                  value={visaNumberInput}
                  onChange={(e) => {
                    setVisaNumberInput(e.target.value);
                    if (issueError) setIssueError(null);
                  }}
                  placeholder={
                    issuingOrder.orderType === 'hotel'
                      ? isAr
                        ? 'أدخل رقم تأكيد الحجز الصادر من الفندق'
                        : 'Enter booking confirmation code (e.g. HTL-894231)'
                      : isAr
                      ? 'أدخل رقم التأشيرة الصادرة من السفارة أو النظام'
                      : 'Enter issued visa number from embassy or portal (e.g. E-12345678)'
                  }
                  className="w-full h-12 bg-white border-2 border-slate-200 rounded-[16px] px-3.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 placeholder:font-sans placeholder:text-slate-400"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1">
                  {issuingOrder.orderType === 'hotel'
                    ? isAr
                      ? 'إرفاق قسيمة أو وثيقة الفندق (اختياري)'
                      : 'Attach Hotel Voucher / Invoice (Optional)'
                    : isAr
                    ? 'إرفاق وثيقة التأشيرة الرسمية *'
                    : 'Attach Official Visa Document *'}
                </label>
                <p className="text-[11px] text-slate-500 font-medium mb-2">
                  {issuingOrder.orderType === 'hotel'
                    ? isAr
                      ? 'يمكنك إرفاق صورة القسيمة أو ملف تأكيد الحجز المرسل للعميل.'
                      : 'You can attach the voucher or confirmation PDF / image.'
                    : isAr
                    ? 'يرجى إرفاق صورة أو ملف PDF للتأشيرة الرسمية الصادرة من السفارة.'
                    : 'Please attach a clear image or PDF scan of the official issued visa document.'}
                </p>

                {attachedVisaDoc ? (
                  <div className="flex items-center justify-between p-3 bg-emerald-50 border-2 border-emerald-200 rounded-[16px] text-xs">
                    <span className="font-extrabold text-emerald-900 truncate">
                      ✓ {attachedFileName || (isAr ? 'تم إرفاق الملف' : 'Document attached')}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAttachedVisaDoc(null);
                        setAttachedFileName('');
                      }}
                      className="text-red-600 hover:underline font-black cursor-pointer"
                    >
                      {isAr ? 'حذف أو تغيير' : 'Remove'}
                    </button>
                  </div>
                ) : (
                  <div>
                    <input
                      type="file"
                      id="staff-file-input"
                      accept="image/*,application/pdf"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const dataUrl = await compressImageToDataUrl(file);
                          setAttachedVisaDoc(dataUrl);
                          setAttachedFileName(file.name);
                          if (issueError) setIssueError(null);
                        }
                      }}
                    />
                    <label
                      htmlFor="staff-file-input"
                      className="w-full py-3.5 border-2 border-dashed border-slate-300 hover:border-slate-900 rounded-[18px] bg-slate-50 hover:bg-slate-100 flex items-center justify-center gap-2 cursor-pointer transition-colors text-xs font-black text-slate-800"
                    >
                      <Upload className="w-4 h-4 text-slate-500" />
                      <span>
                        {issuingOrder.orderType === 'hotel'
                          ? isAr
                            ? 'رفع قسيمة الحجز'
                            : 'Upload Booking Voucher'
                          : isAr
                          ? 'رفع ملف التأشيرة (إلزامي)'
                          : 'Upload Visa File (Required)'}
                      </span>
                    </label>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1">
                  {isAr ? 'ملاحظة للعميل (اختياري)' : 'Note to Client (Optional)'}
                </label>
                <textarea
                  value={staffNoteInput}
                  onChange={(e) => setStaffNoteInput(e.target.value)}
                  rows={3}
                  placeholder={
                    isAr
                      ? 'ملاحظة أو تعليمات إضافية (تظهر للعميل في صفحة متابعة الطلبات)...'
                      : 'Additional remarks (will be visible to the applicant on their tracking page)...'
                  }
                  className="w-full bg-white border-2 border-slate-200 rounded-[16px] p-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIssuingOrder(null)}
                  className="px-5 py-2.5 rounded-[16px] border-2 border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer transition-all"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>

                <button
                  type="submit"
                  disabled={isSending}
                  className="px-6 py-2.5 rounded-[16px] bg-slate-950 hover:bg-slate-800 disabled:bg-slate-400 text-white text-xs font-black uppercase tracking-wider cursor-pointer shadow-xs transition-all active:scale-[0.98]"
                >
                  {isSending
                    ? isAr
                      ? 'جاري الحفظ والإرسال...'
                      : 'Sending...'
                    : isAr
                    ? 'تأكيد وإرسال للعميل'
                    : 'Confirm & Send to Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {activeLightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-[26px] max-w-xl w-full p-5 relative shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <span className="text-sm font-extrabold text-slate-900">{activeLightbox.title}</span>
              <button
                type="button"
                onClick={() => setActiveLightbox(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={activeLightbox.url}
              alt={activeLightbox.title}
              className="w-full max-h-[70vh] object-contain rounded-[18px] bg-slate-50"
            />
          </div>
        </div>
      )}
    </div>
  );
};
