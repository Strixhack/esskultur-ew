import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SubpageHeader from "@/components/SubpageHeader";
import Footer from "@/components/Footer";
import { API } from "@/context/AuthContext";

const PaymentResultPage = ({ kind }) => {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const [state, setState] = useState("checking"); // checking | paid | pending
  const [info, setInfo] = useState(null);
  const tries = useRef(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (kind !== "success" || !sessionId) return;
    const poll = async () => {
      try {
        const res = await fetch(`${API}/orders/pay-status/${sessionId}`);
        if (res.ok) {
          const data = await res.json();
          setInfo(data);
          if (data.payment_status === "paid") return setState("paid");
        }
      } catch { /* retry */ }
      tries.current += 1;
      if (tries.current < 15) setTimeout(poll, 2000);
      else setState("pending");
    };
    poll();
  }, [kind, sessionId]);

  const content = {
    success: {
      checking: { title: "Zahlung wird geprüft …", body: "Einen Moment — wir bestätigen deine Zahlung gerade." },
      paid: {
        title: "Anzahlung erhalten.",
        body: `Danke! Deine Anzahlung${info?.deposit_amount ? ` von ${info.deposit_amount.toLocaleString("de-DE")} €` : ""} ist eingegangen. Deine Bestellung ist jetzt offiziell — wir melden uns mit allen Details.`,
      },
      pending: {
        title: "Fast geschafft.",
        body: "Deine Zahlung wird noch verarbeitet. Sobald sie bei uns eingeht, ist deine Bestellung fix — du musst nichts weiter tun.",
      },
    },
    cancel: {
      cancelled: {
        title: "Zahlung abgebrochen.",
        body: "Es wurde nichts belastet. Deine Bestellung bleibt bestehen — der Zahlungslink ist weiterhin gültig.",
      },
    },
  };

  const view = kind === "success" ? content.success[state] : content.cancel.cancelled;

  return (
    <div data-testid={`payment-${kind}`} className="min-h-screen bg-ink">
      <SubpageHeader />
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <span
          className={`flex h-20 w-20 items-center justify-center rounded-full font-display text-3xl font-extrabold ${
            kind === "success" ? "bg-lime-400 text-ink" : "bg-white/10 text-white"
          }`}
        >
          {kind === "success" ? (state === "paid" ? "✓" : "…") : "!"}
        </span>
        <h1 className="mt-8 font-display text-4xl font-extrabold uppercase tracking-tighter text-white sm:text-5xl">
          {view.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-zinc-400">{view.body}</p>
        <a
          href="/"
          data-testid="payment-home-link"
          className="mt-10 rounded-full border border-white/25 px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-colors hover:border-lime-400 hover:text-lime-400"
        >
          Zur Startseite
        </a>
      </div>
      <Footer />
    </div>
  );
};

export default PaymentResultPage;
