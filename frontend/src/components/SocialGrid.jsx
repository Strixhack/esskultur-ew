import { Instagram } from "lucide-react";
import { Reveal, SectionTag } from "@/components/Reveal";
import { images } from "@/i18n/content";
import { useLanguage } from "@/context/AppContext";

const SPANS = [
  "col-span-2 row-span-2",
  "",
  "",
  "",
  "",
  "",
  "",
  "col-span-2",
];

const SocialGrid = () => {
  const { t } = useLanguage();

  return (
    <section id="social" data-testid="social-section" className="px-4 py-20 sm:px-8 sm:py-32 lg:px-16">
      <SectionTag number="09" label={t.social.tag} />
      <div className="mt-10 flex flex-wrap items-end justify-between gap-8">
        <Reveal delay={0.1}>
          <h2 className="font-display text-3xl font-extrabold uppercase leading-[1.02] tracking-tighter text-white sm:text-5xl lg:text-6xl">
            {t.social.title}
          </h2>
        </Reveal>
        <Reveal delay={0.2}>
          <a
            data-testid="social-instagram-cta"
            href="https://www.instagram.com/esskultur_berlin/"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-3 rounded-full border border-white/20 px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-colors hover:border-chili hover:text-chili"
          >
            <Instagram size={16} />
            {t.social.handle}
          </a>
        </Reveal>
      </div>

      <div className="mt-14 grid auto-rows-[140px] grid-cols-2 gap-3 sm:auto-rows-[180px] md:grid-cols-4">
        {images.social.map((src, i) => (
          <a
            key={`${src}-${i}`}
            data-testid={`social-img-${i}`}
            href="https://www.instagram.com/esskultur_berlin/"
            target="_blank"
            rel="noopener noreferrer"
            className={`group relative overflow-hidden ${SPANS[i]}`}
          >
            <img
              src={src}
              alt="Esskultur EW on social media"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-ink/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <Instagram size={26} className="text-chili" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
};

export default SocialGrid;
