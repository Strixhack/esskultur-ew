import { useEffect, useRef } from "react";

const REINDEER_COUNT = 4;
const SPACING = 68;
const C = "rgba(255,248,228,0.92)";
const CS = "rgba(255,248,228,0.5)";

function Reindeer({ x, isRudolph = false }) {
  return (
    <g transform={`translate(${x}, 0)`}>
      <ellipse cx="0" cy="52" rx="20" ry="10" fill={C} />
      <line x1="16" y1="46" x2="24" y2="38" stroke={C} strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="28" cy="34" rx="9" ry="7" fill={C} />
      <line x1="24" y1="28" x2="20" y2="18" stroke={C} strokeWidth="2" strokeLinecap="round" />
      <line x1="20" y1="18" x2="16" y2="12" stroke={C} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="20" y1="18" x2="23" y2="11" stroke={C} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="30" y1="27" x2="34" y2="17" stroke={C} strokeWidth="2" strokeLinecap="round" />
      <line x1="34" y1="17" x2="30" y2="11" stroke={C} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="34" y1="17" x2="38" y2="12" stroke={C} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="-10" y1="61" x2="-13" y2="74" stroke={C} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="-4"  y1="62" x2="-5"  y2="76" stroke={C} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="6"   y1="62" x2="8"   y2="76" stroke={C} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="12"  y1="61" x2="16"  y2="74" stroke={C} strokeWidth="2.5" strokeLinecap="round" />
      {isRudolph && <circle cx="37" cy="36" r="4.5" fill="rgba(255,60,60,0.98)" />}
    </g>
  );
}

function Sleigh({ x }) {
  return (
    <g transform={`translate(${x}, 0)`}>
      <path d="M-10,76 Q10,82 60,76" stroke={C} strokeWidth="3" fill="none" strokeLinecap="round" />
      <line x1="5"  y1="76" x2="8"  y2="58" stroke={C} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="30" y1="74" x2="32" y2="58" stroke={C} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="52" y1="76" x2="52" y2="58" stroke={C} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M5,58 Q10,46 28,46 L60,46 Q66,46 66,54 L66,58 Z" fill={C} />
      <path d="M5,58 Q0,56 2,48 Q4,42 10,42" stroke={C} strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="22" cy="38" rx="12" ry="10" fill={C} />
      <line x1="22" y1="28" x2="22" y2="22" stroke={C} strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="22" cy="22" rx="6" ry="3" fill={C} />
      <ellipse cx="47" cy="38" rx="13" ry="14" fill={C} />
      <circle cx="47" cy="22" r="9" fill={C} />
      <path d="M40,16 Q44,2 52,8 L48,16 Z" fill={C} />
      <line x1="38" y1="17" x2="56" y2="17" stroke={C} strokeWidth="4" strokeLinecap="round" />
      <circle cx="52" cy="8" r="3.5" fill="rgba(255,255,255,0.98)" />
      <path d="M40,25 Q47,32 54,25" stroke={CS} strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
}

export default function SantaFly() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const delay = Math.random() * 20;
    el.style.animationDelay = `${delay}s`;
  }, []);

  const totalW = REINDEER_COUNT * SPACING + 150;
  const reinPoints = Array.from({ length: REINDEER_COUNT }, (_, i) => {
    const rx = i * SPACING + 36;
    return `${rx},36`;
  }).join(" ") + ` ${REINDEER_COUNT * SPACING + 10},44`;

  return (
    <div
      ref={ref}
      style={{
        position: "fixed",
        top: "8vh",
        left: 0,
        width: `${totalW}px`,
        pointerEvents: "none",
        zIndex: 15,
        animation: "santaFly 48s linear infinite",
        willChange: "transform",
      }}
      aria-hidden="true"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${totalW} 90`}
        width={totalW}
        height="90"
        overflow="visible"
      >
        <polyline
          points={reinPoints}
          stroke={CS}
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        />
        {Array.from({ length: REINDEER_COUNT }, (_, i) => (
          <Reindeer key={i} x={i * SPACING} isRudolph={i === 0} />
        ))}
        <Sleigh x={REINDEER_COUNT * SPACING + 10} />
      </svg>
    </div>
  );
}
