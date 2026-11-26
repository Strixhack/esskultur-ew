import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Reveal, SectionTag } from "@/components/Reveal";
import { images } from "@/i18n/content";
import { useLanguage } from "@/context/AppContext";

const SERVICE_PATHS = {
  catering: "/catering",
  food_trucks: "/food-trucks",
  pop_ups: "/pop-ups",
  events: "/events",
};

const Services = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <section id="services" data-testid="services-section" className="px-4 py-20 sm:px-8 sm:py-32 lg:px-16">
      <SectionTag number="02" label={t.services.tag} />
      <Reveal delay={0.1}>
        <h2 className="mt-8 max-w-3xl font-display text-3xl font-extrabold uppercase leading-[1.02] tracking-tighter text-white sm:text-5xl lg:text-6xl">
          {t.services.title}
        </h2>
      </Reveal>

      <div className="mt-14">
        {t.services.items.map((item, i) => (
          <Reveal key={item.key} delay={0.06 * i}>
            <button
              data-testid={`service-row-${item.key}`}
              onClick={() => navigate(SERVICE_PATHS[item.key])}
              className="group relative flex w-full items-center gap-5 border-t border-white/10 py-8 text-left transition-colors last:border-b hover:bg-white/[0.03] sm:gap-10 sm:py-10"
            >
              <span className="font-mono text-xs tracking-[0.2em] text-chili">
                0{i + 1}
              </span>
              <span className="flex-1">
                <span className="block font-display text-3xl font-extrabold uppercase tracking-tighter text-white transition-transform duration-500 group-hover:translate-x-2 sm:text-5xl lg:text-6xl">
                  {item.title}
                </span>
                <span className="mt-2 block max-w-md text-base leading-relaxed text-zinc-400">
                  {item.desc}
                </span>
              </span>
              <span className="hidden h-40 w-64 shrink-0 overflow-hidden lg:block">
                <img
                  src={images.services[item.key]}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full scale-110 object-cover opacity-0 transition-all duration-700 group-hover:scale-100 group-hover:opacity-100"
                />
              </span>
              <ArrowUpRight
                size={30}
                className="shrink-0 text-zinc-600 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-chili"
              />
              <span className="absolute inset-x-0 top-0 block h-px w-0 bg-chili transition-all duration-700 group-hover:w-full" aria-hidden="true" />
            </button>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

export default Services;
