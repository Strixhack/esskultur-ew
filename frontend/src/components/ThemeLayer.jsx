import { useEffect, useRef } from "react";
import { useTheme } from "@/context/ThemeContext";
import SantaFly from "@/components/SantaFly";

// SVG paths for each theme's particles
const THEME_PARTICLES = {
  christmas: [
    // Snowflake
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none">
      <g stroke="rgba(180,220,255,0.9)" stroke-width="2" stroke-linecap="round">
        <line x1="20" y1="2" x2="20" y2="38"/>
        <line x1="2" y1="20" x2="38" y2="20"/>
        <line x1="6.5" y1="6.5" x2="33.5" y2="33.5"/>
        <line x1="33.5" y1="6.5" x2="6.5" y2="33.5"/>
        <line x1="20" y1="2" x2="14" y2="10"/><line x1="20" y1="2" x2="26" y2="10"/>
        <line x1="20" y1="38" x2="14" y2="30"/><line x1="20" y1="38" x2="26" y2="30"/>
        <line x1="2" y1="20" x2="10" y2="14"/><line x1="2" y1="20" x2="10" y2="26"/>
        <line x1="38" y1="20" x2="30" y2="14"/><line x1="38" y1="20" x2="30" y2="26"/>
      </g>
    </svg>`,
    // Snow dot
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><circle cx="10" cy="10" r="6" fill="rgba(220,240,255,0.85)"/></svg>`,
    // Star
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><polygon points="20,2 25,15 38,15 28,24 32,38 20,30 8,38 12,24 2,15 15,15" fill="rgba(255,220,80,0.9)" stroke="rgba(255,200,50,0.5)" stroke-width="1"/></svg>`,
  ],
  newyear: [
    // Sparkle star
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
      <polygon points="20,2 22,17 38,20 22,23 20,38 18,23 2,20 18,17" fill="rgba(255,220,50,0.95)"/>
    </svg>`,
    // Circle confetti
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="rgba(255,180,0,0.9)"/></svg>`,
    // Rect confetti
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 12"><rect width="24" height="12" rx="2" fill="rgba(255,80,120,0.9)"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 12"><rect width="24" height="12" rx="2" fill="rgba(80,180,255,0.9)"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 12"><rect width="24" height="12" rx="2" fill="rgba(180,255,100,0.9)"/></svg>`,
  ],
  easter: [
    // Egg
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 40">
      <ellipse cx="15" cy="22" rx="13" ry="17" fill="rgba(255,180,200,0.9)" stroke="rgba(255,120,160,0.4)" stroke-width="1.5"/>
      <ellipse cx="15" cy="22" rx="13" ry="17" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="3" stroke-dasharray="4 6" transform="rotate(-20,15,22)"/>
    </svg>`,
    // Flower / petal
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">
      <circle cx="18" cy="8" r="6" fill="rgba(255,210,100,0.85)"/>
      <circle cx="28" cy="18" r="6" fill="rgba(255,160,180,0.85)"/>
      <circle cx="18" cy="28" r="6" fill="rgba(140,220,140,0.85)"/>
      <circle cx="8" cy="18" r="6" fill="rgba(180,160,255,0.85)"/>
      <circle cx="18" cy="18" r="5" fill="rgba(255,240,180,0.95)"/>
    </svg>`,
    // Leaf
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 36">
      <path d="M15,2 Q28,10 25,24 Q20,34 15,34 Q10,34 5,24 Q2,10 15,2Z" fill="rgba(100,210,120,0.85)"/>
      <line x1="15" y1="4" x2="15" y2="32" stroke="rgba(60,150,80,0.6)" stroke-width="1.5"/>
    </svg>`,
  ],
  halloween: [
    // Bat
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 30">
      <path d="M25,15 Q18,5 5,8 Q12,14 10,18 Q16,16 25,20 Q34,16 40,18 Q38,14 45,8 Q32,5 25,15Z" fill="rgba(60,0,80,0.9)"/>
      <circle cx="23" cy="13" r="2" fill="rgba(255,60,60,0.95)"/>
      <circle cx="27" cy="13" r="2" fill="rgba(255,60,60,0.95)"/>
    </svg>`,
    // Ghost
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 44">
      <path d="M4,22 Q4,4 18,4 Q32,4 32,22 L32,40 Q28,36 24,40 Q21,36 18,40 Q15,36 12,40 Q8,36 4,40Z" fill="rgba(230,230,255,0.85)"/>
      <circle cx="13" cy="20" r="3" fill="rgba(40,0,60,0.9)"/>
      <circle cx="23" cy="20" r="3" fill="rgba(40,0,60,0.9)"/>
    </svg>`,
    // Pumpkin
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
      <ellipse cx="20" cy="24" rx="17" ry="14" fill="rgba(220,100,20,0.9)"/>
      <ellipse cx="10" cy="24" rx="8" ry="12" fill="rgba(200,80,10,0.7)"/>
      <ellipse cx="30" cy="24" rx="8" ry="12" fill="rgba(200,80,10,0.7)"/>
      <rect x="17" y="10" width="6" height="6" rx="2" fill="rgba(80,140,40,0.9)"/>
      <polygon points="13,20 17,24 13,28" fill="rgba(255,200,0,0.9)"/>
      <polygon points="27,20 23,24 27,28" fill="rgba(255,200,0,0.9)"/>
      <rect x="15" y="26" width="10" height="3" fill="rgba(255,200,0,0.9)"/>
    </svg>`,
  ],
  oktoberfest: [
    // Pretzel
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44">
      <path d="M22,8 Q30,8 30,16 Q30,22 22,22 Q14,22 14,16 Q14,8 22,8Z" fill="none" stroke="rgba(180,110,40,0.95)" stroke-width="5" stroke-linecap="round"/>
      <path d="M14,16 Q6,22 10,30 Q14,38 22,36" fill="none" stroke="rgba(180,110,40,0.95)" stroke-width="5" stroke-linecap="round"/>
      <path d="M30,16 Q38,22 34,30 Q30,38 22,36" fill="none" stroke="rgba(180,110,40,0.95)" stroke-width="5" stroke-linecap="round"/>
      <circle cx="14" cy="34" r="2.5" fill="rgba(240,230,210,0.9)"/>
      <circle cx="30" cy="34" r="2.5" fill="rgba(240,230,210,0.9)"/>
      <circle cx="22" cy="12" r="2.5" fill="rgba(240,230,210,0.9)"/>
    </svg>`,
    // Beer mug
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 48">
      <rect x="4" y="12" width="26" height="30" rx="3" fill="rgba(220,180,40,0.9)"/>
      <rect x="4" y="8" width="26" height="8" rx="2" fill="rgba(240,240,240,0.95)"/>
      <path d="M30,18 Q40,18 40,28 Q40,38 30,38" fill="none" stroke="rgba(220,180,40,0.9)" stroke-width="4"/>
    </svg>`,
    // Diamond/rhombus (Bavarian pattern)
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30">
      <polygon points="15,2 28,15 15,28 2,15" fill="rgba(0,100,180,0.75)"/>
    </svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30">
      <polygon points="15,2 28,15 15,28 2,15" fill="rgba(220,180,40,0.75)"/>
    </svg>`,
  ],
};

const rand = (min, max) => Math.random() * (max - min) + min;

export default function ThemeLayer() {
  const { theme } = useTheme();
  const layerRef = useRef(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.innerHTML = "";
    if (theme === "none") return;

    const svgs = THEME_PARTICLES[theme] || [];
    if (!svgs.length) return;

    const count = theme === "newyear" ? 35 : theme === "christmas" ? 30 : 20;

    for (let i = 0; i < count; i++) {
      const wrapper = document.createElement("div");
      const svgSrc = svgs[Math.floor(Math.random() * svgs.length)];
      const size = rand(18, 48);
      const left = rand(0, 100);
      const delay = rand(0, 12);
      const dur = rand(8, 18);
      const swayAmt = rand(30, 80);
      const rot = rand(-180, 180);
      const rotEnd = rot + rand(-120, 120);

      wrapper.style.cssText = `
        position:fixed;
        top:-60px;
        left:${left}%;
        width:${size}px;
        height:${size}px;
        pointer-events:none;
        z-index:9;
        opacity:0;
        animation: themeFall ${dur}s ${delay}s linear infinite;
        --sway:${swayAmt}px;
        --rot-start:${rot}deg;
        --rot-end:${rotEnd}deg;
      `;
      wrapper.innerHTML = svgSrc;
      layer.appendChild(wrapper);
    }
  }, [theme]);

  if (theme === "none") return null;

  return (
    <>
      {theme === "christmas" && <SantaFly />}
      <div ref={layerRef} id="festival-layer" aria-hidden="true" />
    </>
  );
}
