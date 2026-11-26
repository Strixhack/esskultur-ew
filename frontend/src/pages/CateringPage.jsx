import { useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal, SectionTag } from "@/components/Reveal";
import SubpageHeader from "@/components/SubpageHeader";
import Footer from "@/components/Footer";
import { images } from "@/i18n/content";
import { useLanguage, useQuote } from "@/context/AppContext";
import { pages } from "@/i18n/pages";

const CateringPage = () => {
  const { lang } = useLanguage();
  const { openQuote } = useQuote();
  const c = pages[lang].catering;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div data-testid="catering-page" className="min-h-screen bg-ink">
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
        <Reveal delay={0.3}>
          <button
            data-testid="catering-page-cta"
            onClick={openQuote}
            className="group mt-10 inline-flex items-center gap-2 rounded-full bg-chili px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-chili-dark"
          >
            {c.cta}
            <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
          </button>
        </Reveal>
      </section>

      <Reveal className="px-4 sm:px-8 lg:px-16">
        <div className="overflow-hidden">
          <img
            src={images.services.catering}
            alt="Catering buffet at an event"
            loading="lazy"
            className="aspect-[21/9] w-full object-cover"
          />
        </div>
      </Reveal>

      <section className="px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
        <SectionTag number="02" label={c.typesTitle} />
        <ul className="mt-10">
          {c.types.map((type, i) => (
            <Reveal key={type} delay={0.05 * i}>
              <li
                data-testid={`catering-type-${i}`}
                className="group flex items-center justify-between border-b border-white/10 py-5 transition-colors hover:border-chili/60"
              >
                <span className="font-display text-2xl font-bold uppercase tracking-tight text-zinc-300 transition-all duration-300 group-hover:translate-x-2 group-hover:text-white sm:text-4xl">
                  {type}
                </span>
                <span className="font-mono text-xs text-zinc-600 transition-colors group-hover:text-chili">
                  0{i + 1}
                </span>
              </li>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="border-t border-white/10 px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
        <SectionTag number="03" label={c.stepsTag} />
        <h2 className="mt-8 max-w-3xl font-display text-3xl font-extrabold uppercase leading-[1.02] tracking-tighter text-white sm:text-5xl">
          {c.stepsTitle}
        </h2>
        <ul className="mt-12 grid gap-px overflow-hidden border border-white/10 bg-white/10 lg:grid-cols-3">
          {c.steps.map((s, i) => (
            <Reveal key={s.t} delay={0.08 * i} className="bg-ink">
              <li data-testid={`catering-step-${i}`} className="flex h-full flex-col gap-6 bg-ink p-8">
                <span className="font-display text-5xl font-extrabold tracking-tighter text-chili">{i + 1}</span>
                <h3 className="font-display text-xl font-bold uppercase tracking-tight text-white">{s.t}</h3>
                <p className="text-base leading-relaxed text-zinc-400">{s.d}</p>
              </li>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="bg-bone px-4 py-16 text-ink sm:px-8 sm:py-24 lg:px-16">
        <SectionTag number="04" label={c.corporate.tag} light />
        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal delay={0.1}>
              <h2 className="font-display text-3xl font-extrabold uppercase leading-[1.02] tracking-tighter sm:text-5xl">
                {c.corporate.title}
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-8 max-w-lg text-lg leading-relaxed text-zinc-600">{c.corporate.body}</p>
            </Reveal>
            <Reveal delay={0.3}>
              <button
                data-testid="corporate-page-cta"
                onClick={openQuote}
                className="group mt-10 inline-flex items-center gap-2 rounded-full bg-ink px-7 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-colors hover:bg-chili hover:text-ink"
              >
                {c.corporate.cta}
                <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </button>
            </Reveal>
          </div>
          <div className="grid content-start gap-px overflow-hidden border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:col-span-6">
            {c.corporate.features.map((f, i) => (
              <Reveal key={f.k} delay={0.08 * i}>
                <div data-testid={`catering-feature-${i}`} className="flex h-full flex-col justify-between gap-6 bg-bone p-7 transition-colors duration-300 hover:bg-white">
                  <span className="font-mono text-xs uppercase tracking-[0.25em] text-lime-600">0{i + 1}</span>
                  <div>
                    <h3 className="font-display text-xl font-bold uppercase tracking-tight">{f.k}</h3>
                    <p className="mt-2 text-base leading-relaxed text-zinc-500">{f.v}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
        <SectionTag number="05" label={c.guaranteesTag} />
        <h2 className="mt-8 max-w-3xl font-display text-3xl font-extrabold uppercase leading-[1.02] tracking-tighter text-white sm:text-5xl">
          {c.guaranteesTitle}
        </h2>
        <ul className="mt-12 grid gap-6 lg:grid-cols-3">
          {c.guarantees.map((g, i) => (
            <Reveal key={g.t} delay={0.08 * i}>
              <li data-testid={`catering-guarantee-${i}`} className="flex h-full flex-col gap-4 border border-white/10 p-8 transition-colors duration-300 hover:border-chili/60">
                <h3 className="font-display text-xl font-bold uppercase tracking-tight text-chili">{g.t}</h3>
                <p className="text-base leading-relaxed text-zinc-400">{g.d}</p>
              </li>
            </Reveal>
          ))}
        </ul>
      </section>

      <Footer />
    </div>
  );
};

export default CateringPage;
