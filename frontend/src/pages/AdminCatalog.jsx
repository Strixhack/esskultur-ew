import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Check, RefreshCw } from "lucide-react";
import { API } from "@/context/AuthContext";

const PriceRow = ({ id, name, desc, price, unit, value, saving, saved, onChange, onSave, kind }) => (
  <div data-testid={`catalog-${kind}-${id}`} className="flex flex-wrap items-center gap-4 border border-white/10 p-5">
    <div className="min-w-0 flex-1">
      <p className="font-display text-base font-bold uppercase tracking-tight text-white">{name}</p>
      {desc && <p className="mt-1 truncate text-xs text-zinc-500">{desc}</p>}
    </div>
    <div className="flex items-center gap-3">
      <div className="flex items-baseline gap-2">
        <input
          data-testid={`catalog-${kind}-price-${id}`}
          type="number"
          min="0.5"
          step="0.5"
          value={value}
          onChange={(e) => onChange(id, e.target.value)}
          className="w-24 border-b border-white/20 bg-transparent py-2 text-right font-mono text-sm text-white outline-none [color-scheme:dark] focus:border-lime-400"
        />
        <span className="font-mono text-xs text-zinc-500">€ {unit}</span>
      </div>
      <button
        data-testid={`catalog-${kind}-save-${id}`}
        disabled={saving === id || value === "" || parseFloat(value) === price}
        onClick={() => onSave(id)}
        className="inline-flex items-center gap-2 rounded-full bg-lime-400 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-ink transition-opacity disabled:opacity-30"
      >
        {saved === id ? <Check size={13} /> : null}
        {saving === id ? "…" : saved === id ? "Gespeichert" : "Speichern"}
      </button>
    </div>
  </div>
);

const AdminCatalog = () => {
  const [menu, setMenu] = useState(null);
  const [edits, setEdits] = useState({});
  const [saving, setSaving] = useState(null);
  const [saved, setSaved] = useState(null);

  const load = useCallback(() => {
    axios
      .get(`${API}/order-menu`, { withCredentials: true })
      .then((res) => {
        setMenu(res.data);
        const next = {};
        res.data.formats.forEach((f) => (next[`f:${f.id}`] = String(f.base_pp)));
        res.data.dishes.forEach((d) => (next[`d:${d.id}`] = String(d.pp)));
        setEdits(next);
      })
      .catch(() => setMenu(null));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (kind, id) => {
    const key = `${kind === "formats" ? "f" : "d"}:${id}`;
    const val = parseFloat(edits[key]);
    if (!val || val <= 0) return;
    setSaving(id);
    try {
      await axios.put(
        `${API}/order-catalog/${kind}/${id}`,
        kind === "formats" ? { base_pp: val } : { pp: val },
        { withCredentials: true }
      );
      await load();
      setSaved(id);
      setTimeout(() => setSaved(null), 2000);
    } finally {
      setSaving(null);
    }
  };

  if (!menu) {
    return <p className="mt-8 font-mono text-xs uppercase tracking-widest text-zinc-500">Lädt …</p>;
  }

  return (
    <div className="mt-8 flex flex-col gap-8 pb-16" data-testid="admin-catalog">
      <div className="flex items-center justify-between">
        <p className="max-w-xl text-sm text-zinc-500">
          Richtpreise für den Konfigurator unter <span className="text-zinc-300">/bestellen</span> — Änderungen wirken sofort.
        </p>
        <button
          data-testid="admin-catalog-refresh"
          onClick={load}
          aria-label="Aktualisieren"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition-colors hover:border-lime-400 hover:text-lime-400"
        >
          <RefreshCw size={14} />
        </button>
      </div>

      <section>
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime-400">Formate — Grundpreis pro Person</p>
        <div className="mt-4 flex flex-col gap-3">
          {menu.formats.map((f) => (
            <PriceRow
              key={f.id}
              kind="format"
              id={f.id}
              name={f.name}
              desc={f.desc}
              price={f.base_pp}
              unit="/ Person"
              value={edits[`f:${f.id}`] ?? ""}
              saving={saving}
              saved={saved}
              onChange={(id, v) => setEdits((e) => ({ ...e, [`f:${id}`]: v }))}
              onSave={(id) => save("formats", id)}
            />
          ))}
        </div>
      </section>

      <section>
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime-400">Gerichte — Aufpreis pro Person</p>
        <div className="mt-4 flex flex-col gap-3">
          {menu.dishes.map((d) => (
            <PriceRow
              key={d.id}
              kind="dish"
              id={d.id}
              name={d.name}
              desc={d.desc}
              price={d.pp}
              unit="p.P."
              value={edits[`d:${d.id}`] ?? ""}
              saving={saving}
              saved={saved}
              onChange={(id, v) => setEdits((e) => ({ ...e, [`d:${id}`]: v }))}
              onSave={(id) => save("dishes", id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminCatalog;
