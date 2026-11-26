import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { useLanguage, useQuote } from "@/context/AppContext";
import { Logo } from "@/components/Logo";
import { NAV_PATHS } from "@/i18n/pages";

const LangSwitch = ({ className = "" }) => {
  const { lang, setLang } = useLanguage();
  return (
    <div className={`flex items-center gap-1 font-mono text-xs uppercase tracking-widest ${className}`}>
      {["de", "en"].map((l) => (
        <button
          key={l}
          data-testid={`lang-switch-${l}`}
          onClick={() => setLang(l)}
          className={`px-2 py-1 transition-colors ${
            lang === l ? "text-chili" : "text-zinc-500 hover:text-white"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
};

const Navbar = () => {
  const { t } = useLanguage();
  const { openQuote } = useQuote();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const pathFor = (l) => NAV_PATHS[l.id] || l.href;

  return (
    <>
      <header
        data-testid="main-nav"
        className={`fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/85 backdrop-blur-xl transition-all duration-500 ${
          scrolled ? "py-2" : "py-3"
        }`}
      >
        <div className="flex items-center justify-between px-4 sm:px-8 lg:px-16">
          <Link to="/" data-testid="nav-logo" aria-label="Esskultur EW">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-5 xl:flex" aria-label="Main">
            {t.nav.links.map((l) => (
              <Link
                key={l.id}
                to={pathFor(l)}
                data-testid={`nav-link-${l.id}`}
                className="group relative font-mono text-xs uppercase tracking-[0.18em] text-zinc-400 transition-colors hover:text-white"
              >
                {l.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-chili transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
            <Link
              to="/bestellen"
              data-testid="nav-link-order"
              className="group relative font-mono text-xs uppercase tracking-[0.18em] text-lime-400 transition-colors hover:text-white"
            >
              Bestellen
            </Link>
          </nav>

          <div className="flex items-center gap-3 sm:gap-5">
            <a
              href="tel:+4915563392191"
              data-testid="nav-phone"
              className="hidden items-center gap-1.5 font-mono text-xs uppercase tracking-[0.15em] text-zinc-400 transition-colors hover:text-white lg:flex"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.68 11.6 19.79 19.79 0 0 1 1.57 3 2 2 0 0 1 3.56 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.54a16 16 0 0 0 6 6l.86-.86a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              0155 6339 2191
            </a>
            <LangSwitch className="hidden sm:flex" />
            <button
              data-testid="nav-quote-cta"
              onClick={openQuote}
              className="group hidden items-center gap-2 rounded-full bg-chili px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-chili-dark sm:inline-flex"
            >
              {t.nav.cta}
              <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
            <button
              data-testid="mobile-menu-btn"
              onClick={() => setOpen(true)}
              aria-label={t.nav.menu}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white xl:hidden"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            data-testid="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[80] flex flex-col bg-ink px-6 py-6"
          >
            <div className="flex items-center justify-between">
              <Logo />
              <button
                data-testid="mobile-menu-close"
                onClick={() => setOpen(false)}
                aria-label={t.nav.close}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="mt-14 flex flex-col gap-2 overflow-y-auto" aria-label="Mobile" data-lenis-prevent>
              {t.nav.links.map((l, i) => (
                <motion.div
                  key={l.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * i, duration: 0.5 }}
                >
                  <Link
                    to={pathFor(l)}
                    data-testid={`mobile-nav-link-${l.id}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between border-b border-white/10 py-4 font-display text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl"
                  >
                    {l.label}
                    <ArrowUpRight size={22} className="text-chili" />
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                <Link
                  to="/bestellen"
                  data-testid="mobile-nav-link-order"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between border-b border-lime-400/40 py-4 font-display text-2xl font-extrabold uppercase tracking-tight text-lime-400"
                >
                  Bestellen
                  <ArrowUpRight size={22} />
                </Link>
              </motion.div>
            </nav>
            <div className="mt-auto flex items-center justify-between pt-6">
              <LangSwitch />
              <button
                data-testid="mobile-quote-cta"
                onClick={() => {
                  setOpen(false);
                  openQuote();
                }}
                className="rounded-full bg-chili px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink"
              >
                {t.nav.cta}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
