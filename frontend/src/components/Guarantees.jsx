import { Reveal } from "@/components/Reveal";
import { useLanguage } from "@/context/AppContext";

const GUARANTEES_DE = [
  {
    num: "24h",
    title: "24-Stunden-Garantie",
    body: "Kommt dein Angebot später als 24 Stunden nach der Anfrage, bekommst du 10 % auf den Gesamtpreis.",
  },
  {
    num: "🤝",
    title: "Probeessen-Garantie",
    body: "Schmeckt das Probeessen nicht, ist die Buchung ohne Kosten vom Tisch. Keine Anzahlung vorher.",
  },
  {
    num: "€",
    title: "Fixpreis-Garantie",
    body: "Der Preis pro Person im Angebot ist der Preis auf der Rechnung. Nachberechnung gibt es bei uns nicht.",
  },
];

const GUARANTEES_EN = [
  {
    num: "24h",
    title: "24-hour guarantee",
    body: "If your quote arrives later than 24 hours after your request, you get 10% off the total price.",
  },
  {
    num: "🤝",
    title: "Tasting guarantee",
    body: "If you don't enjoy the tasting, the booking is cancelled at no cost. No deposit required beforehand.",
  },
  {
    num: "€",
    title: "Fixed price guarantee",
    body: "The per-person price in the quote is the price on the invoice. No hidden charges — ever.",
  },
];

const Guarantees = () => {
  const { lang } = useLanguage();
  const items = lang === "de" ? GUARANTEES_DE : GUARANTEES_EN;
  const tag = lang === "de" ? "Die Garantie" : "The guarantee";
  const title = lang === "de"
    ? "Das Risiko liegt bei uns. Nicht bei deiner Feier."
    : "The risk is on us. Not on your event.";

  return (
    <section data-testid="guarantees-section" className="border-t border-white/10 px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-chili">{tag}</p>
        <h2 className="mt-5 max-w-3xl font-display text-3xl font-extrabold uppercase leading-[1.0] tracking-tighter text-white sm:text-5xl">
          {title}
        </h2>
      </Reveal>
      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        {items.map((g, i) => (
          <Reveal key={g.title} delay={0.1 * i}>
            <div className="border border-white/10 p-7 transition-colors hover:border-chili/40">
              <span className="font-display text-3xl font-extrabold text-chili">{g.num}</span>
              <h3 className="mt-4 font-display text-lg font-bold uppercase tracking-tight text-white">
                {g.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">{g.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

export default Guarantees;
