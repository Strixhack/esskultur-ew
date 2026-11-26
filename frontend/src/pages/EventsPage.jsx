import { useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal, SectionTag } from "@/components/Reveal";
import SubpageHeader from "@/components/SubpageHeader";
import Footer from "@/components/Footer";
import ExperienceGrid from "@/components/ExperienceGrid";
import { useLanguage, useQuote } from "@/context/AppContext";
import { pages } from "@/i18n/pages";

const EventsPage = () => {
  const { lang } = useLanguage();
  const { openQuote } = useQuote();
  const c = pages[lang].events;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div data-testid="events-page" className="min-h-screen bg-ink">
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
        <Reveal delay={0.25}>
          <p className="mt-12 font-mono text-xs uppercase tracking-[0.25em] text-chili">{c.chipsTitle}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {c.chips.map((chip) => (
              <span
                key={chip}
                data-testid={`events-chip-${chip.toLowerCase().replace(/[^a-z]/g, "-")}`}
                className="rounded-full border border-white/15 px-4 py-2 text-sm text-zinc-300"
              >
                {chip}
              </span>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.3}>
          <button
            data-testid="events-page-cta"
            onClick={openQuote}
            className="group mt-10 inline-flex items-center gap-2 rounded-full bg-chili px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-chili-dark"
          >
            {c.cta}
            <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
          </button>
        </Reveal>
      </section>

      <ExperienceGrid />

      <Footer />
    </div>
  );
};

export default EventsPage;
