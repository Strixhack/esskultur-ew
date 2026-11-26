import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { MessageCircle, X, Send } from "lucide-react";
import { useLanguage } from "@/context/AppContext";
import { API } from "@/context/AuthContext";

const copy = {
  de: {
    title: "Esskultur Assistent",
    subtitle: "Catering · Food Trucks · Pop-Ups · Events",
    placeholder: "Schreib uns …",
    open: "Chat öffnen",
    greeting:
      "Hey! Frag mich alles zu Catering, Food Trucks, Pop-Ups oder deinem Event.",
    chips: ["Was bietet ihr an?", "Burger-Station buchen", "Was kostet Catering?"],
    error:
      "Der Assistent ist gerade nicht erreichbar — schreib uns direkt an info@esskulturew.de.",
  },
  en: {
    title: "Esskultur Assistant",
    subtitle: "Catering · Food Trucks · Pop-Ups · Events",
    placeholder: "Write to us …",
    open: "Open chat",
    greeting:
      "Hey! Ask me anything about catering, food trucks, pop-ups or your event.",
    chips: ["What do you offer?", "Book the burger station", "What does catering cost?"],
    error:
      "The assistant is unavailable right now — email us at info@esskulturew.de.",
  },
};

const getSessionId = () => {
  let id = localStorage.getItem("ew-chat-session");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("ew-chat-session", id);
  }
  return id;
};

const ChatWidget = () => {
  const { lang } = useLanguage();
  const { pathname } = useLocation();
  const c = copy[lang];
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: "assistant", text: c.greeting }]);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  if (pathname.startsWith("/admin") || pathname.startsWith("/bestellen")) return null;

  const send = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg || busy) return;
    setInput("");
    setBusy(true);
    setMessages((m) => [...m, { role: "user", text: msg }, { role: "assistant", text: "" }]);
    try {
      const res = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: getSessionId(), message: msg, language: lang }),
      });
      if (!res.ok || !res.body) throw new Error("chat failed");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let failed = false;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop();
        for (const part of parts) {
          if (!part.startsWith("data: ")) continue;
          const payload = JSON.parse(part.slice(6));
          if (payload.error) failed = true;
          if (payload.t) {
            setMessages((m) => {
              const next = [...m];
              next[next.length - 1] = { role: "assistant", text: next[next.length - 1].text + payload.t };
              return next;
            });
          }
        }
      }
      if (failed) throw new Error("stream error");
    } catch {
      setMessages((m) => {
        const next = [...m];
        next[next.length - 1] = { role: "assistant", text: c.error };
        return next;
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        data-testid="chat-open-btn"
        onClick={() => setOpen(!open)}
        aria-label={c.open}
        className="fixed bottom-24 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-coal text-white shadow-lg transition-all hover:border-chili hover:text-chili md:bottom-6 md:right-6"
      >
        {open ? <X size={20} /> : <MessageCircle size={20} />}
      </button>

      {open && (
        <div
          data-testid="chat-panel"
          className="fixed bottom-[9.5rem] right-4 z-[70] flex h-[60vh] max-h-[540px] w-[92vw] max-w-sm flex-col border border-white/10 bg-ink shadow-2xl md:bottom-24 md:right-6"
          data-lenis-prevent
        >
          <div className="border-b border-white/10 p-4">
            <p className="font-display text-base font-bold uppercase tracking-tight text-white">
              {c.title}
            </p>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.15em] text-chili">
              {c.subtitle}
            </p>
          </div>

          <div ref={listRef} className="no-scrollbar flex-1 space-y-3 overflow-y-auto p-4" data-testid="chat-messages">
            {messages.map((m, i) => (
              <div
                key={i}
                data-testid={`chat-msg-${m.role}-${i}`}
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "ml-auto bg-chili text-ink"
                    : "bg-white/5 text-zinc-200"
                }`}
              >
                {m.text}
                {m.role === "assistant" && busy && i === messages.length - 1 && (
                  <span className="ml-1 inline-block h-3 w-1 animate-pulse bg-chili" />
                )}
              </div>
            ))}
            {messages.length <= 1 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {c.chips.map((chip) => (
                  <button
                    key={chip}
                    data-testid={`chat-chip-${chip.toLowerCase().replace(/[^a-z]/g, "-")}`}
                    onClick={() => send(chip)}
                    className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-chili hover:text-chili"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            className="flex items-center gap-2 border-t border-white/10 p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input
              data-testid="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={c.placeholder}
              maxLength={1000}
              className="flex-1 rounded-full border border-white/15 bg-transparent px-4 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-zinc-600 focus:border-chili"
            />
            <button
              data-testid="chat-send-btn"
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-chili text-ink transition-colors hover:bg-chili-dark disabled:opacity-40"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default ChatWidget;
