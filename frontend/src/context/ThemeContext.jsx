import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { API } from "@/context/AuthContext";

const ThemeContext = createContext({ theme: "none", setTheme: () => {} });

export const THEMES = {
  none:       { label: "Kein Theme",    emoji: "⬜" },
  christmas:  { label: "Weihnachten",   emoji: "🎄" },
  newyear:    { label: "Silvester",      emoji: "🎆" },
  easter:     { label: "Ostern",         emoji: "🐣" },
  halloween:  { label: "Halloween",      emoji: "🎃" },
  oktoberfest:{ label: "Oktoberfest",    emoji: "🍺" },
};

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState("none");

  useEffect(() => {
    axios.get(`${API}/settings`).then((r) => {
      const t = r.data?.festival_theme || "none";
      applyTheme(t);
      setThemeState(t);
    }).catch(() => {});
  }, []);

  const applyTheme = (t) => {
    document.documentElement.setAttribute("data-festival", t);
  };

  const setTheme = async (t) => {
    applyTheme(t);
    setThemeState(t);
    await axios.patch(`${API}/settings`, { festival_theme: t }, { withCredentials: true });
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
