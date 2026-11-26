import { useEffect } from "react";
import Lenis from "lenis";
import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { LanguageProvider, QuoteProvider, useLanguage, useQuote } from "@/context/AppContext";
import { AuthProvider } from "@/context/AuthContext";
import HomePage from "@/pages/HomePage";
import MenuPage from "@/pages/MenuPage";
import CateringPage from "@/pages/CateringPage";
import FoodTrucksPage from "@/pages/FoodTrucksPage";
import PopUpsPage from "@/pages/PopUpsPage";
import EventsPage from "@/pages/EventsPage";
import AboutPage from "@/pages/AboutPage";
import ContactPage from "@/pages/ContactPage";
import LegalPage from "@/pages/LegalPage";
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";
import OrderPage from "@/pages/OrderPage";
import PaymentResultPage from "@/pages/PaymentResultPage";
import QuoteModal from "@/components/QuoteModal";
import ChatWidget from "@/components/ChatWidget";
import CookieBanner from "@/components/CookieBanner";
import ThemeLayer from "@/components/ThemeLayer";
import { ThemeProvider } from "@/context/ThemeContext";

const MobileQuoteFab = () => {
  const { t } = useLanguage();
  const { openQuote } = useQuote();
  const { pathname } = useLocation();
  if (pathname.startsWith("/admin") || pathname.startsWith("/bestellen")) return null;
  return (
    <button
      data-testid="mobile-quote-fab"
      onClick={openQuote}
      className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full bg-chili px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white shadow-[0_8px_30px_rgba(255,59,33,0.45)] md:hidden"
    >
      {t.nav.cta}
    </button>
  );
};

function App() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, anchors: { offset: -70 } });
    window.__lenis = lenis;
    let raf;
    const loop = (time) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="App">
      <LanguageProvider>
        <QuoteProvider>
          <ThemeProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/catering" element={<CateringPage />} />
                <Route path="/food-trucks" element={<FoodTrucksPage />} />
                <Route path="/pop-ups" element={<PopUpsPage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/menu" element={<MenuPage />} />
                <Route path="/bestellen" element={<OrderPage />} />
                <Route path="/bestellen/zahlung-erfolgt" element={<PaymentResultPage kind="success" />} />
                <Route path="/bestellen/zahlung-abgebrochen" element={<PaymentResultPage kind="cancel" />} />
                <Route path="/impressum" element={<LegalPage type="impressum" />} />
                <Route path="/datenschutz" element={<LegalPage type="datenschutz" />} />
                <Route path="/agb" element={<LegalPage type="agb" />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={<AdminDashboard />} />
              </Routes>
              <QuoteModal />
              <MobileQuoteFab />
              <ChatWidget />
              <CookieBanner />
              <ThemeLayer />
            </BrowserRouter>
          </AuthProvider>
          </ThemeProvider>
        </QuoteProvider>
      </LanguageProvider>
    </div>
  );
}

export default App;
