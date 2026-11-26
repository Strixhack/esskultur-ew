import { useLanguage } from "@/context/AppContext";

const Marquee = () => {
  const { t } = useLanguage();
  const items = [...t.marquee, ...t.marquee, ...t.marquee, ...t.marquee];

  return (
    <div
      data-testid="editorial-marquee"
      className="overflow-hidden border-y border-white/10 py-5"
      aria-hidden="true"
    >
      <div className="animate-marquee flex w-max items-center gap-10 pr-10">
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-10">
            <span
              className={`whitespace-nowrap font-display text-4xl font-extrabold uppercase tracking-tighter sm:text-6xl ${
                i % 2 === 0
                  ? "text-white"
                  : "text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.3)]"
              }`}
            >
              {item}
            </span>
            <span className="h-3 w-3 rotate-45 bg-chili" />
          </span>
        ))}
      </div>
    </div>
  );
};

export default Marquee;
