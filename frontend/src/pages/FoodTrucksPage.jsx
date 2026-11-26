import { useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal, SectionTag } from "@/components/Reveal";
import SubpageHeader from "@/components/SubpageHeader";
import Footer from "@/components/Footer";
import { images } from "@/i18n/content";
import { useLanguage, useQuote } from "@/context/AppContext";
import { pages } from "@/i18n/pages";

const FoodTrucksPage = () => {
  const { lang } = useLanguage();
  const { openQuote } = useQuote();
  const c = pages[lang].trucks;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div data-testid="food-trucks-page" className="min-h-screen bg-ink">
      <SubpageHeader back={pages[lang].back} />

      <section className="px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
        <SectionTag number="01" label={c.tag} />
        <Reveal delay={0.1}>
          <h1 className="mt-8 max-w-4xl font-display text-3xl font-extrabold uppercase leading-[0.98] tracking-tighter text-white sm:text-6xl lg:text-7xl">
            {c.title}
          </h1>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-zinc-400">{c.note}</p>
        </Reveal>
      </section>

      <section className="grid gap-6 px-4 pb-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-3 lg:px-16">
        {c.items.map((truck, i) => (
          <Reveal key={truck.name} delay={0.08 * i}>
            <article data-testid={`trucks-page-card-${i}`} className="group border border-white/10 transition-colors hover:border-chili/50">
              <div className="relative overflow-hidden">
                <img
                  src={images.trucks[i]}
                  alt={truck.name}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute left-4 top-4 bg-ink/70 px-3 py-1 font-mono text-xs uppercase tracking-[0.2em] text-chili backdrop-blur-sm">
                  {truck.concept}
                </span>
              </div>
              <div className="p-6">
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-white">
                  {truck.name}
                </h2>
                <dl className="mt-4 space-y-2 border-t border-white/10 pt-4">
                  <div className="flex justify-between gap-4 text-base">
                    <dt className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">{c.labels.food}</dt>
                    <dd className="text-right text-zinc-300">{truck.food}</dd>
                  </div>
                  <div className="flex justify-between gap-4 text-base">
                    <dt className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">{c.labels.fit}</dt>
                    <dd className="text-right text-zinc-300">{truck.fit}</dd>
                  </div>
                </dl>
              </div>
            </article>
          </Reveal>
        ))}
      </section>

      <section className="border-t border-white/10 px-4 py-16 text-center sm:px-8 sm:py-24">
        <Reveal>
          <button
            data-testid="trucks-page-cta"
            onClick={openQuote}
            className="group inline-flex items-center gap-2 rounded-full bg-chili px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-chili-dark"
          >
            {c.cta}
            <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
          </button>
        </Reveal>
      </section>

      <Footer />
    </div>
  );
};

export default FoodTrucksPage;
