import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useLanguage } from "@/context/AppContext";

const LegalPage = ({ type }) => {
  const { t } = useLanguage();
  const page = t.legal[type];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [type]);

  return (
    <div data-testid={`legal-${type}`} className="min-h-screen bg-ink px-4 py-8 sm:px-8 lg:px-16">
      <div className="flex items-center justify-between">
        <Link to="/" data-testid="legal-logo" aria-label="Esskultur EW">
          <Logo />
        </Link>
        <Link
          data-testid="legal-back"
          to="/"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400 transition-colors hover:text-chili"
        >
          <ArrowLeft size={14} /> {t.legal.back}
        </Link>
      </div>

      <div className="mx-auto mt-20 max-w-3xl pb-24">
        <h1 className="font-display text-4xl font-extrabold uppercase tracking-tighter text-white sm:text-6xl">
          {page.title}
        </h1>
        {page.note && (
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-chili">
            {page.note}
          </p>
        )}
        <div className="mt-14 space-y-12">
          {page.blocks.map((b) => (
            <div key={b.h}>
              <h2 className="font-display text-xl font-bold uppercase tracking-tight text-white">
                {b.h}
              </h2>
              <p className="mt-4 whitespace-pre-line leading-relaxed text-zinc-400">
                {b.p}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LegalPage;
