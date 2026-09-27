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
  CreditCard,
  ChevronDown,
  FileText,
  Check,
  Phone,
} from 'lucide-react';
import {
  compressImageToDataUrl,
  playAudioNotification,
  sendBrowserNotification,
  downloadOfficialVisaCertificate,
} from '../utils/notifications';
import { formatNationality } from '../data/nationalities';
import { ALL_COUNTRIES } from '../data/countries';
import { MrJokerLogo } from './MrJokerLogo';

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
            'New Visa Order Received! ⚡',
            `${newest.applicantName} applied for ${newest.destinationNameEn || 'Visa'} (${newest.priceQar} QAR)`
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
  }, [isAuthenticated]);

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

  // Open Issue Visa modal
  const handleOpenIssueModal = (order: any) => {
    setIssuingOrder(order);
    // Keep visa number empty by default for staff to write the exact number
    setVisaNumberInput(order.visaNumber || '');
    // Keep staff note empty by default for staff to write if needed
    setStaffNoteInput(order.staffNotes || '');
    setAttachedVisaDoc(order.visaDoc || null);
    setAttachedFileName(order.visaDoc ? 'Official Visa Document' : '');
    setIssueError(null);
  };

  // Confirm sending visa
  const handleConfirmSendVisa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issuingOrder) return;

    if (!visaNumberInput.trim()) {
      setIssueError(
        isAr
          ? 'يرجى إدخال رقم التأشيرة الصادرة من السفارة أو النظام.'
          : 'Please enter the official visa number.'
      );
      return;
    }

    if (!attachedVisaDoc) {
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
      await updateDoc(orderRef, {
        status: 'approved',
        visaNumber: visaNumberInput.trim(),
        visaDoc: attachedVisaDoc,
        staffNotes: staffNoteInput.trim(),
        updatedAt: new Date().toISOString(),
      });

      playAudioNotification('visa');
      sendBrowserNotification(
        'Visa Sent to Customer! ✅',
        `Visa #${visaNumberInput.trim()} for ${issuingOrder.applicantName} was issued successfully.`
      );

      setIsSending(false);
      setIssuingOrder(null);
    } catch (err) {
      console.error('Error issuing visa:', err);
      setIssueError(isAr ? 'حدث خطأ أثناء حفظ التأشيرة.' : 'Error saving visa document.');
      setIsSending(false);
    }
  };

  // Filtered orders
  const filteredOrders = orders.filter((o) => {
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

  const countTotal = orders.length;
  const countPending = orders.filter((o) => o.status === 'pending').length;
  const countProcessing = orders.filter((o) => o.status === 'processing').length;
  const countApproved = orders.filter((o) => o.status === 'approved').length;

  // Unauthenticated screen - Curvy Squircle Modal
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
                ? 'إزدان مول الغرافة — إدارة وتدقيق طلبات التأشيرات'
                : 'Ezdan Mall Al Gharafa — Visa Operations Management'}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1.5">
                {isAr ? 'رمز المرور السري (Passcode)' : 'Staff Access Passcode'}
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
              className="w-full h-13 rounded-[18px] bg-slate-950 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-xs active:scale-[0.98]"
            >
              {isAr ? 'تسجيل الدخول' : 'Authorize & Enter Console'}
            </button>
          </form>

          <div className="mt-7 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span className="text-slate-400">{isAr ? 'الدخول مخصص لموظفي المكتب فقط' : 'Authorized Personnel Only'}</span>
            <button
              type="button"
              onClick={onExit}
              className="text-slate-800 hover:text-black font-black hover:underline cursor-pointer"
            >
              {isAr ? 'الرجوع إلى الموقع' : 'Exit to Website'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Top Bar - Clean & Minimal Toolbar */}
      <div className="bg-white border-b border-slate-100 sticky top-20 z-30 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-black text-slate-700 uppercase tracking-wider">
              {isAr ? 'إدارة الطلبات الفورية' : 'Live Operations'}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[14px] border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold cursor-pointer transition-all active:scale-[0.98]"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>{isAr ? 'العودة للموقع' : 'Exit to Site'}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[14px] bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold cursor-pointer transition-all border border-red-200 active:scale-[0.98]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isAr ? 'خروج' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Statistics Cards - Curvy Squircles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border-2 border-slate-100 rounded-[24px] p-5 shadow-xs">
            <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1">
              {isAr ? 'إجمالي الطلبات' : 'Total Orders'}
            </div>
            <div className="text-3xl font-black text-slate-950">{countTotal}</div>
          </div>

          <div className="bg-white border-2 border-slate-100 rounded-[24px] p-5 shadow-xs">
            <div className="text-[11px] font-black text-amber-600 uppercase tracking-widest mb-1">
              {isAr ? 'بانتظار التحقق (فوران)' : 'Pending Verification'}
            </div>
            <div className="text-3xl font-black text-amber-600">{countPending}</div>
          </div>

          <div className="bg-white border-2 border-slate-100 rounded-[24px] p-5 shadow-xs">
            <div className="text-[11px] font-black text-blue-600 uppercase tracking-widest mb-1">
              {isAr ? 'قيد الإجراء (1–3 أيام)' : 'In Processing'}
            </div>
            <div className="text-3xl font-black text-blue-600">{countProcessing}</div>
          </div>

          <div className="bg-white border-2 border-slate-100 rounded-[24px] p-5 shadow-xs">
            <div className="text-[11px] font-black text-emerald-600 uppercase tracking-widest mb-1">
              {isAr ? 'تأشيرات تم إرسالها' : 'Visas Issued'}
            </div>
            <div className="text-3xl font-black text-emerald-600">{countApproved}</div>
          </div>
        </div>

        {/* Filter and Search Bar - Curvy Squircle */}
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

            {/* Checkbox: Hide / Show Issued Visas */}
            <label className="flex items-center gap-2 cursor-pointer select-none px-3.5 py-2 rounded-[14px] bg-slate-100 hover:bg-slate-200/80 border border-slate-200/70 transition-all text-xs font-bold text-slate-800 shrink-0">
              <input
                type="checkbox"
                checked={hideIssued}
                onChange={(e) => setHideIssued(e.target.checked)}
                className="w-4 h-4 rounded text-slate-950 accent-slate-950 focus:ring-0 cursor-pointer"
              />
              <span>{isAr ? 'إخفاء التأشيرات الصادرة' : 'Hide Issued Visas'}</span>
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
              placeholder={isAr ? 'بحث بالاسم، الهاتف، أو الرمز (QA, SA)...' : 'Search applicant, phone, code (QA, SA)...'}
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
                ? 'أي طلب يقدمه العميل سيظهر هنا تلقائياً دون الحاجة لتحديث الصفحة.'
                : 'New client submissions will appear here live with instant alerts.'}
            </p>
          </div>
        )}

        {!loading && filteredOrders.length > 0 && (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const isApproved = order.status === 'approved';
              const isProcessing = order.status === 'processing';
              const isPending = order.status === 'pending';
              const isDocsOpen = !!expandedDocs[order.id];

              const destCode = (order.destinationId || 'QA').toUpperCase();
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
                  {/* Order Header: Country Flag & 2-letter Code Badge + Applicant + Status & Fee */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Country Flag & 2-letter Code Badge */}
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-[14px] bg-slate-100 border border-slate-200 text-slate-900 shrink-0 shadow-2xs">
                        <span className="text-xl leading-none select-none">
                          {order.destinationFlag || '🌍'}
                        </span>
                        <span className="font-mono font-black text-xs tracking-wider">
                          {destCode}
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
                      <div className="text-right rtl:text-left mr-1 rtl:mr-0 rtl:ml-1">
                        <span className="text-sm sm:text-base font-black text-slate-950">
                          {order.priceQar || 600} {isAr ? 'ر.ق' : 'QAR'}
                        </span>
                      </div>

                      {isApproved && (
                        <span className="px-3 py-1 rounded-[12px] bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isAr ? 'تم الإصدار' : 'Issued'}</span>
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
                          <span>{isAr ? 'بانتظار التحقق' : 'Pending'}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Ultra-Compact Applicant Detail Badges (Phone, Age, Nationality, Residence - NO PAYMENT METHOD) */}
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 py-2.5 text-xs">
                    {/* Phone */}
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[10px] bg-slate-50 border border-slate-200/80 text-slate-700 shadow-2xs">
                      <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                      <a href={`tel:${order.phone}`} className="font-bold text-slate-900 hover:underline font-mono text-[11px]" dir="ltr">
                        {order.phone}
                      </a>
                    </div>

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
                  </div>

                  {/* Actions Toolbar & Collapsible Documents Trigger */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {/* Collapsible Documents Button with Arrow */}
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
                          {isApproved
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

                  {/* Collapsible Documents Content (Opens when clicking the arrow button) */}
                  {isDocsOpen && (
                    <div className="mt-3 pt-3 border-t border-slate-100 animate-in fade-in duration-150">
                      <div className="text-[11px] font-extrabold text-slate-500 mb-2">
                        {isAr ? 'المستندات المرفقة من قبل العميل:' : 'Applicant Uploaded Documents:'}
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
                              No Receipt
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
                              No Passport
                            </div>
                          )}
                        </div>

                        {/* QID */}
                        <div className="border border-slate-200/90 rounded-[16px] p-2.5 bg-slate-50/70">
                          <div className="text-[11px] font-black text-slate-800 mb-1.5 flex items-center justify-between">
                            <span className="truncate">{isAr ? 'الهوية / الإقامة' : 'QID / Residence'}</span>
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
                              No ID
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
                              No Photo
                            </div>
                          )}
                        </div>

                        {/* Issued Official Visa if available */}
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

      {/* Send / Issue Visa Modal */}
      {issuingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white border-2 border-slate-100 rounded-[28px] p-6 sm:p-7 shadow-2xl text-slate-900 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-black text-slate-950">
                  {isAr ? 'إصدار وإرسال التأشيرة الرسمية' : 'Issue & Send Official Visa'}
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
                  {isAr ? 'رقم التأشيرة الصادرة (Visa Number) *' : 'Official Visa Number *'}
                </label>
                <input
                  type="text"
                  value={visaNumberInput}
                  onChange={(e) => {
                    setVisaNumberInput(e.target.value);
                    if (issueError) setIssueError(null);
                  }}
                  placeholder={isAr ? 'أدخل رقم التأشيرة الصادرة من السفارة أو النظام (مثال: E-12345678)' : 'Enter issued visa number from embassy or portal (e.g. E-12345678)'}
                  className="w-full h-12 bg-white border-2 border-slate-200 rounded-[16px] px-3.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 placeholder:font-sans placeholder:text-slate-400"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1">
                  {isAr ? 'إرفاق وثيقة / ملف التأشيرة الرسمية *' : 'Attach Official Visa Document *'}
                </label>
                <p className="text-[11px] text-slate-500 font-medium mb-2">
                  {isAr
                    ? 'يرجى إرفاق صورة أو ملف PDF للتأشيرة الرسمية الصادرة من السفارة أو منصة التأشيرات.'
                    : 'Please attach a clear image or PDF scan of the official issued visa document.'}
                </p>

                {attachedVisaDoc ? (
                  <div className="flex items-center justify-between p-3 bg-emerald-50 border-2 border-emerald-200 rounded-[16px] text-xs">
                    <span className="font-extrabold text-emerald-900 truncate">
                      ✓ {attachedFileName || (isAr ? 'تم إرفاق ملف التأشيرة الرسمية' : 'Official Visa document attached')}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAttachedVisaDoc(null);
                        setAttachedFileName('');
                      }}
                      className="text-red-600 hover:underline font-black cursor-pointer"
                    >
                      {isAr ? 'حذف / تغيير' : 'Remove'}
                    </button>
                  </div>
                ) : (
                  <div>
                    <input
                      type="file"
                      id="visa-file-input"
                      accept="image/*,.pdf"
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
                      htmlFor="visa-file-input"
                      className="w-full py-3.5 border-2 border-dashed border-slate-300 hover:border-slate-900 rounded-[18px] bg-slate-50 hover:bg-slate-100 flex items-center justify-center gap-2 cursor-pointer transition-colors text-xs font-black text-slate-800"
                    >
                      <Upload className="w-4 h-4 text-slate-500" />
                      <span>{isAr ? 'رفع ملف التأشيرة (إلزامي)' : 'Upload Visa File (Required)'}</span>
                    </label>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-black text-slate-800 uppercase tracking-wide mb-1">
                  {isAr ? 'ملاحظة لمقدم الطلب (اختياري)' : 'Note to Client (Optional)'}
                </label>
                <textarea
                  rows={2}
                  value={staffNoteInput}
                  onChange={(e) => setStaffNoteInput(e.target.value)}
                  placeholder={isAr ? 'اتركها فارغة إذا لم تكن هناك ملاحظة، أو اكتب ملاحظة للمسافر...' : 'Leave empty if no note needed, or write a note to traveler...'}
                  className="w-full bg-white border-2 border-slate-200 rounded-[16px] p-3 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIssuingOrder(null)}
                  className="px-5 py-2.5 rounded-[16px] border-2 border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-black cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSending}
                  className="px-6 py-2.5 rounded-[16px] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider cursor-pointer transition-all shadow-xs flex items-center gap-1.5 active:scale-[0.98]"
                >
                  {isSending ? (
                    <span>{isAr ? 'جارِ الإرسال...' : 'Sending...'}</span>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>{isAr ? 'إرسال التأشيرة للعميل فوراً' : 'Send Visa to Client'}</span>
                    </>
                  )}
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
              className="w-full max-h-[75vh] object-contain rounded-[18px] bg-slate-50"
            />
          </div>
        </div>
      )}
    </div>
  );
};
