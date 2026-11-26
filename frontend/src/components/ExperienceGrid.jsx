import { Reveal, SectionTag } from "@/components/Reveal";
import { images } from "@/i18n/content";
import { useLanguage } from "@/context/AppContext";

const ASPECTS = ["aspect-[3/4]", "aspect-square", "aspect-[4/5]", "aspect-[3/4]", "aspect-square", "aspect-[4/5]"];
const ALTS = [
  "Concert crowd at night event",
  "Guests celebrating with sparklers",
  "Friends toasting at an event",
  "Kitchen team preparing fresh food",
  "Chef plating a dish",
  "Conference crowd at corporate event",
];

const ExperienceGrid = () => {
  const { t } = useLanguage();

  return (
    <section id="experience" data-testid="experience-section" className="px-4 py-20 sm:px-8 sm:py-32 lg:px-16">
      <SectionTag number="08" label={t.experience.tag} />
      <div className="mt-10 flex flex-wrap items-end justify-between gap-8">
        <Reveal delay={0.1}>
          <h2 className="font-display text-3xl font-extrabold uppercase leading-[1.02] tracking-tighter text-white sm:text-5xl lg:text-6xl">
            {t.experience.title}
          </h2>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="max-w-md text-base leading-relaxed text-zinc-400 sm:text-lg">
            {t.experience.body}
          </p>
        </Reveal>
      </div>

      <div className="mt-14 columns-2 gap-4 md:columns-3">
        {images.experience.map((src, i) => (
          <Reveal key={src} delay={0.05 * i} className="mb-4 break-inside-avoid">
            <div className="group overflow-hidden" data-testid={`experience-img-${i}`}>
              <img
                src={src}
                alt={ALTS[i]}
                loading="lazy"
                className={`${ASPECTS[i]} w-full object-cover transition-transform duration-700 group-hover:scale-105`}
              />
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

export default ExperienceGrid;
