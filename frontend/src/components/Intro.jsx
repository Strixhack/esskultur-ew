import { Reveal, SectionTag } from "@/components/Reveal";
import { images } from "@/i18n/content";
import { useLanguage } from "@/context/AppContext";

const Intro = () => {
  const { t } = useLanguage();

  return (
    <section id="intro" data-testid="intro-section" className="px-4 py-20 sm:px-8 sm:py-32 lg:px-16">
      <SectionTag number="01" label={t.intro.tag} />
      <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <Reveal delay={0.1}>
            <h2 className="font-display text-3xl font-extrabold uppercase leading-[1.02] tracking-tighter text-white sm:text-5xl lg:text-6xl">
              {t.intro.titleA}
              <span className="relative mt-1 inline-block text-chili">
                {" "}
                {t.intro.titleB}
                <span className="absolute -bottom-1 left-0 h-1 w-full bg-chili/40" aria-hidden="true" />
              </span>
            </h2>
          </Reveal>
          <Reveal delay={0.25}>
            <p className="mt-10 max-w-xl text-lg leading-relaxed text-zinc-400 sm:text-xl">
              {t.intro.body}
            </p>
          </Reveal>
        </div>
        <div className="lg:col-span-5">
          <Reveal delay={0.2} className="relative">
            <div className="absolute -left-3 -top-3 h-full w-full border border-chili/50" aria-hidden="true" />
            <div className="group relative overflow-hidden">
              <img
                src={images.intro}
                alt="Esskultur EW — Plating a banquet line for catering"
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default Intro;
