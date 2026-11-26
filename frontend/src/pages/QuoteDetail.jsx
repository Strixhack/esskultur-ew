import { useState } from "react";
import axios from "axios";
import { Mail, Trash2, X } from "lucide-react";
import { API } from "@/context/AuthContext";

const STATUS_LABELS = { new: "Neu", in_progress: "In Bearbeitung", done: "Erledigt", archived: "Archiviert" };
const SERVICE_LABELS = { catering: "Catering", food_truck: "Burger-Station", pop_up: "Pop-Up", event: "Event" };
const TYPE_LABELS = { corporate: "Firmenfeier", office_lunch: "Office-Lunch", christmas: "Weihnachtsfeier", summer_fest: "Sommerfest", festival: "Festival / Markt", conference: "Konferenz" };

const DetailRow = ({ label, value }) =>
  value || value === 0 ? (
    <div className="flex gap-3 text-sm">
      <span className="w-28 shrink-0 font-mono text-xs uppercase tracking-[0.15em] text-zinc-500">{label}</span>
      <span className="text-zinc-200">{value}</span>
    </div>
  ) : null;

const QuoteDetail = ({ quote, onClose, onChanged, onDelete }) => {
  const [note, setNote] = useState("");
  const [replyOpen, setReplyOpen] = useState(false);
  const [subject, setSubject] = useState(`Re: Deine Anfrage — Esskultur EW (${SERVICE_LABELS[quote.service] || quote.service})`);
  const [replyText, setReplyText] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");

  const addNote = async () => {
    if (!note.trim()) return;
    setBusy(true);
    try {
      await axios.post(`${API}/quotes/${quote.id}/notes`, { text: note.trim() }, { withCredentials: true });
      setNote("");
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  const sendReply = async () => {
    if (!subject.trim() || !replyText.trim()) return;
    setBusy(true);
    setFeedback("");
    try {
      await axios.post(
        `${API}/quotes/${quote.id}/reply`,
        { subject: subject.trim(), message: replyText.trim() },
        { withCredentials: true }
      );
      setFeedback("E-Mail wurde gesendet.");
      setReplyText("");
      setReplyOpen(false);
      onChanged();
    } catch {
      setFeedback("Senden fehlgeschlagen — bitte direkt an die Kunden-Adresse schreiben.");
    } finally {
      setBusy(false);
    }
  };

  const setStatus = async (status) => {
    await axios.patch(`${API}/quotes/${quote.id}`, { status }, { withCredentials: true });
    onChanged();
  };

  return (
    <div className="fixed inset-0 z-[85]" data-testid="quote-detail">
      <button aria-label="Schließen" onClick={onClose} className="absolute inset-0 bg-ink/70 backdrop-blur-sm" />
      <aside
        data-lenis-prevent
        className="no-scrollbar absolute inset-y-0 right-0 w-full max-w-xl overflow-y-auto border-l border-white/10 bg-coal p-6 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-white">
              {quote.name}
            </h2>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.15em] text-zinc-500">
              {SERVICE_LABELS[quote.service] || quote.service} · {TYPE_LABELS[quote.event_type] || quote.event_type} ·{" "}
              {new Date(quote.created_at).toLocaleString("de-DE")}
            </p>
          </div>
          <button
            data-testid="quote-detail-close"
            onClick={onClose}
            aria-label="Schließen"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-chili hover:text-chili"
          >
            <X size={17} />
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {Object.entries(STATUS_LABELS).map(([s, label]) => (
            <button
              key={s}
              data-testid={`detail-status-${s}`}
              onClick={() => setStatus(s)}
              className={`rounded-full border px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] transition-colors ${
                quote.status === s
                  ? "border-chili bg-chili/10 text-chili"
                  : "border-white/15 text-zinc-400 hover:border-white/40"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-8 space-y-2 border-t border-white/10 pt-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-chili">Event</p>
          <DetailRow label="Datum" value={quote.date} />
          <DetailRow label="Zeit" value={quote.start_time || quote.end_time ? `${quote.start_time || "—"} – ${quote.end_time || "—"}` : null} />
          <DetailRow label="Ort" value={quote.location} />
          <DetailRow label="Gäste" value={quote.guests} />
          <DetailRow label="Kulinarik" value={quote.cuisine} />
          <DetailRow label="Präferenzen" value={(quote.dietary || []).join(", ")} />
          <DetailRow label="Budget" value={quote.budget} />
        </div>

        <div className="mt-6 space-y-2 border-t border-white/10 pt-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-chili">Kontakt</p>
          <DetailRow label="Name" value={quote.name} />
          <DetailRow label="Firma" value={quote.company} />
          <DetailRow label="E-Mail" value={quote.email} />
          <DetailRow label="Telefon" value={quote.phone} />
        </div>

        {quote.message && (
          <div className="mt-6 border-t border-white/10 pt-6">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-chili">Nachricht</p>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">„{quote.message}“</p>
          </div>
        )}

        <div className="mt-6 border-t border-white/10 pt-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-chili">Interne Notizen</p>
          <div className="mt-4 space-y-3">
            {(quote.notes || []).length === 0 && (
              <p className="text-sm text-zinc-600">Noch keine Notizen.</p>
            )}
            {(quote.notes || []).map((n, i) => (
              <div key={i} data-testid={`detail-note-${i}`} className="border-l-2 border-chili/50 pl-3">
                <p className="text-sm text-zinc-300">{n.text}</p>
                <p className="mt-1 font-mono text-[10px] text-zinc-600">
                  {new Date(n.created_at).toLocaleString("de-DE")}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <input
              data-testid="detail-note-input"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Notiz hinzufügen …"
              maxLength={2000}
              className="flex-1 border-b border-white/20 bg-transparent py-2.5 text-sm text-white outline-none transition-colors placeholder:text-zinc-600 focus:border-chili"
            />
            <button
              data-testid="detail-note-add"
              onClick={addNote}
              disabled={busy || !note.trim()}
              className="rounded-full bg-white/10 px-5 py-2 font-mono text-xs uppercase tracking-[0.12em] text-white transition-colors hover:bg-chili disabled:opacity-40"
            >
              Sichern
            </button>
          </div>
        </div>

        <div className="mt-6 border-t border-white/10 pt-6">
          <button
            data-testid="detail-reply-toggle"
            onClick={() => setReplyOpen(!replyOpen)}
            className="inline-flex items-center gap-2 rounded-full border border-chili px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-chili transition-colors hover:bg-chili hover:text-ink"
          >
            <Mail size={14} /> Per E-Mail antworten
          </button>
          {replyOpen && (
            <div className="mt-4 space-y-4" data-testid="detail-reply-form">
              <p className="text-xs text-zinc-500">
                Geht an {quote.email} — Antworten des Kunden landen bei info@esskulturew.de.
              </p>
              <input
                data-testid="detail-reply-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={200}
                className="w-full border-b border-white/20 bg-transparent py-2.5 text-sm text-white outline-none transition-colors focus:border-chili"
              />
              <textarea
                data-testid="detail-reply-message"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={5}
                maxLength={5000}
                placeholder="Deine Antwort …"
                className="w-full resize-none rounded-lg border border-white/15 bg-transparent p-4 text-sm text-white outline-none transition-colors placeholder:text-zinc-600 focus:border-chili"
              />
              <button
                data-testid="detail-reply-send"
                onClick={sendReply}
                disabled={busy || !subject.trim() || !replyText.trim()}
                className="rounded-full bg-chili px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-chili-dark disabled:opacity-40"
              >
                {busy ? "Senden …" : "E-Mail senden"}
              </button>
            </div>
          )}
          {feedback && (
            <p data-testid="detail-reply-feedback" className="mt-3 text-sm text-emerald-400">
              {feedback}
            </p>
          )}
        </div>

        <div className="mt-8 border-t border-white/10 pt-6">
          <button
            data-testid="detail-delete"
            onClick={() => {
              onDelete(quote.id);
              onClose();
            }}
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.15em] text-zinc-500 transition-colors hover:text-chili"
          >
            <Trash2 size={13} /> Anfrage löschen
          </button>
        </div>
      </aside>
    </div>
  );
};

export default QuoteDetail;
