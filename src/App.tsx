import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { LanguageEntryModal } from './components/LanguageEntryModal';
import { LandingView } from './components/LandingView';
import { DestinationsView } from './components/DestinationsView';
import { ApplicationView } from './components/ApplicationView';
import { HotelBookingView } from './components/HotelBookingView';
import { OrdersView } from './components/OrdersView';
import { StaffPortalView } from './components/StaffPortalView';
import { ALL_COUNTRIES, CountryData, getCountryByCode } from './data/countries';
import { db, auth } from './lib/firebase';
import { signInAnonymously } from 'firebase/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import {
  sendBrowserNotification,
  playAudioNotification,
  downloadOfficialVisaCertificate,
} from './utils/notifications';
import { CheckCircle2, Download, X } from 'lucide-react';

function getDeviceId(): string {
  try {
    let id = localStorage.getItem('mrjoker_device_id');
    if (!id) {
      id = `dev-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem('mrjoker_device_id', id);
    }
    return id;
  } catch {
    return 'dev-default';
  }
}

export default function App() {
  const [deviceId] = useState<string>(() => getDeviceId());

  // Language state & Entry Modal
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const [hasSelectedLang, setHasSelectedLang] = useState<boolean>(() => {
    try {
      return localStorage.getItem('mrjoker_lang_chosen') === 'true';
    } catch {
      return false;
    }
  });

  // Current view: 'home' | 'destinations' | 'application' | 'hotel' | 'orders' | 'staff'
  const [activeView, setActiveView] = useState<'home' | 'destinations' | 'application' | 'hotel' | 'orders' | 'staff'>('home');
  const [selectedCountry, setSelectedCountry] = useState<CountryData>(() => getCountryByCode('SA'));

  // Orders count and live alert toast
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [liveToast, setLiveToast] = useState<{
    orderId: string;
    title: string;
    message: string;
    order: any;
  } | null>(null);

  const prevStatusMapRef = useRef<Map<string, string>>(new Map());

  const isAr = lang === 'ar';

  // Ensure Firebase Auth is silently active
  useEffect(() => {
    signInAnonymously(auth).catch(() => {
      // Ignored if anonymous auth disabled or offline
    });
  }, []);

  const handleSelectLanguage = (chosenLang: 'en' | 'ar') => {
    setLang(chosenLang);
    setHasSelectedLang(true);
    try {
      localStorage.setItem('mrjoker_lang_chosen', 'true');
      localStorage.setItem('mrjoker_lang', chosenLang);
    } catch {
      // Ignored
    }
  };

  const handleToggleLang = () => {
    const nextLang = isAr ? 'en' : 'ar';
    setLang(nextLang);
    try {
      localStorage.setItem('mrjoker_lang', nextLang);
    } catch {
      // Ignored
    }
  };

  // Switch to application view when user selects a destination country
  const handleSelectCountry = (country: CountryData) => {
    setSelectedCountry(country);
    setActiveView('application');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Real-time listener for customer's orders from Firestore
  useEffect(() => {
    let localIds: string[] = [];
    try {
      const raw = localStorage.getItem('mrjoker_my_orders');
      if (raw) localIds = JSON.parse(raw);
    } catch {
      // Ignored
    }

    const q = query(collection(db, 'orders'), where('deviceId', '==', deviceId));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          list.push({ id: doc.id, ...data });

          // Detect status change to 'approved'
          const prevStatus = prevStatusMapRef.current.get(doc.id);
          if (prevStatus && prevStatus !== 'approved' && data.status === 'approved') {
            playAudioNotification('visa');
            const isHotel = data.orderType === 'hotel';
            sendBrowserNotification(
              isHotel
                ? (isAr ? 'تم تأكيد حجز الفندق بنجاح! 🎉' : 'Hotel Booking Confirmed! 🎉')
                : (isAr ? 'تم إصدار تأشيرتك بنجاح! 🎉' : 'Your Visa Has Been Issued! 🎉'),
              isHotel
                ? (isAr ? `تم تأكيد حجز فندق (${data.destinationNameAr || 'الفندق'}) برقم ${data.hotelConfirmationNumber || 'معتمد'}.` : `Your hotel booking for ${data.destinationNameEn || 'Hotel'} is confirmed.`)
                : (isAr ? `أصدر مكتب مستر جوكر تأشيرة ${data.destinationNameAr || 'السفر'}. انقر هنا للتحميل المباشر.` : `Mr Joker Office has officially issued your ${data.destinationNameEn || 'travel'} visa. Click to download.`)
            );

            setLiveToast({
              orderId: doc.id,
              title: isHotel
                ? (isAr ? 'تم تأكيد حجز الفندق!' : 'Hotel Reservation Confirmed!')
                : (isAr ? 'تم إصدار التأشيرة بنجاح!' : 'Your Visa is Ready for Download!'),
              message: isHotel
                ? (isAr ? `تم تأكيد حجز ${data.destinationNameAr || ''} برقم مرجعي #${data.hotelConfirmationNumber || data.id.slice(0, 8)}.` : `Your reservation for ${data.destinationNameEn || 'Hotel'} is confirmed #${data.hotelConfirmationNumber || data.id.slice(0, 8)}.`)
                : (isAr ? `تمت الموافقة وإصدار تأشيرة ${data.destinationNameAr || ''} برقم ${data.visaNumber || 'معتمد'}.` : `Your visa for ${data.destinationNameEn || 'Destination'} is approved with #${data.visaNumber || 'Verified'}.`),
              order: { id: doc.id, ...data },
            });
          }

          prevStatusMapRef.current.set(doc.id, data.status);
        });

        setMyOrders(list);
      },
      (err) => {
        console.error('Firestore snapshot error in App:', err);
      }
    );

    return () => unsubscribe();
  }, [deviceId, isAr]);

  // Set document direction & language
  useEffect(() => {
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang, isAr]);

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-900 ${isAr ? 'font-arabic' : 'font-sans'}`}>
      {/* 1. First-time Entry Language Gate Modal */}
      {!hasSelectedLang && <LanguageEntryModal onSelectLanguage={handleSelectLanguage} />}

      {/* 2. Top Header Navigation (Curvy Squircle Design, 100% Light Mode) */}
      <Navbar
        lang={lang}
        activeView={activeView}
        onChangeView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onToggleLang={handleToggleLang}
        orderCount={myOrders.length}
      />

      {/* 3. Main Views */}
      <main>
        {activeView === 'home' && (
          <LandingView
            lang={lang}
            onSelectCountry={handleSelectCountry}
            onOpenDestinations={() => {
              setActiveView('destinations');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenStaffPortal={() => {
              setActiveView('staff');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenOrders={() => {
              setActiveView('orders');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartRequest={() => {
              const el = document.getElementById('choose-service');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
              } else {
                setActiveView('destinations');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            onSelectService={(service) => {
              if (service === 'visa') {
                setActiveView('destinations');
              } else if (service === 'hotel') {
                setActiveView('hotel');
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'destinations' && (
          <DestinationsView
            lang={lang}
            onSelectCountry={handleSelectCountry}
            onBackToHome={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'hotel' && (
          <HotelBookingView
            lang={lang}
            deviceId={deviceId}
            onSuccess={(orderId) => {
              setActiveView('orders');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'application' && (
          <ApplicationView
            lang={lang}
            country={selectedCountry}
            deviceId={deviceId}
            onBack={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOrderCompleted={() => {
              setActiveView('orders');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'orders' && (
          <OrdersView
            lang={lang}
            deviceId={deviceId}
            onApplyNew={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'staff' && (
          <StaffPortalView
            lang={lang}
            onExit={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      {/* 4. Live Floating Toast for Instant Delivery */}
      {liveToast && (
        <div className="fixed bottom-6 right-6 rtl:right-auto rtl:left-6 z-50 max-w-sm w-full bg-white border-2 border-emerald-500 rounded-[24px] p-5 shadow-2xl text-slate-900 animate-bounce-once">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-[14px] bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <div className="font-black text-slate-950 text-sm">{liveToast.title}</div>
                <div className="text-xs text-slate-600 mt-0.5 font-medium">{liveToast.message}</div>

                <div className="flex items-center gap-2 mt-3.5">
                  {liveToast.order.orderType !== 'hotel' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (liveToast.order.visaDoc) {
                          const link = document.createElement('a');
                          link.href = liveToast.order.visaDoc;
                          link.download = `MrJoker_Visa_${liveToast.order.id.slice(0, 6)}.png`;
                          link.click();
                        } else {
                          downloadOfficialVisaCertificate(liveToast.order);
                        }
                        setLiveToast(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[14px] bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs cursor-pointer shadow-xs active:scale-[0.98]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تحميل التأشيرة' : 'Download Visa'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setActiveView('orders');
                      setLiveToast(null);
                    }}
                    className="text-xs font-bold text-slate-700 hover:underline cursor-pointer"
                  >
                    {isAr ? 'عرض في طلباتي' : 'View in Orders'}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLiveToast(null)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer p-1 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
