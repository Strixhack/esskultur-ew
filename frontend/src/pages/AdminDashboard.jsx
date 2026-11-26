import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link, Navigate } from "react-router-dom";
import { Download, LogOut, RefreshCw, Search, Trash2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import AdminChats from "@/pages/AdminChats";
import AdminOrders from "@/pages/AdminOrders";
import AdminCatalog from "@/pages/AdminCatalog";
import AdminStats from "@/pages/AdminStats";
import AdminThemeSwitcher from "@/components/AdminThemeSwitcher";
import QuoteDetail from "@/pages/QuoteDetail";
import { API, useAuth } from "@/context/AuthContext";

const STATUSES = ["new", "in_progress", "done", "archived"];
const STATUS_LABELS = { new: "Neu", in_progress: "In Bearbeitung", done: "Erledigt", archived: "Archiviert" };
const STATUS_STYLES = {
  new: "border-chili text-chili",
  in_progress: "border-amber-400 text-amber-400",
  done: "border-emerald-400 text-emerald-400",
  archived: "border-zinc-500 text-zinc-500",
};
const SERVICE_LABELS = { catering: "Catering", food_truck: "Burger-Station", pop_up: "Pop-Up", event: "Event" };
const TYPE_LABELS = { corporate: "Firmenfeier", office_lunch: "Office-Lunch", christmas: "Weihnachtsfeier", summer_fest: "Sommerfest", festival: "Festival / Markt", conference: "Konferenz" };
const RANGE_DAYS = { week: 7, month: 30 };

const Row = ({ label, value }) =>
  value ? (
    <div className="flex gap-3 text-sm">
      <span className="w-28 shrink-0 font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-500">{label}</span>
      <span className="text-zinc-200">{value}</span>
    </div>
  ) : null;

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [view, setView] = useState("quotes");
  const [quotes, setQuotes] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [range, setRange] = useState("all");
  const [selected, setSelected] = useState(new Set());
  const [detail, setDetail] = useState(null);

  const load = useCallback(() => {
    axios
      .get(`${API}/quotes`, { withCredentials: true })
      .then((res) => setQuotes(res.data))
      .catch(() => setQuotes([]));
  }, []);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  if (user === null)
    return <div className="flex min-h-screen items-center justify-center bg-ink font-mono text-xs uppercase tracking-widest text-zinc-500">Lädt …</div>;
  if (user === false) return <Navigate to="/admin/login" replace />;

  const setStatus = async (id, status) => {
    await axios.patch(`${API}/quotes/${id}`, { status }, { withCredentials: true });
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Anfrage wirklich löschen?")) return;
    await axios.delete(`${API}/quotes/${id}`, { withCredentials: true });
    setSelected((s) => {
      const next = new Set(s);
      next.delete(id);
      return next;
    });
    load();
  };

  const bulk = async (action) => {
    if (action === "delete" && !window.confirm(`${selected.size} Anfragen wirklich löschen?`)) return;
    await axios.post(`${API}/quotes/bulk`, { ids: [...selected], action }, { withCredentials: true });
    setSelected(new Set());
    load();
  };

  const exportCsv = async () => {
    const res = await axios.get(`${API}/quotes/export.csv`, {
      withCredentials: true,
      responseType: "blob",
    });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement("a");
    a.href = url;
    a.download = "esskultur-anfragen.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleSelect = (id) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const needle = search.trim().toLowerCase();
  const rangeLimit = RANGE_DAYS[range] ? Date.now() - RANGE_DAYS[range] * 86400000 : null;
  const visible = (quotes || [])
    .filter((q) => filter === "all" || q.status === filter)
    .filter((q) => !rangeLimit || new Date(q.created_at).getTime() >= rangeLimit)
    .filter(
      (q) =>
        !needle ||
        [q.name, q.company, q.email, q.location, q.message]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(needle)
    )
    .sort((a, b) =>
      sort === "oldest"
        ? new Date(a.created_at) - new Date(b.created_at)
        : new Date(b.created_at) - new Date(a.created_at)
    );
  const newCount = (quotes || []).filter((q) => q.status === "new").length;

  return (
    <div data-testid="admin-dashboard" className="min-h-screen bg-ink px-4 py-8 sm:px-8 lg:px-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link to="/" data-testid="admin-logo" aria-label="Esskultur EW">
          <Logo />
        </Link>
        <div className="flex items-center gap-3">
          <button
            data-testid="admin-refresh-btn"
            onClick={load}
            aria-label="Aktualisieren"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition-colors hover:border-chili hover:text-chili"
          >
            <RefreshCw size={15} />
          </button>
          <button
            data-testid="admin-logout-btn"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.15em] text-zinc-300 transition-colors hover:border-chili hover:text-chili"
          >
            <LogOut size={13} /> Logout
          </button>
        </div>
      </div>

      <div className="mt-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-chili">Anfragen</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tighter text-white sm:text-5xl">
          Quote Dashboard
        </h1>
        <p className="mt-3 text-sm text-zinc-400">
          {quotes ? `${quotes.length} Anfragen gesamt · ${newCount} neu` : "Lädt …"}
        </p>
      </div>

      <AdminStats />

      <div className="mt-8">
        <AdminThemeSwitcher />
      </div>

      <div className="mt-8 flex gap-2">
        <button
          data-testid="admin-tab-quotes"
          onClick={() => setView("quotes")}
          className={`rounded-full border px-5 py-2.5 font-mono text-xs uppercase tracking-[0.15em] transition-colors ${
            view === "quotes" ? "border-chili bg-chili/10 text-chili" : "border-white/15 text-zinc-400 hover:border-white/40"
          }`}
        >
          Anfragen
        </button>
        <button
          data-testid="admin-tab-chats"
          onClick={() => setView("chats")}
          className={`rounded-full border px-5 py-2.5 font-mono text-xs uppercase tracking-[0.15em] transition-colors ${
            view === "chats" ? "border-chili bg-chili/10 text-chili" : "border-white/15 text-zinc-400 hover:border-white/40"
          }`}
        >
          Chats
        </button>
        <button
          data-testid="admin-tab-orders"
          onClick={() => setView("orders")}
          className={`rounded-full border px-5 py-2.5 font-mono text-xs uppercase tracking-[0.15em] transition-colors ${
            view === "orders" ? "border-lime-400 bg-lime-400/10 text-lime-400" : "border-white/15 text-zinc-400 hover:border-white/40"
          }`}
        >
          Bestellungen
        </button>
        <button
          data-testid="admin-tab-catalog"
          onClick={() => setView("catalog")}
          className={`rounded-full border px-5 py-2.5 font-mono text-xs uppercase tracking-[0.15em] transition-colors ${
            view === "catalog" ? "border-lime-400 bg-lime-400/10 text-lime-400" : "border-white/15 text-zinc-400 hover:border-white/40"
          }`}
        >
          Speisekarte
        </button>
      </div>

      {view === "quotes" && (
        <>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                data-testid="admin-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, Firma, E-Mail, Ort …"
                className="w-full rounded-full border border-white/15 bg-transparent py-2.5 pl-9 pr-4 text-sm text-white outline-none transition-colors placeholder:text-zinc-600 focus:border-chili"
              />
            </div>
            <select
              data-testid="admin-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-full border border-white/15 bg-ink px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-zinc-300 outline-none [color-scheme:dark] focus:border-chili"
            >
              <option value="newest">Neueste zuerst</option>
              <option value="oldest">Älteste zuerst</option>
            </select>
            <select
              data-testid="admin-range"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="rounded-full border border-white/15 bg-ink px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-zinc-300 outline-none [color-scheme:dark] focus:border-chili"
            >
              <option value="all">Gesamter Zeitraum</option>
              <option value="week">Diese Woche</option>
              <option value="month">Dieser Monat</option>
            </select>
            <button
              data-testid="admin-export-csv"
              onClick={exportCsv}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-zinc-300 transition-colors hover:border-chili hover:text-chili"
            >
              <Download size={14} /> CSV Export
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {["all", ...STATUSES].map((s) => (
              <button
                key={s}
                data-testid={`admin-filter-${s}`}
                onClick={() => setFilter(s)}
                className={`rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.15em] transition-colors ${
                  filter === s ? "border-chili bg-chili/10 text-chili" : "border-white/15 text-zinc-400 hover:border-white/40"
                }`}
              >
                {s === "all" ? "Alle" : STATUS_LABELS[s]}
              </button>
            ))}
          </div>

          {selected.size > 0 && (
            <div data-testid="admin-bulk-bar" className="mt-6 flex flex-wrap items-center gap-3 border border-chili/40 bg-chili/5 p-4">
              <span className="font-mono text-xs uppercase tracking-[0.15em] text-chili">
                {selected.size} ausgewählt
              </span>
              <button data-testid="admin-bulk-done" onClick={() => bulk("done")} className="rounded-full border border-white/15 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-300 transition-colors hover:border-chili hover:text-chili">
                Erledigt
              </button>
              <button data-testid="admin-bulk-archived" onClick={() => bulk("archived")} className="rounded-full border border-white/15 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-300 transition-colors hover:border-chili hover:text-chili">
                Archivieren
              </button>
              <button data-testid="admin-bulk-delete" onClick={() => bulk("delete")} className="rounded-full border border-white/15 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-300 transition-colors hover:border-chili hover:text-chili">
                Löschen
              </button>
              <button data-testid="admin-bulk-clear" onClick={() => setSelected(new Set())} className="font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-500 transition-colors hover:text-white">
                Auswahl aufheben
              </button>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-4 pb-16">
            {visible.length === 0 && (
              <p data-testid="admin-empty" className="border border-white/10 p-8 text-center text-sm text-zinc-500">
                Keine Anfragen in dieser Ansicht.
              </p>
            )}
            {visible.map((q) => (
              <article
                key={q.id}
                data-testid={`admin-quote-${q.id}`}
                onClick={() => setDetail(q)}
                className="cursor-pointer border border-white/10 p-6 transition-colors hover:border-chili/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      data-testid={`admin-select-${q.id}`}
                      checked={selected.has(q.id)}
                      onClick={(e) => e.stopPropagation()}
                      onChange={() => toggleSelect(q.id)}
                      className="mt-1.5 h-4 w-4 accent-chili"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="font-display text-xl font-bold text-white">{q.name}</h2>
                        <span className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.15em] ${STATUS_STYLES[q.status] || STATUS_STYLES.new}`}>
                          {STATUS_LABELS[q.status] || q.status}
                        </span>
                        {(q.notes || []).length > 0 && (
                          <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-500">
                            {q.notes.length} Notiz{q.notes.length > 1 ? "en" : ""}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.15em] text-zinc-500">
                        {SERVICE_LABELS[q.service] || q.service} · {TYPE_LABELS[q.event_type] || q.event_type} ·{" "}
                        {new Date(q.created_at).toLocaleString("de-DE")}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {STATUSES.filter((s) => s !== q.status).map((s) => (
                      <button
                        key={s}
                        data-testid={`admin-status-${s}-${q.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setStatus(q.id, s);
                        }}
                        className="rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400 transition-colors hover:border-chili hover:text-chili"
                      >
                        {STATUS_LABELS[s]}
                      </button>
                    ))}
                    <button
                      data-testid={`admin-delete-${q.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        remove(q.id);
                      }}
                      aria-label="Löschen"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-zinc-500 transition-colors hover:border-chili hover:text-chili"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div className="mt-5 grid gap-x-10 gap-y-2 border-t border-white/10 pt-5 sm:grid-cols-2">
                  <Row label="Datum" value={q.date} />
                  <Row label="Zeit" value={q.start_time || q.end_time ? `${q.start_time || "—"} – ${q.end_time || "—"}` : null} />
                  <Row label="Ort" value={q.location} />
                  <Row label="Gäste" value={q.guests} />
                  <Row label="Kulinarik" value={q.cuisine} />
                  <Row label="Präferenzen" value={(q.dietary || []).join(", ")} />
                  <Row label="Budget" value={q.budget} />
                  <Row label="Firma" value={q.company} />
                  <Row label="E-Mail" value={q.email} />
                  <Row label="Telefon" value={q.phone} />
                </div>
                {q.message && <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-relaxed text-zinc-400">„{q.message}“</p>}
              </article>
            ))}
          </div>
        </>
      )}

      {view === "chats" && <AdminChats />}
      {view === "orders" && <AdminOrders />}
      {view === "catalog" && <AdminCatalog />}

      {detail && (
        <QuoteDetail
          quote={(quotes || []).find((q) => q.id === detail.id) || detail}
          onClose={() => setDetail(null)}
          onChanged={load}
          onDelete={remove}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
