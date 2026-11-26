import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { API } from "@/context/AuthContext";

const ThemeContext = createContext({ theme: "none", setTheme: () => {} });
const LS_KEY = "ew_festival_theme";

export const THEMES = {
  none:        { label: "Kein Theme",   emoji: "⬜" },
  christmas:   { label: "Weihnachten",  emoji: "🎄" },
  newyear:     { label: "Silvester",    emoji: "🎆" },
  easter:      { label: "Ostern",       emoji: "🐣" },
  halloween:   { label: "Halloween",    emoji: "🎃" },
  oktoberfest: { label: "Oktoberfest",  emoji: "🍺" },
};

const applyTheme = (t) => {
  document.documentElement.setAttribute("data-festival", t);
};

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(() => {
    const saved = localStorage.getItem(LS_KEY) || "none";
    applyTheme(saved);
    return saved;
  });

  useEffect(() => {
    // Try to sync from backend; update localStorage if backend has a newer value
    axios.get(`${API}/settings`).then((r) => {
      const t = r.data?.festival_theme || "none";
      localStorage.setItem(LS_KEY, t);
      applyTheme(t);
      setThemeState(t);
    }).catch(() => {
      // Backend unavailable — localStorage value already applied
    });
  }, []);

  const setTheme = async (t) => {
    applyTheme(t);
    setThemeState(t);
    localStorage.setItem(LS_KEY, t);
    try {
      await axios.patch(`${API}/settings`, { festival_theme: t }, { withCredentials: true });
    } catch {
      // Backend sync failed — theme is still saved locally
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
