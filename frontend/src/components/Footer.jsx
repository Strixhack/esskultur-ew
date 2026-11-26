import { Link } from "react-router-dom";
import { ArrowUp, Instagram } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useLanguage } from "@/context/AppContext";
import { NAV_PATHS } from "@/i18n/pages";

const Footer = () => {
  const { t, lang, setLang } = useLanguage();

  return (
    <footer data-testid="footer" className="border-t border-white/10 bg-ink px-4 pb-24 pt-16 sm:px-8 md:pb-10 lg:px-16">
      <div className="flex flex-wrap items-start justify-between gap-10">
        <div>
          <Logo />
          <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
            {t.footer.line}
          </p>
        </div>

        <nav className="flex flex-col gap-2" aria-label="Footer">
          <span className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-chili">
            {t.footer.menu}
          </span>
          {t.nav.links.map((l) => (
            <Link
              key={l.id}
              to={NAV_PATHS[l.id] || l.href}
              data-testid={`footer-link-${l.id}`}
              className="text-base text-zinc-400 transition-colors hover:text-white"
            >
              {l.label}
            </Link>
          ))}
          <Link data-testid="footer-link-order" to="/bestellen" className="text-base text-lime-400 transition-colors hover:text-white">
            Bestellen
          </Link>
        </nav>

        <div className="flex flex-col gap-2">
          <span className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-chili">
            {t.footer.legal}
          </span>
          <Link data-testid="footer-impressum" to="/impressum" className="text-base text-zinc-400 transition-colors hover:text-white">
            {t.footer.impressum}
          </Link>
          <Link data-testid="footer-datenschutz" to="/datenschutz" className="text-base text-zinc-400 transition-colors hover:text-white">
            {t.footer.datenschutz}
          </Link>
          <Link data-testid="footer-agb" to="/agb" className="text-base text-zinc-400 transition-colors hover:text-white">
            AGB
          </Link>
          <Link data-testid="footer-admin" to="/admin" className="text-sm text-zinc-600 transition-colors hover:text-white">
            Admin
          </Link>
        </div>

        <div className="flex flex-col gap-2">
          <span className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-chili">
            {t.footer.social}
          </span>
          <a
            data-testid="footer-instagram"
            href="https://www.instagram.com/esskultur_berlin/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-base text-zinc-400 transition-colors hover:text-white"
          >
            <Instagram size={14} /> Instagram
          </a>
          <div className="mt-4 flex items-center gap-1 font-mono text-xs uppercase tracking-widest">
            {["de", "en"].map((l) => (
              <button
                key={l}
                data-testid={`footer-lang-${l}`}
                onClick={() => setLang(l)}
                className={`px-2 py-1 transition-colors ${lang === l ? "text-chili" : "text-zinc-500 hover:text-white"}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="mt-16 select-none whitespace-nowrap text-center font-display text-[clamp(2.5rem,9vw,8rem)] font-extrabold uppercase leading-none tracking-tighter text-white/[0.06]"
      >
        Esskultur
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
        <p className="font-mono text-xs text-zinc-600">{t.footer.rights}</p>
        <Link
          data-testid="footer-top-link"
          to="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-zinc-500 transition-colors hover:text-chili"
        >
          {t.footer.top} <ArrowUp size={13} />
        </Link>
      </div>
    </footer>
  );
};

export default Footer;
