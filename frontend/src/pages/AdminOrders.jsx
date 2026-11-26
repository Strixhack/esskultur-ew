import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Copy, RefreshCw } from "lucide-react";
import { API } from "@/context/AuthContext";

const STATUS_LABELS = {
  requested: "Angefragt",
  confirmed: "Bestätigt",
  deposit_pending: "Anzahlung ausstehend",
  paid: "Bezahlt",
  in_prep: "In Vorbereitung",
  done: "Erledigt",
  cancelled: "Storniert",
};
const STATUS_STYLES = {
  requested: "border-chili text-chili",
  confirmed: "border-sky-400 text-sky-400",
  deposit_pending: "border-amber-400 text-amber-400",
  paid: "border-lime-400 text-lime-400",
  in_prep: "border-violet-400 text-violet-400",
  done: "border-emerald-400 text-emerald-400",
  cancelled: "border-zinc-500 text-zinc-500",
};
const FORMAT_LABELS = {
  burger_station: "Burger-Station",
  buffet: "Buffet",
  fingerfood: "Fingerfood",
  office_lunch: "Office-Lunch",
  menu: "Menü",
};
const eur = (v) => (v == null ? "—" : `${v.toLocaleString("de-DE")} €`);

const ACTIVE_STATUSES = ["requested", "confirmed", "deposit_pending", "paid", "in_prep"];
const isTightDate = (o) => {
  if (!o.date || !ACTIVE_STATUSES.includes(o.status)) return false;
  const diffDays = (new Date(`${o.date}T00:00:00`) - Date.now()) / 86400000;
  return diffDays < 5;
};

const AdminOrders = () => {
  const [orders, setOrders] = useState(null);
  const [totals, setTotals] = useState({});
  const [copied, setCopied] = useState(null);
  const [busy, setBusy] = useState(null);

  const load = useCallback(() => {
    axios
      .get(`${API}/orders`, { withCredentials: true })
      .then((res) => setOrders(res.data))
      .catch(() => setOrders([]));
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, [load]);

  const update = async (id, payload) => {
    setBusy(id);
    try {
      await axios.patch(`${API}/orders/${id}`, payload, { withCredentials: true });
      setTotals((t) => ({ ...t, [id]: "" }));
      await load();
    } finally {
      setBusy(null);
    }
  };

  const copyLink = async (id, url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      window.prompt("Zahlungslink kopieren:", url);
    }
  };

  return (
    <div className="mt-8 flex flex-col gap-4 pb-16" data-testid="admin-orders">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500">{orders ? `${orders.length} Bestellungen` : "Lädt …"}</p>
        <button
          data-testid="admin-orders-refresh"
          onClick={load}
          aria-label="Aktualisieren"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition-colors hover:border-chili hover:text-chili"
        >
          <RefreshCw size={14} />
        </button>
      </div>

      {orders && orders.length === 0 && (
        <p className="border border-white/10 p-8 text-center text-sm text-zinc-500">Noch keine Bestellungen.</p>
      )}

      {(orders || []).map((o) => (
        <article key={o.id} data-testid={`admin-order-${o.id}`} className="border border-white/10 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-xl font-bold text-white">{o.name}</h2>
                <span className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.15em] ${STATUS_STYLES[o.status]}`}>
                  {STATUS_LABELS[o.status]}
                </span>
                {isTightDate(o) && (
                  <span
                    data-testid={`order-tight-date-${o.id}`}
                    className="rounded-full border border-amber-400 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-amber-400"
                  >
                    Kurzfristig &lt;5 Tage
                  </span>
                )}
              </div>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.15em] text-zinc-500">
                {FORMAT_LABELS[o.format] || o.format} · {o.guests} Gäste · Richtpreis {eur(o.estimate)} ·{" "}
                {new Date(o.created_at).toLocaleString("de-DE")}
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-x-10 gap-y-2 border-t border-white/10 pt-4 text-sm sm:grid-cols-2">
            <div className="flex gap-3"><span className="w-24 shrink-0 font-mono text-xs uppercase text-zinc-500">Datum</span><span className="text-zinc-200">{o.date || "—"}</span></div>
            <div className="flex gap-3"><span className="w-24 shrink-0 font-mono text-xs uppercase text-zinc-500">Ort</span><span className="text-zinc-200">{o.location || "—"}</span></div>
            <div className="flex gap-3"><span className="w-24 shrink-0 font-mono text-xs uppercase text-zinc-500">E-Mail</span><span className="text-zinc-200">{o.email}</span></div>
            <div className="flex gap-3"><span className="w-24 shrink-0 font-mono text-xs uppercase text-zinc-500">Telefon</span><span className="text-zinc-200">{o.phone || "—"}</span></div>
          </div>

          {o.items?.length > 0 && (
            <div className="mt-4 border-t border-white/10 pt-4">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Gerichte</p>
              <ul className="mt-2 space-y-1.5">
                {o.items.map((it, i) => (
                  <li key={i} className="flex flex-wrap items-center gap-2 text-sm text-zinc-300">
                    <span className="font-mono text-xs text-lime-400">{it.qty}×</span>
                    {it.name}
                    {it.allergen_flag && (
                      <span className="rounded-full border border-chili px-2 py-0.5 font-mono text-[10px] uppercase text-chili">Allergie</span>
                    )}
                    {it.note && <span className="text-zinc-500">— {it.note}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {o.message && <p className="mt-4 border-t border-white/10 pt-4 text-sm text-zinc-400">„{o.message}“</p>}

          <div className="mt-5 border-t border-white/10 pt-5">
            {o.status === "requested" && (
              <div className="flex flex-wrap items-center gap-3">
                <input
                  data-testid={`order-total-${o.id}`}
                  type="number"
                  min="1"
                  step="0.01"
                  value={totals[o.id] ?? ""}
                  onChange={(e) => setTotals((t) => ({ ...t, [o.id]: e.target.value }))}
                  placeholder="Finaler Gesamtpreis €"
                  className="w-56 border-b border-white/20 bg-transparent py-2.5 text-sm text-white outline-none [color-scheme:dark] placeholder:text-zinc-600 focus:border-lime-400"
                />
                <button
                  data-testid={`order-confirm-${o.id}`}
                  disabled={busy === o.id || !totals[o.id]}
                  onClick={() => update(o.id, { final_total: parseFloat(totals[o.id]), status: "confirmed", origin_url: window.location.origin })}
                  className="rounded-full bg-lime-400 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-ink transition-opacity disabled:opacity-40"
                >
                  {busy === o.id ? "…" : "Bestätigen & Zahlungslink erstellen"}
                </button>
              </div>
            )}

            {o.status === "deposit_pending" && o.payment_url && (
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm text-zinc-300">
                  Anzahlung: <span className="font-bold text-lime-400">{eur(o.deposit_amount)}</span> (30 % von {eur(o.final_total)})
                </p>
                <button
                  data-testid={`order-copy-link-${o.id}`}
                  onClick={() => copyLink(o.id, o.payment_url)}
                  className="inline-flex items-center gap-2 rounded-full border border-lime-400 px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-lime-400 transition-colors hover:bg-lime-400 hover:text-ink"
                >
                  <Copy size={13} /> {copied === o.id ? "Kopiert!" : "Zahlungslink kopieren"}
                </button>
              </div>
            )}

            {o.status === "paid" && (
              <button
                data-testid={`order-prep-${o.id}`}
                onClick={() => update(o.id, { status: "in_prep" })}
                className="rounded-full bg-lime-400 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-ink"
              >
                In Vorbereitung
              </button>
            )}

            {o.status === "in_prep" && (
              <button
                data-testid={`order-done-${o.id}`}
                onClick={() => update(o.id, { status: "done" })}
                className="rounded-full bg-emerald-400 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-ink"
              >
                Erledigt
              </button>
            )}

            {["requested", "confirmed", "deposit_pending", "paid", "in_prep"].includes(o.status) && (
              <span className="ml-3 inline-flex flex-wrap items-center gap-2">
                <button
                  data-testid={`order-cancel-${o.id}`}
                  onClick={() => update(o.id, { status: "cancelled" })}
                  className="font-mono text-xs uppercase tracking-[0.12em] text-zinc-600 transition-colors hover:text-chili"
                >
                  Stornieren
                </button>
                {o.payment_status === "paid" && (
                  <span data-testid={`order-refund-hint-${o.id}`} className="font-mono text-[10px] uppercase tracking-[0.12em] text-amber-400">
                    — Anzahlung manuell in Stripe erstatten
                  </span>
                )}
              </span>
            )}
          </div>
        </article>
      ))}
    </div>
  );
};

export default AdminOrders;
