import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useLanguage, useQuote } from "@/context/AppContext";
import { MaskedLine } from "@/components/Reveal";
import { images } from "@/i18n/content";

const Hero = () => {
  const { t } = useLanguage();
  const { openQuote } = useQuote();
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], reduced ? ["0%", "0%"] : ["0%", "22%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [1.05, 1.2]);
  const fade = useTransform(scrollYProgress, [0, 0.7], reduced ? [1, 1] : [1, 0]);

  return (
    <section id="top" ref={ref} className="relative flex h-[100svh] min-h-[600px] flex-col overflow-hidden">
      <motion.div style={{ y: bgY, scale: bgScale }} className="absolute inset-0">
        <video
          className="h-full w-full object-cover opacity-45"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/media/hero-poster.jpg"
          aria-hidden="true"
        >
          <source src="/media/hero.webm" type="video/webm" />
          <source src="/media/hero.mp4" type="video/mp4" />
        </video>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/30 to-ink" />

      <motion.div
        style={{ opacity: fade }}
        className="relative z-10 flex flex-1 flex-col justify-end px-4 pb-24 sm:px-8 sm:pb-28 lg:px-16"
      >
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="mb-5 font-mono text-[11px] uppercase tracking-[0.3em] text-zinc-300 sm:text-xs"
        >
          {t.hero.tagline}
        </motion.p>

        <h1 className="font-display font-extrabold uppercase leading-[0.9] tracking-tighter">
          <MaskedLine delay={0.15}>
            <span className="block text-[clamp(2.9rem,11vw,9rem)] text-white">
              {t.hero.line1}
            </span>
          </MaskedLine>
          <MaskedLine delay={0.32}>
            <span className="block text-[clamp(2.9rem,11vw,9rem)] text-chili">
              {t.hero.line2}
            </span>
          </MaskedLine>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.8 }}
          className="mt-6 max-w-md text-base leading-relaxed text-zinc-300 sm:text-lg"
        >
          {t.hero.sub}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.95, duration: 0.8 }}
          className="mt-9 flex flex-wrap items-center gap-4"
        >
          <button
            data-testid="hero-plan-cta"
            onClick={openQuote}
            className="group inline-flex items-center gap-2 rounded-full bg-chili px-7 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-chili-dark"
          >
            {t.hero.ctaPrimary}
            <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
          </button>
          <a
            data-testid="hero-food-cta"
            href="/menu"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-colors hover:border-chili hover:text-chili"
          >
            {t.hero.ctaSecondary}
          </a>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.8 }}
        className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1 text-zinc-400"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.3em]">{t.hero.scroll}</span>
        <ChevronDown size={16} className="animate-scroll-pulse text-chili" />
      </motion.div>
    </section>
  );
};

export default Hero;
