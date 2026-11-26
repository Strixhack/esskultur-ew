import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useLanguage, useQuote } from "@/context/AppContext";

const FORMATS = {
  fingerfood: { de: "Fingerfood", en: "Finger food", pp: 20 },
  office:     { de: "Office-Lunch", en: "Office lunch", pp: 18 },
  burger:     { de: "Burger-Station", en: "Burger station", pp: 14 },
  buffet:     { de: "Buffet", en: "Buffet", pp: 30 },
  menu:       { de: "Gesetztes Menü", en: "Set menu", pp: 89 },
};

const PriceCalc = () => {
  const { lang } = useLanguage();
  const { openQuote } = useQuote();
  const [guests, setGuests] = useState(60);
  const [format, setFormat] = useState("buffet");
  const isDE = lang === "de";

  const pp = FORMATS[format].pp;
  const total = guests * pp;

  return (
    <section data-testid="price-calc" className="border-t border-white/10 px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-chili">
          {isDE ? "Preise · Netto" : "Pricing · Net"}
        </p>
        <h2 className="mt-5 max-w-3xl font-display text-3xl font-extrabold uppercase leading-[1.0] tracking-tighter text-white sm:text-5xl">
          {isDE
            ? "Was kostet veganes Catering in Berlin?"
            : "What does vegan catering in Berlin cost?"}
        </h2>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400">
          {isDE
            ? "Die meisten Caterer nennen keinen Preis, bis du angefragt hast. Wir rechnen offen. Der Richtpreis steht so auch im Angebot."
            : "Most caterers won't quote a price until you've submitted a request. We're transparent. The estimate below is what goes in your quote."}
        </p>
      </Reveal>

      <Reveal delay={0.15}>
        <div className="mt-10 max-w-2xl space-y-8 border border-white/10 p-7">
          <div>
            <label className="mb-3 flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
                {isDE ? "Gästeanzahl" : "Number of guests"}
              </span>
              <span className="font-display text-2xl font-extrabold text-white">{guests}</span>
            </label>
            <input
              data-testid="price-calc-guests"
              type="range"
              min={12}
              max={400}
              step={1}
              value={guests}
              onChange={(e) => setGuests(parseInt(e.target.value, 10))}
              className="w-full accent-chili"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] uppercase text-zinc-700">
              <span>12</span><span>400</span>
            </div>
          </div>

          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
              {isDE ? "Format" : "Format"}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Object.entries(FORMATS).map(([key, f]) => (
                <button
                  key={key}
                  data-testid={`price-calc-format-${key}`}
                  type="button"
                  onClick={() => setFormat(key)}
                  className={`border p-3 text-left transition-all ${
                    format === key
                      ? "border-chili bg-chili/10"
                      : "border-white/10 hover:border-white/30"
                  }`}
                >
                  <p className="text-sm font-medium text-white">{f[lang] || f.de}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-zinc-500">ab {f.pp} € p.P.</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                {isDE ? "Richtpreis gesamt · netto" : "Estimated total · net"}
              </p>
              <p className="mt-1 font-display text-4xl font-extrabold tracking-tight text-chili">
                {total.toLocaleString("de-DE")} €
              </p>
              <p className="mt-1 font-mono text-xs text-zinc-600">
                {pp} € × {guests} {isDE ? "Gäste" : "guests"} · {isDE ? "Fixpreis-Garantie" : "Fixed price guarantee"}
              </p>
            </div>
            <button
              data-testid="price-calc-cta"
              onClick={openQuote}
              className="group inline-flex items-center gap-2 rounded-full bg-chili px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-chili-dark"
            >
              {isDE ? "Festes Angebot holen" : "Get a fixed quote"}
              <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.2}>
        <p className="mt-5 max-w-2xl text-xs leading-relaxed text-zinc-700">
          {isDE
            ? "Inklusive: Anlieferung Berlin, Wärmebehälter, Servierplatten, Vorlegebesteck, Abholung. Zubuchbar: Servicekräfte, Geschirr, Getränke. Preis netto zzgl. MwSt."
            : "Included: delivery in Berlin, chafing dishes, serving platters, utensils, collection. Add-ons: service staff, crockery, drinks. Price net plus VAT."}
        </p>
      </Reveal>
    </section>
  );
};

export default PriceCalc;
