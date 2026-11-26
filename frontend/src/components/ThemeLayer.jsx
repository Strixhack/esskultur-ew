import { useEffect, useRef } from "react";
import { useTheme } from "@/context/ThemeContext";

const PARTICLES = {
  christmas:   ["❄️", "⛄", "🎄", "❄️", "❄️", "🌟", "❄️"],
  newyear:     ["✨", "🎆", "⭐", "✨", "🎇", "✨", "⭐"],
  easter:      ["🐣", "🌷", "🥚", "🌸", "🐰", "🌼", "🥚"],
  halloween:   ["🦇", "🕷️", "🎃", "👻", "🕸️", "🦇", "💀"],
  oktoberfest: ["🍺", "🥨", "🏔️", "🎺", "🍺", "🌻", "🥨"],
};

const COUNT = 22;

const ThemeLayer = () => {
  const { theme } = useTheme();
  const layerRef = useRef(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.innerHTML = "";
    if (!PARTICLES[theme]) return;

    const emojis = PARTICLES[theme];
    for (let i = 0; i < COUNT; i++) {
      const el = document.createElement("span");
      el.className = "festival-particle";
      el.textContent = emojis[i % emojis.length];
      el.style.left = `${Math.random() * 100}%`;
      el.style.animationDuration = `${5 + Math.random() * 8}s`;
      el.style.animationDelay = `${Math.random() * 8}s`;
      el.style.fontSize = `${1.0 + Math.random() * 1.2}rem`;
      layer.appendChild(el);
    }
  }, [theme]);

  return <div id="festival-layer" ref={layerRef} aria-hidden="true" />;
};

export default ThemeLayer;
