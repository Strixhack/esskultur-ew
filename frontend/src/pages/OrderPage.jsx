import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import SubpageHeader from "@/components/SubpageHeader";
import Footer from "@/components/Footer";
import { Reveal, SectionTag } from "@/components/Reveal";
import { API } from "@/context/AuthContext";

const PLANT = "#a3e635";

const imgUrl = (id) => `https://images.unsplash.com/${id}?q=80&w=600&auto=format&fit=crop`;

const Stepper = ({ value, onChange, min = 1, max = 10, testid }) => (
  <div className="flex items-center gap-2" data-testid={testid}>
    <button
      type="button"
      data-testid={`${testid}-minus`}
      onClick={() => onChange(Math.max(min, value - 1))}
      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-lime-400 hover:text-lime-400"
    >
      <Minus size={13} />
    </button>
    <span className="w-8 text-center font-mono text-sm text-white">{value}</span>
    <button
      type="button"
      data-testid={`${testid}-plus`}
      onClick={() => onChange(Math.min(max, value + 1))}
      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-lime-400 hover:text-lime-400"
    >
      <Plus size={13} />
    </button>
  </div>
);

const OrderPage = () => {
  const [menu, setMenu] = useState(null);
  const [format, setFormat] = useState(null);
  const [guests, setGuests] = useState(50);
  const [items, setItems] = useState({});
  const [contact, setContact] = useState({ name: "", email: "", phone: "", company: "", date: "", location: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [result, setResult] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch(`${API}/order-menu`).then((r) => r.json()).then(setMenu).catch(() => setMenu(null));
  }, []);

  const estimate = useMemo(() => {
    if (!menu || !format) return 0;
    const fmt = menu.formats.find((f) => f.id === format);
    let pp = fmt.base_pp;
    for (const [dishId, sel] of Object.entries(items)) {
      const dish = menu.dishes.find((d) => d.id === dishId);
      if (dish) pp += dish.pp * sel.qty;
    }
    return Math.round(pp * guests * 100) / 100;
  }, [menu, format, items, guests]);

  const selectedCount = Object.keys(items).length;

  const tightDate = useMemo(() => {
    if (!contact.date) return false;
    const diffDays = (new Date(`${contact.date}T00:00:00`) - Date.now()) / 86400000;
    return diffDays < 5;
  }, [contact.date]);

  const toggleDish = (dishId) =>
    setItems((m) => {
      const next = { ...m };
      if (next[dishId]) delete next[dishId];
      else next[dishId] = { qty: 1, note: "", allergen_flag: false };
      return next;
    });

  const setSel = (dishId, patch) =>
    setItems((m) => ({ ...m, [dishId]: { ...m[dishId], ...patch } }));

  const goContact = () => window.__lenis?.scrollTo("#order-contact") || document.getElementById("order-contact")?.scrollIntoView();

  const submit = async () => {
    if (!format || !contact.name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact.email)) return;
    setStatus("sending");
    try {
      const res = await fetch(`${API}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          format,
          guests,
          items: Object.entries(items).map(([dish_id, s]) => ({ dish_id, qty: s.qty, note: s.note || null, allergen_flag: s.allergen_flag })),
          ...contact,
          company: contact.company || null,
          phone: contact.phone || null,
          date: contact.date || null,
          location: contact.location || null,
          message: contact.message || null,
        }),
      });
      if (!res.ok) throw new Error("failed");
      setResult(await res.json());
      setStatus("success");
      window.scrollTo(0, 0);
    } catch {
      setStatus("error");
    }
  };

  if (status === "success" && result) {
    return (
      <div data-testid="order-success" className="min-h-screen bg-ink">
        <SubpageHeader />
        <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full" style={{ background: PLANT }}>
            <ArrowUpRight size={30} className="text-ink" />
          </span>
          <h1 className="mt-8 font-display text-4xl font-extrabold uppercase tracking-tighter text-white sm:text-5xl">
            Anfrage erhalten.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-zinc-400">
            Danke, {result.name}! Wir prüfen deine Bestellung und melden uns persönlich mit dem finalen Angebot.
            Jetzt ist noch keine Zahlung nötig.
          </p>
          <p className="mt-6 font-mono text-sm uppercase tracking-[0.2em]" style={{ color: PLANT }}>
            Richtpreis: ca. {result.estimate.toLocaleString("de-DE")} €
          </p>
          <a href="/" className="mt-10 rounded-full border border-white/25 px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-colors hover:border-lime-400 hover:text-lime-400">
            Zur Startseite
          </a>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div data-testid="order-page" className="min-h-screen bg-ink pb-32">
      <SubpageHeader />

      <section className="px-4 py-14 sm:px-8 lg:px-16">
        <SectionTag number="01" label="Online bestellen" />
        <Reveal delay={0.1}>
          <h1 className="mt-8 max-w-4xl font-display text-3xl font-extrabold uppercase leading-[0.98] tracking-tighter text-white sm:text-6xl">
            Stell dein veganes Catering zusammen.
          </h1>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-zinc-400">
            Format wählen, Gerichte zusammenstellen, Gästezahl setzen — du siehst sofort einen Richtpreis.
            Wir bestätigen jeden Auftrag persönlich, bevor etwas fix ist.
          </p>
        </Reveal>
      </section>

      {!menu ? (
        <p className="px-4 font-mono text-xs uppercase tracking-widest text-zinc-500 sm:px-8 lg:px-16">Lädt …</p>
      ) : (
        <>
          <section className="px-4 sm:px-8 lg:px-16">
            <p className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: PLANT }}>Schritt 1 — Format</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {menu.formats.map((f) => (
                <button
                  key={f.id}
                  data-testid={`order-format-${f.id}`}
                  onClick={() => setFormat(f.id)}
                  className={`border p-5 text-left transition-all ${
                    format === f.id ? "border-lime-400 bg-lime-400/10" : "border-white/10 hover:border-white/40"
                  }`}
                >
                  <p className="font-display text-lg font-bold uppercase tracking-tight text-white">{f.name}</p>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">{f.desc}</p>
                  <p className="mt-3 font-mono text-xs text-zinc-500">ab {f.base_pp.toLocaleString("de-DE")} € / Person</p>
                </button>
              ))}
            </div>
          </section>

          <section className="mt-14 px-4 sm:px-8 lg:px-16">
            <p className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: PLANT }}>Schritt 2 — Gerichte</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {menu.dishes.map((d) => {
                const sel = items[d.id];
                return (
                  <div
                    key={d.id}
                    data-testid={`order-dish-${d.id}`}
                    className={`group border transition-all ${sel ? "border-lime-400 bg-lime-400/5" : "border-white/10 hover:border-white/30"}`}
                  >
                    <button type="button" onClick={() => toggleDish(d.id)} className="block w-full text-left">
                      <div className="relative overflow-hidden">
                        <img src={imgUrl(d.img)} alt={d.name} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        <span className="absolute right-3 top-3 rounded-full bg-ink/80 px-3 py-1 font-mono text-xs text-lime-400 backdrop-blur-sm">
                          +{d.pp.toLocaleString("de-DE")} € p.P.
                        </span>
                        {sel && (
                          <span className="absolute left-3 top-3 rounded-full px-3 py-1 font-mono text-xs font-bold text-ink" style={{ background: PLANT }}>
                            Ausgewählt
                          </span>
                        )}
                      </div>
                      <div className="p-4">
                        <p className="font-display text-base font-bold uppercase tracking-tight text-white">{d.name}</p>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-400">{d.desc}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {d.allergens.map((a) => (
                            <span key={a} className="rounded-full border border-white/15 px-2 py-0.5 font-mono text-[10px] text-zinc-500">{a}</span>
                          ))}
                        </div>
                      </div>
                    </button>
                    {sel && (
                      <div className="space-y-3 border-t border-lime-400/30 p-4">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-500">Menge (Faktor)</span>
                          <Stepper testid={`order-qty-${d.id}`} value={sel.qty} onChange={(v) => setSel(d.id, { qty: v })} />
                        </div>
                        <input
                          data-testid={`order-note-${d.id}`}
                          value={sel.note}
                          onChange={(e) => setSel(d.id, { note: e.target.value })}
                          placeholder="Notiz (z. B. ohne Sesam)"
                          maxLength={500}
                          className="w-full border-b border-white/15 bg-transparent py-2 text-xs text-white outline-none placeholder:text-zinc-600 focus:border-lime-400"
                        />
                        <label className="flex items-center gap-2 text-xs text-zinc-400">
                          <input
                            type="checkbox"
                            data-testid={`order-allergen-${d.id}`}
                            checked={sel.allergen_flag}
                            onChange={(e) => setSel(d.id, { allergen_flag: e.target.checked })}
                            className="h-4 w-4 accent-lime-400"
                          />
                          Allergie-Hinweis — bitte Rücksprache
                        </label>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mt-14 px-4 sm:px-8 lg:px-16">
            <p className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: PLANT }}>Schritt 3 — Gäste</p>
            <div className="mt-5 flex items-center gap-6">
              <input
                data-testid="order-guests"
                type="range"
                min={5}
                max={500}
                step={5}
                value={guests}
                onChange={(e) => setGuests(parseInt(e.target.value, 10))}
                className="w-full max-w-md accent-lime-400"
              />
              <span className="font-display text-3xl font-extrabold text-white">{guests}</span>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Gäste</span>
            </div>
          </section>

          <section id="order-contact" className="mt-14 px-4 sm:px-8 lg:px-16">
            <p className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: PLANT }}>Schritt 4 — Kontakt & Event</p>
            <div className="mt-5 grid max-w-3xl gap-5 sm:grid-cols-2">
              {[
                ["name", "Name *", "text", "order-field-name"],
                ["email", "E-Mail *", "email", "order-field-email"],
                ["phone", "Telefon", "tel", "order-field-phone"],
                ["company", "Firma", "text", "order-field-company"],
                ["date", "Datum", "date", "order-field-date"],
                ["location", "Ort / Location", "text", "order-field-location"],
              ].map(([key, label, type, testid]) => (
                <label key={key} className="block">
                  <span className="mb-1.5 block font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">{label}</span>
                  <input
                    data-testid={testid}
                    type={type}
                    value={contact[key]}
                    onChange={(e) => setContact((c) => ({ ...c, [key]: e.target.value }))}
                    className="w-full border-b border-white/20 bg-transparent py-2.5 text-white outline-none transition-colors [color-scheme:dark] placeholder:text-zinc-600 focus:border-lime-400"
                  />
                </label>
              ))}
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Nachricht</span>
                <textarea
                  data-testid="order-field-message"
                  rows={3}
                  value={contact.message}
                  onChange={(e) => setContact((c) => ({ ...c, message: e.target.value }))}
                  className="w-full resize-none rounded-lg border border-white/15 bg-transparent p-4 text-sm text-white outline-none transition-colors placeholder:text-zinc-600 focus:border-lime-400"
                />
              </label>
            </div>
            <p className="mt-4 max-w-2xl text-xs leading-relaxed text-zinc-500">
              Empfohlener Vorlauf: mindestens 5 Tage vor dem Event.
            </p>
            {tightDate && (
              <p data-testid="order-leadtime-warning" className="mt-3 max-w-2xl border border-amber-400/50 bg-amber-400/10 p-4 text-xs leading-relaxed text-amber-300">
                Dein Wunschtermin ist weniger als 5 Tage entfernt. Du kannst die Anfrage trotzdem senden —
                wir prüfen die Machbarkeit und melden uns schnellstmöglich.
              </p>
            )}
            <p className="mt-6 max-w-2xl text-xs leading-relaxed text-zinc-600">
              Hinweis: Nach unserer Bestätigung wird eine Anzahlung von 30 % fällig (sicher per Stripe).
              Platzhalter für Widerruf &amp; AGB — wird vor Launch rechtlich geprüft.
            </p>
            <button
              data-testid="order-submit"
              onClick={submit}
              disabled={status === "sending" || !format || !contact.name.trim() || !contact.email.includes("@")}
              className="mt-8 inline-flex items-center gap-2 rounded-full px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-opacity disabled:opacity-40"
              style={{ background: PLANT }}
            >
              {status === "sending" ? "Wird gesendet …" : "Bestellung anfragen"}
              <ArrowUpRight size={15} />
            </button>
            {status === "error" && (
              <p data-testid="order-error" className="mt-4 text-sm text-chili">
                Etwas ist schiefgelaufen — bitte erneut versuchen oder an info@esskulturew.de schreiben.
              </p>
            )}
          </section>
        </>
      )}

      <div data-testid="order-estimate-bar" className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              Richtpreis — finaler Preis nach Bestätigung
            </p>
            <p className="font-display text-2xl font-extrabold tracking-tight" style={{ color: PLANT }}>
              {format ? `ca. ${estimate.toLocaleString("de-DE")} €` : "Format wählen"}
              <span className="ml-3 font-mono text-xs font-normal text-zinc-500">
                {guests} Gäste · {selectedCount} Gerichte
              </span>
            </p>
          </div>
          <button
            data-testid="order-continue"
            onClick={goContact}
            disabled={!format}
            className="rounded-full px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-opacity disabled:opacity-40"
            style={{ background: PLANT }}
          >
            Weiter zu Kontaktdaten
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default OrderPage;
