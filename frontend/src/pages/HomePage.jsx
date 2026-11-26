import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Intro from "@/components/Intro";
import Services from "@/components/Services";
import Guarantees from "@/components/Guarantees";
import FounderTrust from "@/components/FounderTrust";
import PriceCalc from "@/components/PriceCalc";
import Footer from "@/components/Footer";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useLanguage, useQuote } from "@/context/AppContext";
import { pages } from "@/i18n/pages";

const HomePage = () => {
  const { t, lang } = useLanguage();
  const { openQuote } = useQuote();
  const closing = pages[lang].closing;

  return (
    <div data-testid="homepage">
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Intro />
        <Services />
        <FounderTrust />
        <PriceCalc />
        <Guarantees />
        <section data-testid="christmas-promo" className="border-y border-white/10 px-4 py-16 sm:px-8 sm:py-20 lg:px-16">
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-chili">{t.promo.tag}</p>
            <button
              data-testid="christmas-promo-cta"
              onClick={() => openQuote({ event_type: "christmas" })}
              className="group mt-6 flex w-full flex-wrap items-end justify-between gap-8 text-left"
            >
              <h2 className="max-w-4xl font-display text-3xl font-extrabold uppercase leading-[1.02] tracking-tighter text-white sm:text-5xl lg:text-6xl">
                {t.promo.title}{" "}
                <span className="text-chili">{t.promo.accent}</span>
              </h2>
              <span className="inline-flex items-center gap-2 rounded-full bg-chili px-7 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors group-hover:bg-chili-dark">
                {t.promo.cta}
                <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </span>
            </button>
            <p data-testid="christmas-promo-reference" className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
              {t.promo.reference}
            </p>
          </Reveal>
        </section>
        <section data-testid="closing-cta" className="px-4 py-20 sm:px-8 sm:py-28 lg:px-16">
          <Reveal>
            <h2 className="max-w-4xl font-display text-3xl font-extrabold uppercase leading-[1.0] tracking-tighter text-white sm:text-5xl lg:text-6xl">
              {closing.title}
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <button
              data-testid="closing-quote-cta"
              onClick={openQuote}
              className="group mt-10 inline-flex items-center gap-2 rounded-full bg-chili px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-chili-dark"
            >
              {closing.cta}
              <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </button>
          </Reveal>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default HomePage;
