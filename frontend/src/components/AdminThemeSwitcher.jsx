import { useTheme, THEMES } from "@/context/ThemeContext";

const AdminThemeSwitcher = () => {
  const { theme, setTheme } = useTheme();

  return (
    <div data-testid="admin-theme-switcher" className="border border-white/10 p-5">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Festival-Theme</p>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {Object.entries(THEMES).map(([key, t]) => (
          <button
            key={key}
            data-testid={`theme-btn-${key}`}
            onClick={() => setTheme(key)}
            className={`flex items-center gap-2 border p-3 text-left text-sm transition-all ${
              theme === key
                ? "border-chili bg-chili/10 text-white"
                : "border-white/10 text-zinc-400 hover:border-white/30"
            }`}
          >
            <span className="text-lg">{t.emoji}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>
      {theme !== "none" && (
        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.15em] text-chili">
          Aktiv: {THEMES[theme]?.label} — sichtbar für alle Besucher
        </p>
      )}
    </div>
  );
};

export default AdminThemeSwitcher;
