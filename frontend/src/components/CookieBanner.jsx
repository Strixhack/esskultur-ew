import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const STORAGE_KEY = "ew_cookie_consent";

const CookieBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setVisible(true);
    }
  }, []);

  const accept = () => {
    localStorage.setItem(STORAGE_KEY, "accepted");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      data-testid="cookie-banner"
      role="dialog"
      aria-label="Cookie-Einstellungen"
      className="fixed inset-x-0 bottom-0 z-[90] border-t border-white/10 bg-ink/95 px-4 py-5 backdrop-blur-xl sm:px-8"
    >
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-sm leading-relaxed text-zinc-400">
          Diese Website verwendet ausschließlich technisch notwendige Cookies — keine Tracking- oder Analyse-Cookies.{" "}
          <Link to="/datenschutz" className="underline hover:text-white">
            Datenschutzerklärung
          </Link>
        </p>
        <button
          data-testid="cookie-accept"
          onClick={accept}
          className="shrink-0 rounded-full bg-chili px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-chili-dark"
        >
          Verstanden
        </button>
      </div>
    </div>
  );
};

export default CookieBanner;
