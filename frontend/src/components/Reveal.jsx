import { useReducedMotion } from "framer-motion";
import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

export const Reveal = ({ children, delay = 0, y = 40, className }) => {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
};

export const MaskedLine = ({ children, delay = 0, className }) => {
  const reduced = useReducedMotion();
  return (
    <span className={`block overflow-hidden ${className || ""}`}>
      <motion.span
        className="block"
        initial={{ y: reduced ? 0 : "110%" }}
        animate={{ y: 0 }}
        transition={{ duration: reduced ? 0 : 1, delay: reduced ? 0 : delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
};

export const SectionTag = ({ number, label, light = false }) => (
  <Reveal>
    <div className="flex items-center gap-4">
      <span className={`font-mono text-xs uppercase tracking-[0.25em] ${light ? "text-lime-600" : "text-chili"}`}>
        {number}
      </span>
      <span
        className={`h-px w-10 ${light ? "bg-ink/30" : "bg-white/25"}`}
        aria-hidden="true"
      />
      <span
        className={`font-mono text-xs uppercase tracking-[0.25em] ${
          light ? "text-ink/60" : "text-zinc-400"
        }`}
      >
        {label}
      </span>
    </div>
  </Reveal>
);
