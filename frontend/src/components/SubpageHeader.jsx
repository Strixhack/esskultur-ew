import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useLanguage, useQuote } from "@/context/AppContext";
import { NAV_PATHS } from "@/i18n/pages";

const SubpageHeader = () => {
  const { lang, setLang, t } = useLanguage();
  const { openQuote } = useQuote();
  const [open, setOpen] = useState(false);

  const pathFor = (l) => NAV_PATHS[l.id] || l.href;

  return (
    <>
      <header
        data-testid="subpage-header"
        className="sticky top-0 z-50 flex items-center justify-between border-b border-white/10 bg-ink/85 px-4 py-2.5 backdrop-blur-xl sm:px-8 lg:px-16"
      >
        <Link to="/" data-testid="subpage-logo" aria-label="Esskultur EW">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-5 xl:flex" aria-label="Main">
          {t.nav.links.map((l) => (
            <Link
              key={l.id}
              to={pathFor(l)}
              data-testid={`subpage-nav-link-${l.id}`}
              className="group relative font-mono text-xs uppercase tracking-[0.18em] text-zinc-400 transition-colors hover:text-white"
            >
              {l.label}
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-chili transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
          <Link
            to="/bestellen"
            data-testid="subpage-nav-link-order"
            className="group relative font-mono text-xs uppercase tracking-[0.18em] text-lime-400 transition-colors hover:text-white"
          >
            Bestellen
          </Link>
        </nav>

        <div className="flex items-center gap-3 sm:gap-5">
          <div className="hidden items-center gap-1 font-mono text-xs uppercase tracking-widest sm:flex">
            {["de", "en"].map((l) => (
              <button
                key={l}
                data-testid={`subpage-lang-${l}`}
                onClick={() => setLang(l)}
                className={`px-2 py-1 transition-colors ${lang === l ? "text-chili" : "text-zinc-500 hover:text-white"}`}
              >
                {l}
              </button>
            ))}
          </div>
          <button
            data-testid="subpage-quote-cta"
            onClick={openQuote}
            className="hidden whitespace-nowrap rounded-full bg-chili px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-chili-dark sm:inline-flex sm:px-5 sm:py-2.5"
          >
            {t.nav.cta}
          </button>
          <button
            data-testid="subpage-menu-btn"
            onClick={() => setOpen(true)}
            aria-label={t.nav.menu}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white xl:hidden"
          >
            <Menu size={18} />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            data-testid="subpage-mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[80] flex flex-col bg-ink px-6 py-6"
          >
            <div className="flex items-center justify-between">
              <Logo />
              <button
                data-testid="subpage-menu-close"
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
                    data-testid={`subpage-mobile-nav-link-${l.id}`}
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
                  data-testid="subpage-mobile-nav-link-order"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between border-b border-lime-400/40 py-4 font-display text-2xl font-extrabold uppercase tracking-tight text-lime-400"
                >
                  Bestellen
                  <ArrowUpRight size={22} />
                </Link>
              </motion.div>
            </nav>
            <div className="mt-auto flex items-center justify-between pt-6">
              <div className="flex items-center gap-1 font-mono text-xs uppercase tracking-widest">
                {["de", "en"].map((l) => (
                  <button
                    key={l}
                    data-testid={`subpage-mobile-lang-${l}`}
                    onClick={() => setLang(l)}
                    className={`px-2 py-1 transition-colors ${lang === l ? "text-chili" : "text-zinc-500 hover:text-white"}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <button
                data-testid="subpage-mobile-quote-cta"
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

export default SubpageHeader;
