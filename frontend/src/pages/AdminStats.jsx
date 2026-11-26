import { useEffect, useState } from "react";
import axios from "axios";
import { API } from "@/context/AuthContext";

const SERVICE_LABELS = { catering: "Catering", food_truck: "Food Truck", pop_up: "Pop-Up", event: "Event" };

const Tile = ({ label, value, testid }) => (
  <div data-testid={testid} className="border border-white/10 p-5">
    <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">{label}</p>
    <p className="mt-2 font-display text-4xl font-extrabold tracking-tighter text-white">{value}</p>
  </div>
);

const AdminStats = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axios
      .get(`${API}/quotes/stats`, { withCredentials: true })
      .then((res) => setStats(res.data))
      .catch(() => setStats(null));
  }, []);

  if (!stats) return null;
  const max = Math.max(1, ...Object.values(stats.by_service || {}));

  return (
    <div data-testid="admin-stats" className="mt-10 grid gap-6 lg:grid-cols-2">
      <div className="grid grid-cols-3 gap-3">
        <Tile label="Gesamt" value={stats.total} testid="admin-stat-total" />
        <Tile label="Neu" value={stats.new} testid="admin-stat-new" />
        <Tile label="Diese Woche" value={stats.this_week} testid="admin-stat-week" />
      </div>
      <div className="border border-white/10 p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Nach Leistung</p>
        <div className="mt-4 space-y-3">
          {Object.entries(SERVICE_LABELS).map(([key, label]) => {
            const count = stats.by_service?.[key] || 0;
            return (
              <div key={key} data-testid={`admin-stat-bar-${key}`} className="flex items-center gap-3">
                <span className="w-24 shrink-0 text-xs text-zinc-400">{label}</span>
                <div className="h-2 flex-1 bg-white/5">
                  <div
                    className="h-full bg-chili transition-all duration-700"
                    style={{ width: `${(count / max) * 100}%` }}
                  />
                </div>
                <span className="w-8 text-right font-mono text-xs text-zinc-400">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AdminStats;
