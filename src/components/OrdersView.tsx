import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, getDocs } from 'firebase/firestore';
import {
  FileText,
  Clock,
  CheckCircle2,
  Download,
  ShieldCheck,
  ArrowRight,
  Eye,
  X,
  RefreshCw,
  Hotel,
  Calendar,
  Phone,
} from 'lucide-react';
import { downloadOfficialVisaCertificate } from '../utils/notifications';
import { formatNationality } from '../data/nationalities';
import { ALL_COUNTRIES } from '../data/countries';

interface OrdersViewProps {
  lang: 'en' | 'ar';
  deviceId: string;
  onApplyNew: () => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({ lang, deviceId, onApplyNew }) => {
  const isAr = lang === 'ar';
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [inspectDocUrl, setInspectDocUrl] = useState<{ title: string; url: string } | null>(null);

  useEffect(() => {
    let localIds: string[] = [];
    try {
      const raw = localStorage.getItem('mrjoker_my_orders');
      if (raw) localIds = JSON.parse(raw);
    } catch {
      // Ignored
    }

    const qDevice = query(collection(db, 'orders'), where('deviceId', '==', deviceId));

    const unsubscribe = onSnapshot(
      qDevice,
      async (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() });
        });

        // Also fetch any orders saved in local storage by ID if different deviceId
        if (localIds.length > 0) {
          try {
            const allDocs = await getDocs(collection(db, 'orders'));
            allDocs.forEach((d) => {
              if (localIds.includes(d.id) && !list.some((o) => o.id === d.id)) {
                list.push({ id: d.id, ...d.data() });
              }
            });
          } catch {
            // Ignored
          }
        }

        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        setOrders(list);
        setLoading(false);
      },
      (err) => {
        console.error('Firestore listener error:', err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [deviceId]);

  const handleDownload = (order: any) => {
    if (order.visaDoc) {
      const link = document.createElement('a');
      link.href = order.visaDoc;
      link.download = `MrJoker_Visa_${order.destinationNameEn || 'Document'}_${order.id.slice(0, 6)}.png`;
      link.click();
    } else {
      downloadOfficialVisaCertificate(order);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-slate-50 min-h-screen">
      {/* Header - Curvy Squircle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[14px] bg-slate-100 text-slate-800 text-xs font-black mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isAr ? 'سجل الطلبات والتأشيرات الدائم' : 'Permanent Request & Visa Repository'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
            {isAr ? 'طلباتي والتأشيرات الصادرة' : 'My Orders & Issued Visas'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-semibold mt-1">
            {isAr
              ? 'متابعة حالة طلبات التأشيرات وحجوزات الفنادق المعتمدة مع إمكانية التحميل الدائم.'
              : 'Real-time tracking and permanent download for your verified visas and hotel reservations.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onApplyNew}
          className="self-start sm:self-auto flex items-center gap-2 px-5 py-3 rounded-[18px] bg-slate-950 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-xs active:scale-[0.98]"
        >
          <span>{isAr ? 'تقديم طلب جديد' : 'New Request'}</span>
          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="text-center py-20 bg-white rounded-[32px] border-2 border-slate-100 p-8">
          <RefreshCw className="w-8 h-8 text-slate-400 animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500 font-bold">
            {isAr ? 'جارِ تحميل سجل طلباتك...' : 'Loading your orders...'}
          </p>
        </div>
      )}

      {/* No Orders Yet */}
      {!loading && orders.length === 0 && (
        <div className="bg-white border-2 border-slate-100 rounded-[32px] p-8 sm:p-14 text-center shadow-xs">
          <div className="w-16 h-16 rounded-[22px] bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
            <FileText className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-950 mb-2">
            {isAr ? 'لا توجد طلبات مسجلة بعد' : 'No Submitted Orders Yet'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-semibold max-w-md mx-auto mb-7">
            {isAr
              ? 'عند تقديم طلب تأشيرة أو حجز فندقي من خلال موقعنا، ستتمكن من متابعة حالته مباشرة وتحميل مستنداتك من هنا.'
              : 'When you submit a visa or hotel request, you will be able to track live progress and download documents here.'}
          </p>
          <button
            type="button"
            onClick={onApplyNew}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[18px] bg-slate-950 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs active:scale-[0.98]"
          >
            <span>{isAr ? 'بدء طلب الآن' : 'Start a Request'}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      )}

      {/* Orders List */}
      {!loading && orders.length > 0 && (
        <div className="space-y-5">
          {orders.map((order) => {
            const isHotel = order.orderType === 'hotel';
            const isApproved = order.status === 'approved';
            const isProcessing = order.status === 'processing';
            const isPending = order.status === 'pending';

            return (
              <div
                key={order.id}
                className="bg-white border-2 border-slate-100 rounded-[26px] p-5 sm:p-6 shadow-xs hover:border-slate-300 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3.5">
                    {order.destinationFlag ? (
                      <span className="text-3xl leading-none select-none drop-shadow-2xs">
                        {order.destinationFlag}
                      </span>
                    ) : isHotel ? (
                      <span className="text-3xl leading-none select-none drop-shadow-2xs">🏨</span>
                    ) : null}

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono font-bold text-slate-400">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </span>
                        <span className="text-xs text-slate-300">•</span>
                        <span className="text-xs text-slate-500 font-semibold">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString(
                                isAr ? 'ar-QA' : 'en-US',
                                {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                }
                              )
                            : ''}
                        </span>
                      </div>

                      <h2 className="text-lg font-black text-slate-950">
                        {isAr ? order.destinationNameAr : order.destinationNameEn}
                      </h2>
                      <div className="text-xs text-slate-500 font-semibold">
                        {isAr ? order.entryTypeAr : order.entryTypeEn} • {order.applicantName}
                      </div>
                    </div>
                  </div>

                  {/* Status Badge - Curvy Squircle */}
                  <div>
                    {isApproved && (
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[12px] bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>
                          {isHotel
                            ? isAr
                              ? 'تم تأكيد الحجز الفندقي'
                              : 'Hotel Confirmed'
                            : isAr
                            ? 'تم إصدار التأشيرة بنجاح'
                            : 'Visa Issued & Ready'}
                        </span>
                      </div>
                    )}
                    {isProcessing && (
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[12px] bg-blue-50 text-blue-800 border border-blue-200 text-xs font-black">
                        <Clock className="w-4 h-4 text-blue-600" />
                        <span>
                          {isHotel
                            ? isAr
                              ? 'جاري ترتيب خيارات الفندق'
                              : 'Arranging Best Options'
                            : isAr
                            ? 'قيد الإجراء بالسفارة (1–3 أيام)'
                            : 'In Processing (1–3 Days)'}
                        </span>
                      </div>
                    )}
                    {isPending && (
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[12px] bg-amber-50 text-amber-800 border border-amber-200 text-xs font-black">
                        <Clock className="w-4 h-4 text-amber-600" />
                        <span>
                          {isHotel
                            ? isAr
                              ? 'تم استلام الطلب وبانتظار المتابعة'
                              : 'Request Received'
                            : isAr
                            ? 'قيد تدقيق إشعار الدفع'
                            : 'Payment Verification'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 text-xs text-slate-600">
                  {isHotel ? (
                    <>
                      <div>
                        <span className="text-slate-400 font-bold block">{isAr ? 'تواريخ الإقامة' : 'Dates'}</span>
                        <span className="font-bold text-slate-950 text-xs">
                          {order.checkInDate} ➔ {order.checkOutDate}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">{isAr ? 'الغرف والضيوف' : 'Rooms & Guests'}</span>
                        <span className="font-extrabold text-slate-800">
                          {order.numberOfRooms || 1} {isAr ? 'غرفة' : 'Room'} • {order.numberOfGuests || 2} {isAr ? 'نزلاء' : 'Guests'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">{isAr ? 'تصنيف الفندق' : 'Category'}</span>
                        <span className="font-extrabold text-slate-800 uppercase">
                          {order.hotelCategory?.replace('_', ' ') || 'Standard'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">{isAr ? 'رقم التأكيد' : 'Confirmation #'}</span>
                        <span className="font-extrabold text-emerald-950 font-mono">
                          {order.hotelConfirmationNumber || (isAr ? 'قيد المتابعة' : 'In Review')}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <span className="text-slate-400 font-bold block">{isAr ? 'رسوم المعاملة' : 'Fee'}</span>
                        <span className="font-black text-slate-950 text-sm">
                          {order.priceQar || 600} {isAr ? 'ر.ق' : 'QAR'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">{isAr ? 'الجنسية' : 'Nationality'}</span>
                        <span className="font-extrabold text-slate-800">
                          {formatNationality(order.nationality || order.nationalityAr, isAr ? 'ar' : 'en')}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">{isAr ? 'دولة الإقامة' : 'Residence'}</span>
                        <span className="font-extrabold text-slate-800">
                          {isAr && (order.countryOfResidence === 'Qatar' || !order.countryOfResidence)
                            ? 'قطر'
                            : isAr
                            ? ALL_COUNTRIES.find((c) => c.nameEn === order.countryOfResidence)?.nameAr ||
                              order.countryOfResidence
                            : order.countryOfResidence || 'Qatar'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">{isAr ? 'مدة الإنجاز' : 'Processing Time'}</span>
                        <span className="font-extrabold text-slate-950">
                          {isAr ? '1–3 أيام عمل' : '1–3 Business Days'}
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {/* Staff note only if non-empty text was provided by staff */}
                {Boolean(order.staffNotes && order.staffNotes.trim().length > 0) && (
                  <div className="p-3.5 bg-slate-50 border-2 border-slate-100 rounded-[18px] text-xs text-slate-700 mb-4">
                    <span className="font-black text-slate-950 block mb-0.5">
                      {isAr ? 'ملاحظة مكتب مستر جوكر:' : 'Note from Mr Joker Office:'}
                    </span>
                    {order.staffNotes.trim()}
                  </div>
                )}

                {/* Action Row */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-400 font-medium">
                    {isApproved
                      ? isHotel
                        ? isAr
                          ? 'تم تأكيد حجز الفندق بنجاح.'
                          : 'Your hotel reservation has been confirmed.'
                        : isAr
                        ? 'تأشيرتك جاهزة للتحميل والاستخدام الفوري.'
                        : 'Your visa is ready for immediate travel.'
                      : isAr
                      ? 'يتم تحديث الحالة والتواصل معكم مباشرة عبر الواتساب.'
                      : 'Status updates automatically in real-time.'}
                  </div>

                  <div className="flex items-center gap-2">
                    {order.paymentReceiptDoc && (
                      <button
                        type="button"
                        onClick={() =>
                          setInspectDocUrl({
                            title: isAr ? 'إيصال فوران' : 'Payment Receipt',
                            url: order.paymentReceiptDoc,
                          })
                        }
                        className="px-4 py-2 rounded-[14px] border-2 border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold cursor-pointer transition-all active:scale-[0.98]"
                      >
                        {isAr ? 'عرض الإيصال' : 'View Receipt'}
                      </button>
                    )}

                    {!isHotel && isApproved && (
                      <button
                        type="button"
                        onClick={() => handleDownload(order)}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-[16px] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-xs active:scale-[0.98]"
                      >
                        <Download className="w-4 h-4" />
                        <span>{isAr ? 'تحميل التأشيرة الرسمية' : 'Download Official Visa'}</span>
                      </button>
                    )}

                    {isHotel && order.hotelOfferDoc && (
                      <button
                        type="button"
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = order.hotelOfferDoc;
                          link.download = `MrJoker_Hotel_Voucher_${order.id.slice(0, 6)}.png`;
                          link.click();
                        }}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-[16px] bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-xs active:scale-[0.98]"
                      >
                        <Download className="w-4 h-4" />
                        <span>{isAr ? 'تحميل قسيمة الفندق' : 'Download Hotel Voucher'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox for receipt */}
      {inspectDocUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-[26px] max-w-lg w-full p-5 relative shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <span className="text-sm font-extrabold text-slate-900">{inspectDocUrl.title}</span>
              <button
                type="button"
                onClick={() => setInspectDocUrl(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={inspectDocUrl.url}
              alt={inspectDocUrl.title}
              className="w-full max-h-[70vh] object-contain rounded-[18px] bg-slate-50"
            />
          </div>
        </div>
      )}
    </div>
  );
};
