import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useLanguage, useQuote } from "@/context/AppContext";
import { Logo } from "@/components/Logo";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const initialData = {
  service: "",
  event_type: "",
  date: "",
  start_time: "",
  end_time: "",
  location: "",
  guests: "",
  cuisine: "",
  dietary: [],
  budget: "",
  name: "",
  company: "",
  email: "",
  phone: "",
  message: "",
};

const Option = ({ selected, onClick, testid, children }) => (
  <button
    type="button"
    data-testid={testid}
    onClick={onClick}
    className={`rounded-lg border p-4 text-left font-medium transition-all duration-300 sm:p-5 ${
      selected
        ? "border-chili bg-chili/10 text-white"
        : "border-white/15 text-zinc-300 hover:border-white/40"
    }`}
  >
    {children}
  </button>
);

const Field = ({ label, testid, className = "", ...props }) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">
      {label}
    </span>
    <input
      data-testid={testid}
      {...props}
      className="w-full border-b border-white/20 bg-transparent py-2.5 text-white outline-none transition-colors [color-scheme:dark] placeholder:text-zinc-600 focus:border-chili"
    />
  </label>
);

const QuoteModal = () => {
  const { t, lang } = useLanguage();
  const { quoteOpen, quotePreset, closeQuote } = useQuote();
  const [step, setStep] = useState(0);
  const [data, setData] = useState(initialData);
  const [status, setStatus] = useState("idle");
  const [touched, setTouched] = useState(false);
  const [dsgvoAccepted, setDsgvoAccepted] = useState(false);

  useEffect(() => {
    if (quoteOpen) {
      if (quotePreset?.event_type) {
        setData((d) => ({ ...d, event_type: quotePreset.event_type }));
      }
      window.__lenis?.stop();
      document.body.style.overflow = "hidden";
    } else {
      window.__lenis?.start();
      document.body.style.overflow = "";
    }
  }, [quoteOpen, quotePreset]);

  const set = (key, value) => setData((d) => ({ ...d, [key]: value }));
  const toggleDietary = (item) =>
    setData((d) => ({
      ...d,
      dietary: d.dietary.includes(item)
        ? d.dietary.filter((x) => x !== item)
        : [...d.dietary, item],
    }));

  const canProceed = () => {
    if (step === 0) return !!data.service;
    if (step === 1) return !!data.event_type;
    if (step === 5) return data.name.trim().length > 1 && EMAIL_RE.test(data.email) && dsgvoAccepted;
    return true;
  };

  const next = () => {
    if (!canProceed()) return setTouched(true);
    setTouched(false);
    setStep((s) => Math.min(s + 1, 6));
  };

  const submit = async () => {
    if (!canProceed()) return setTouched(true);
    setStatus("sending");
    try {
      const res = await fetch(`${API}/quotes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          guests: data.guests ? parseInt(data.guests, 10) : null,
          language: lang,
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  const handleClose = () => {
    closeQuote();
    if (status === "success") {
      setTimeout(() => {
        setStep(0);
        setData(initialData);
        setStatus("idle");
        setTouched(false);
      }, 300);
    }
  };

  const stepsContent = [
    <div key={0} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {Object.entries(t.quote.services).map(([key, label]) => (
          <Option
            key={key}
            testid={`quote-option-service-${key}`}
            selected={data.service === key}
            onClick={() => set("service", key)}
          >
            {label}
          </Option>
        ))}
      </div>
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-600">
        Wir catern Firmen- und Eventformate — keine Privatfeiern oder Hochzeiten.
      </p>
    </div>,
    <div key={1} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {Object.entries(t.quote.eventTypes).map(([key, label]) => (
        <Option
          key={key}
          testid={`quote-option-type-${key}`}
          selected={data.event_type === key}
          onClick={() => set("event_type", key)}
        >
          {label}
        </Option>
      ))}
    </div>,
    <div key={2} className="grid grid-cols-2 gap-5">
      <Field label={t.quote.fields.date} testid="quote-field-date" type="date" value={data.date} onChange={(e) => set("date", e.target.value)} />
      <Field label={t.quote.fields.guests} testid="quote-field-guests" type="number" min="1" value={data.guests} onChange={(e) => set("guests", e.target.value)} placeholder="100" />
      <Field label={t.quote.fields.location} testid="quote-field-location" type="text" value={data.location} onChange={(e) => set("location", e.target.value)} placeholder="Berlin …" className="col-span-2" />
      <Field label={t.quote.fields.start} testid="quote-field-start" type="time" value={data.start_time} onChange={(e) => set("start_time", e.target.value)} />
      <Field label={t.quote.fields.end} testid="quote-field-end" type="time" value={data.end_time} onChange={(e) => set("end_time", e.target.value)} />
    </div>,
    <div key={3} className="grid gap-5">
      <Field label={t.quote.fields.cuisine} testid="quote-field-cuisine" type="text" value={data.cuisine} onChange={(e) => set("cuisine", e.target.value)} placeholder="Burger, Tacos, Bowl …" />
      <div>
        <span className="mb-3 block font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">
          {lang === "de" ? "Essenspräferenzen" : "Dietary preferences"}
        </span>
        <div className="flex flex-wrap gap-2">
          {t.quote.dietary.map((item) => (
            <button
              key={item}
              type="button"
              data-testid={`quote-dietary-${item.toLowerCase().replace(/[^a-z]/g, "-")}`}
              onClick={() => toggleDietary(item)}
              className={`rounded-full border px-4 py-2 text-sm transition-all ${
                data.dietary.includes(item)
                  ? "border-chili bg-chili/10 text-white"
                  : "border-white/15 text-zinc-400 hover:border-white/40"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>,
    <div key={4} className="grid gap-3 sm:grid-cols-2">
      {t.quote.budgets.map((b) => (
        <Option
          key={b}
          testid={`quote-option-budget-${t.quote.budgets.indexOf(b)}`}
          selected={data.budget === b}
          onClick={() => set("budget", b)}
        >
          {b}
        </Option>
      ))}
    </div>,
    <div key={5} className="grid gap-5 sm:grid-cols-2">
      <Field label={t.quote.fields.name} testid="quote-field-name" type="text" value={data.name} onChange={(e) => set("name", e.target.value)} />
      <Field label={t.quote.fields.company} testid="quote-field-company" type="text" value={data.company} onChange={(e) => set("company", e.target.value)} />
      <Field label={t.quote.fields.email} testid="quote-field-email" type="email" value={data.email} onChange={(e) => set("email", e.target.value)} />
      <Field label={t.quote.fields.phone} testid="quote-field-phone" type="tel" value={data.phone} onChange={(e) => set("phone", e.target.value)} />
      <label className="flex cursor-pointer items-start gap-3 sm:col-span-2" data-testid="quote-dsgvo">
        <input
          type="checkbox"
          checked={dsgvoAccepted}
          onChange={(e) => setDsgvoAccepted(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-chili"
        />
        <span className="text-xs leading-relaxed text-zinc-500">
          Ich habe die{" "}
          <a href="/datenschutz" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
            Datenschutzerklärung
          </a>{" "}
          gelesen und stimme der Verarbeitung meiner Daten zur Angebotserstellung zu. *
        </span>
      </label>
    </div>,
    <div key={6}>
      <label className="block">
        <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">
          {t.quote.steps[6].name}
        </span>
        <textarea
          data-testid="quote-field-message"
          rows={6}
          value={data.message}
          onChange={(e) => set("message", e.target.value)}
          placeholder={t.quote.fields.message}
          className="w-full resize-none rounded-lg border border-white/15 bg-transparent p-4 text-white outline-none transition-colors placeholder:text-zinc-600 focus:border-chili"
        />
      </label>
    </div>,
  ];

  return (
    <AnimatePresence>
      {quoteOpen && (
        <motion.div
          data-testid="quote-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] flex flex-col bg-ink"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between px-4 py-4 sm:px-8">
            <Logo />
            <div className="flex items-center gap-6">
              {status !== "success" && (
                <span data-testid="quote-progress-label" className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                  {t.quote.stepOf.replace("{n}", String(step + 1))}
                </span>
              )}
              <button
                data-testid="quote-close-btn"
                onClick={handleClose}
                aria-label={t.nav.close}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-chili hover:text-chili"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {status !== "success" && (
            <div className="h-0.5 w-full bg-white/10">
              <motion.div
                data-testid="quote-progress-bar"
                className="h-full bg-chili"
                animate={{ width: `${((step + 1) / 7) * 100}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          )}

          <div data-lenis-prevent className="no-scrollbar flex flex-1 items-start justify-center overflow-y-auto px-4 py-6 sm:px-8 sm:py-10">
            {status === "success" ? (
              <motion.div
                data-testid="quote-success"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex max-w-lg flex-col items-center pt-16 text-center"
              >
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-chili">
                  <Check size={36} className="text-ink" />
                </span>
                <h2 className="mt-8 font-display text-4xl font-extrabold uppercase tracking-tighter text-white sm:text-5xl">
                  {t.quote.success.title}
                </h2>
                <p className="mt-5 text-lg leading-relaxed text-zinc-400">
                  {t.quote.success.body}
                </p>
                <button
                  data-testid="quote-success-close"
                  onClick={handleClose}
                  className="mt-10 rounded-full border border-white/25 px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-colors hover:border-chili hover:text-chili"
                >
                  {t.quote.success.close}
                </button>
              </motion.div>
            ) : (
              <div className="w-full max-w-2xl">
                <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-chili">
                  {t.quote.title} — {t.quote.subtitle}
                </p>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.35 }}
                  >
                    <h2 className="mt-5 font-display text-3xl font-extrabold uppercase tracking-tighter text-white sm:text-4xl">
                      {t.quote.steps[step].q}
                    </h2>
                    <div className="mt-8" data-testid={`quote-step-${step + 1}`}>
                      {stepsContent[step]}
                    </div>
                  </motion.div>
                </AnimatePresence>

                {!canProceed() && touched && (
                  <p data-testid="quote-required-hint" className="mt-5 font-mono text-xs uppercase tracking-widest text-chili">
                    {t.quote.required}
                  </p>
                )}
                {status === "error" && (
                  <p data-testid="quote-error" className="mt-5 text-sm text-chili">
                    {t.quote.error}
                  </p>
                )}

                <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
                  <button
                    data-testid="quote-back-btn"
                    onClick={() => setStep((s) => Math.max(s - 1, 0))}
                    disabled={step === 0}
                    className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.15em] text-zinc-500 transition-colors hover:text-white disabled:opacity-30"
                  >
                    <ArrowLeft size={15} /> {t.quote.back}
                  </button>
                  {step < 6 ? (
                    <button
                      data-testid="quote-next-btn"
                      onClick={next}
                      className="group inline-flex items-center gap-2 rounded-full bg-chili px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-chili-dark"
                    >
                      {t.quote.next}
                      <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                    </button>
                  ) : (
                    <button
                      data-testid="quote-submit-btn"
                      onClick={submit}
                      disabled={status === "sending"}
                      className="inline-flex items-center gap-2 rounded-full bg-chili px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-chili-dark disabled:opacity-60"
                    >
                      {status === "sending" ? t.quote.sending : t.quote.submit}
                      <ArrowRight size={15} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default QuoteModal;
