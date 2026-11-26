import { useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import SubpageHeader from "@/components/SubpageHeader";
import Footer from "@/components/Footer";
import { useLanguage, useQuote } from "@/context/AppContext";
import { menuCopy, menuDishes } from "@/i18n/menu";

const MenuPage = () => {
  const { lang } = useLanguage();
  const { openQuote } = useQuote();
  const c = menuCopy[lang];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div data-testid="menu-page" className="min-h-screen bg-ink">
      <SubpageHeader />
      <div className="px-4 py-6 sm:px-8 lg:px-16">

      <div className="mt-16 max-w-3xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-chili">{c.tag}</p>
        <h1 className="mt-4 font-display text-5xl font-extrabold uppercase tracking-tighter text-white sm:text-7xl">
          {c.title}
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-zinc-400">{c.body}</p>
      </div>

      <div className="mt-20 flex flex-col gap-16">
        {menuDishes.map((dish, i) => (
          <Reveal key={dish.id}>
            <article
              data-testid={`menu-dish-${dish.id}`}
              className="group grid items-center gap-8 md:grid-cols-12"
            >
              <div className={`overflow-hidden md:col-span-5 ${i % 2 === 1 ? "md:order-2" : ""}`}>
                <img
                  src={dish.img}
                  alt={dish.name[lang]}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="md:col-span-7">
                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs tracking-[0.2em] text-chili">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">
                    {dish.cat}
                  </span>
                </div>
                <h2 className="mt-3 font-display text-3xl font-extrabold uppercase tracking-tighter text-white sm:text-4xl">
                  {dish.name[lang]}
                </h2>
                <p className="mt-3 max-w-md text-base leading-relaxed text-zinc-400">{dish.ing[lang]}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {dish.tags[lang].map((tag) => (
                    <span key={tag} className="rounded-full bg-chili/15 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-chili">
                      {tag}
                    </span>
                  ))}
                </div>
                <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">
                  {c.includedLabel}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {dish.included.map((a) => (
                    <span key={a} className="rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                      {a}
                    </span>
                  ))}
                </div>
                <p className="mt-5 font-mono text-sm font-bold uppercase tracking-[0.2em] text-chili">{dish.price} <span className="font-normal text-zinc-500">netto</span></p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <div className="mt-24 border border-white/10 p-8 sm:p-12">
        <p data-testid="menu-note" className="max-w-2xl text-sm leading-relaxed text-zinc-500">
          {c.note}
        </p>
        <button
          data-testid="menu-quote-cta"
          onClick={openQuote}
          className="group mt-8 inline-flex items-center gap-2 rounded-full bg-chili px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-chili-dark"
        >
          {c.cta}
          <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
        </button>
      </div>
      </div>
      <Footer />
    </div>
  );
};

export default MenuPage;
