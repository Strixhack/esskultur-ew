import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { API } from "@/context/AuthContext";

const AdminChats = () => {
  const [sessions, setSessions] = useState(null);
  const [thread, setThread] = useState(null);

  const load = useCallback(() => {
    axios
      .get(`${API}/chat-sessions`, { withCredentials: true })
      .then((res) => setSessions(res.data))
      .catch(() => setSessions([]));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openThread = async (sid) => {
    const res = await axios.get(`${API}/chat-sessions/${sid}`, { withCredentials: true });
    setThread({ id: sid, messages: res.data });
  };

  if (thread) {
    return (
      <div className="mt-8 pb-16" data-testid="admin-chat-thread">
        <button
          data-testid="admin-thread-back"
          onClick={() => setThread(null)}
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.15em] text-zinc-400 transition-colors hover:text-chili"
        >
          <ArrowLeft size={14} /> Alle Chats
        </button>
        <p className="mt-4 font-mono text-xs text-zinc-600">
          Session {thread.id.slice(0, 8)}… · {thread.messages.length} Nachrichten
        </p>
        <div className="mt-6 flex max-w-2xl flex-col gap-3">
          {thread.messages.map((m, i) => (
            <div
              key={i}
              data-testid={`thread-msg-${m.role}-${i}`}
              className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                m.role === "user" ? "ml-auto bg-chili/15 text-white" : "bg-white/5 text-zinc-300"
              }`}
            >
              <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-500">
                {m.role === "user" ? "Besucher" : "Assistent"} ·{" "}
                {new Date(m.created_at).toLocaleString("de-DE")}
              </span>
              {m.text}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 flex flex-col gap-3 pb-16" data-testid="admin-chats">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500">
          {sessions ? `${sessions.length} Unterhaltungen` : "Lädt …"}
        </p>
        <button
          data-testid="admin-chats-refresh"
          onClick={load}
          aria-label="Aktualisieren"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition-colors hover:border-chili hover:text-chili"
        >
          <RefreshCw size={14} />
        </button>
      </div>
      {sessions && sessions.length === 0 && (
        <p className="border border-white/10 p-8 text-center text-sm text-zinc-500">
          Noch keine Chat-Unterhaltungen.
        </p>
      )}
      {(sessions || []).map((s) => (
        <button
          key={s.session_id}
          data-testid={`admin-chat-session-${s.session_id.slice(0, 8)}`}
          onClick={() => openThread(s.session_id)}
          className="group flex items-center justify-between gap-4 border border-white/10 p-5 text-left transition-colors hover:border-chili/50"
        >
          <div className="min-w-0">
            <p className="truncate text-sm text-zinc-200">
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-chili">
                {s.last_role === "user" ? "Besucher" : "Assistent"}:{" "}
              </span>
              {s.last_message}
            </p>
            <p className="mt-1 font-mono text-[11px] text-zinc-600">
              {new Date(s.last_at).toLocaleString("de-DE")} · {s.message_count} Nachrichten
            </p>
          </div>
          <span className="shrink-0 font-mono text-xs text-zinc-600 transition-colors group-hover:text-chili">
            {s.session_id.slice(0, 8)}…
          </span>
        </button>
      ))}
    </div>
  );
};

export default AdminChats;
