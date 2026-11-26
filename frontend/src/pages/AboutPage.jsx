import { useEffect } from "react";
import { Reveal, SectionTag } from "@/components/Reveal";
import SubpageHeader from "@/components/SubpageHeader";
import Footer from "@/components/Footer";
import SocialGrid from "@/components/SocialGrid";
import { images } from "@/i18n/content";
import { useLanguage } from "@/context/AppContext";
import { pages } from "@/i18n/pages";

const AboutPage = () => {
  const { lang } = useLanguage();
  const c = pages[lang].about;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div data-testid="about-page" className="min-h-screen bg-ink">
      <SubpageHeader back={pages[lang].back} />

      <section className="px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
        <SectionTag number="01" label={c.tag} />
        <div className="mt-10 grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal delay={0.1}>
              <h1 className="font-display text-3xl font-extrabold uppercase leading-[0.98] tracking-tighter text-white sm:text-5xl">
                {c.title}
              </h1>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-zinc-400">{c.body}</p>
            </Reveal>
            <Reveal delay={0.3}>
              <p className="mt-14 font-mono text-xs uppercase tracking-[0.25em] text-chili">
                {c.philosophyTitle}
              </p>
              <ul className="mt-4 space-y-2">
                {c.philosophy.map((line) => (
                  <li key={line} className="font-display text-2xl font-bold uppercase tracking-tight text-white sm:text-3xl">
                    {line}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.35}>
              <blockquote className="mt-14 border-l-2 border-chili pl-6">
                <p className="font-display text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
                  {c.erkQuote}
                </p>
                <footer className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
                  {c.erkByline}
                </footer>
              </blockquote>
            </Reveal>
          </div>
          <div className="relative lg:col-span-5">
            <Reveal>
              <div className="w-4/5 overflow-hidden">
                <img src={images.about[0]} alt="Esskultur kitchen team at work" loading="lazy" className="aspect-[4/5] w-full object-cover" />
              </div>
            </Reveal>
            <Reveal delay={0.2} className="absolute -bottom-8 right-0 w-1/2">
              <div className="overflow-hidden border-4 border-ink">
                <img src={images.about[1]} alt="Fresh food being prepared" loading="lazy" className="aspect-square w-full object-cover" />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
        <SectionTag number="02" label={c.timelineTag} />
        <div className="mt-10 grid gap-10 sm:grid-cols-3">
          {c.timeline.map((t, i) => (
            <Reveal key={t.year} delay={0.08 * i}>
              <div data-testid={`about-timeline-${i}`} className="border-t-2 border-chili pt-6">
                <p className="font-display text-5xl font-extrabold tracking-tighter text-white">{t.year}</p>
                <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">{t.v}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-white/10 px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
        <SectionTag number="03" label={c.facts.tag} />
        <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {c.facts.items.map((f, i) => (
            <Reveal key={f.k} delay={0.07 * i}>
              <div data-testid={`about-fact-${i}`}>
                <p className="font-mono text-xs uppercase tracking-[0.25em] text-chili">{f.k}</p>
                <p className="mt-3 font-display text-xl font-bold uppercase leading-tight tracking-tight text-white">
                  {f.v}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-white/10 px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
        <SectionTag number="04" label="Impressionen" />
        <div className="mt-10 grid auto-rows-[180px] grid-cols-2 gap-3 sm:auto-rows-[220px] md:grid-cols-4">
          {images.impressions.map((p, i) => (
            <Reveal key={p.src} delay={0.06 * i} className={p.cls || undefined}>
              <div data-testid={`impression-${i}`} className="group h-full w-full overflow-hidden">
                <img
                  src={p.src}
                  alt="Esskultur EW Impression"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <SocialGrid />

      <Footer />
    </div>
  );
};

export default AboutPage;
