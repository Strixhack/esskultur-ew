import { Phone } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useLanguage } from "@/context/AppContext";

const FounderTrust = () => {
  const { lang } = useLanguage();
  const isDE = lang === "de";

  return (
    <section data-testid="founder-trust" className="border-t border-white/10 px-4 py-16 sm:px-8 sm:py-24 lg:px-16">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-20">
        <Reveal className="shrink-0">
          <div className="relative h-64 w-48 overflow-hidden border border-white/10 sm:h-80 sm:w-60">
            <img
              src="/media/real-service-pasta.jpg"
              alt="Erk Warzel — Küchenchef und Gründer"
              className="h-full w-full object-cover object-top grayscale"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4">
              <p className="font-display text-sm font-bold uppercase tracking-tight text-white">Erk Warzel</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                {isDE ? "Koch · Eventmanager · Gründer" : "Chef · Event manager · Founder"}
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-chili">
              {isDE ? "Direkter Kontakt" : "Direct contact"}
            </p>
            <blockquote className="mt-6 font-display text-2xl font-extrabold uppercase leading-[1.1] tracking-tighter text-white sm:text-4xl">
              {isDE
                ? '„Du redest mit mir — nicht mit dem Vertrieb.“'
                : '“You talk to me — not to sales.”'}
            </blockquote>
            <p className="mt-5 text-base leading-relaxed text-zinc-400">
              {isDE
                ? "Erk Warzel, gelernter Hotelkoch und Eventmanager, ist dein persönlicher Ansprechpartner — von der Anfrage bis zur Rechnung."
                : "Erk Warzel, trained hotel chef and event manager, is your personal contact — from first enquiry to final invoice."}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="tel:+4915563392191"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 font-mono text-xs uppercase tracking-[0.15em] text-white transition-colors hover:border-chili hover:text-chili"
              >
                <Phone size={14} />
                0155 6339 2191
              </a>
              <a
                href="https://wa.me/4915563392191?text=Hallo%2C%20ich%20möchte%20ein%20Angebot%20für%20ein%20Event%20anfragen."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 font-mono text-xs uppercase tracking-[0.15em] text-zinc-300 transition-colors hover:border-chili hover:text-chili"
              >
                WhatsApp
              </a>
            </div>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.15em] text-zinc-600">
              {isDE ? "Mo–Fr 9–18 Uhr" : "Mon–Fri 9am–6pm"}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default FounderTrust;
