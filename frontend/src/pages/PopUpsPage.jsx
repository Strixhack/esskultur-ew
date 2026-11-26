import { useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal, SectionTag } from "@/components/Reveal";
import SubpageHeader from "@/components/SubpageHeader";
import Footer from "@/components/Footer";
import { images } from "@/i18n/content";
import { useLanguage, useQuote } from "@/context/AppContext";
import { pages } from "@/i18n/pages";

const PopUpsPage = () => {
  const { lang } = useLanguage();
  const { openQuote } = useQuote();
  const c = pages[lang].popups;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div data-testid="popups-page" className="min-h-screen bg-ink">
      <SubpageHeader back={pages[lang].back} />

      <section className="px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
        <SectionTag number="01" label={c.tag} />
        <Reveal delay={0.1}>
          <h1 className="mt-8 max-w-4xl font-display text-3xl font-extrabold uppercase leading-[0.98] tracking-tighter text-white sm:text-6xl lg:text-7xl">
            {c.title}
          </h1>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-zinc-400">{c.body}</p>
        </Reveal>
      </section>

      <section className="flex flex-col gap-6 px-4 pb-16 sm:px-8 lg:px-16">
        {c.items.map((p, i) => (
          <Reveal key={p.name} delay={0.08 * i}>
            <article
              data-testid={`popups-page-item-${i}`}
              className={`group grid items-center gap-6 border border-white/10 p-5 transition-colors hover:border-chili/50 sm:grid-cols-2 ${
                i % 2 === 1 ? "sm:[&>div:first-child]:order-2" : ""
              }`}
            >
              <div className="overflow-hidden">
                <img
                  src={images.popups[i]}
                  alt={p.name}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-2">
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">
                  {p.name}
                </h2>
                <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">{p.loc}</p>
                <p className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-chili">{p.when}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </section>

      <section className="border-t border-white/10 px-4 py-16 text-center sm:px-8 sm:py-24">
        <Reveal>
          <button
            data-testid="popups-page-cta"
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

export default PopUpsPage;
