export type Mood = "hello" | "happy" | "sad" | "loading";

const INK = "#2a1b5e";
const CREAM = "#fff1d8";
const LIMB = { stroke: "#8a62fb", strokeWidth: 14, strokeLinecap: "round", fill: "none" } as const;

// The twelve marks on the dial, longer at 12, 3, 6 and 9
const TICKS = Array.from({ length: 12 }, (_, hour) => {
  const angle = (hour * Math.PI) / 6;
  const point = (r: number) =>
    `${(120 + Math.sin(angle) * r).toFixed(1)} ${(140.5 - Math.cos(angle) * r).toFixed(1)}`;
  return `M${point(hour % 3 ? 54 : 49)}L${point(57)}`;
}).join("");

/**
 * Soniya, the clock lady ("soniya" also means "second"). Drawn in code and not in a picture file,
 * so that she can blink, wave and turn her hands. The movements are in globals.css.
 */
export default function Mascot({ mood = "hello", className }: { mood?: Mood; className: string }) {
  return (
    <svg viewBox="0 0 240 258" aria-hidden className={`mascot mascot-${mood} ${className}`}>
      <defs>
        <Gradient id="mascot-rim" from="#d6c4ff" to="#7443f6" />
        <Gradient id="mascot-gold" from="#ffe796" to="#f7a325" />
        <Gradient id="mascot-coral" from="#ff9db5" to="#f0467a" />
        <Gradient id="mascot-book" from="#6fd6ff" to="#2f86f2" />
        <radialGradient id="mascot-face" cx=".38" cy=".28" r=".9">
          <stop stopColor="#fffefb" />
          <stop offset=".62" stopColor="#fff5e0" />
          <stop offset="1" stopColor="#ffdfae" />
        </radialGradient>
      </defs>

      <ellipse cx="120" cy="248" rx="64" ry="7" fill="#050722" opacity=".35" />
      <path d="M97 206v26M143 206v26" {...LIMB} />
      <Shoe transform="translate(92 233)" />
      <Shoe transform="translate(148 233) scale(-1 1)" />

      <g className="mascot-body">
        <g transform="rotate(-3 120 200)">
          {mood === "sad" ? (
            <>
              <path d="M48 156C34 162 28 174 30 188" {...LIMB} />
              <circle cx="30" cy="196" r="12.5" fill={CREAM} />
            </>
          ) : (
            <g className="mascot-arm">
              <path d="M50 160C32 160 23 146 23 126" {...LIMB} />
              <circle cx="22" cy="114" r="13" fill={CREAM} />
              <path d="M33 119l7-7" stroke={CREAM} strokeWidth="9" strokeLinecap="round" />
            </g>
          )}

          <g className="mascot-bells">
            <Bell transform="translate(69 63) rotate(-38)" />
            <Bell transform="translate(171 63) rotate(38)" />
          </g>
          <circle cx="120" cy="139" r="80" fill="url(#mascot-rim)" />
          <circle cx="120" cy="139" r="67" fill="#4f28c9" />
          <circle cx="120" cy="141" r="64.5" fill="url(#mascot-face)" />
          <path d="M53 116a71 71 0 0 1 30-37" stroke="#fff" strokeOpacity=".65" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d={TICKS} stroke="#eab968" strokeWidth="5" strokeLinecap="round" />

          {/* Both hands point at 12, until she is loading */}
          <path className="mascot-hour" d="M120 139.5V111" stroke="#f0467a" strokeWidth="7" strokeLinecap="round" />
          <path className="mascot-minute" d="M120 139.5V96" stroke="#f7a325" strokeWidth="6" strokeLinecap="round" />

          <ellipse cx="79" cy="157" rx="10" ry="6.5" fill="#ff8ba0" opacity=".65" />
          <ellipse cx="161" cy="157" rx="10" ry="6.5" fill="#ff8ba0" opacity=".65" />
          <g className="mascot-eyes">
            <Eye mood={mood} side={-1} />
            <Eye mood={mood} side={1} />
          </g>
          <circle cx="120" cy="139.5" r="6" fill="#f0467a" />
          <Mouth mood={mood} />

          <g transform="translate(120 57)">
            <path
              d="M0 1C-9-15-29-20-33-11c-3 8-3 15 0 23 4 9 24 4 33-11zM0 1C9-15 29-20 33-11c3 8 3 15 0 23-4 9-24 4-33-11z"
              fill="url(#mascot-coral)"
            />
            <path d="M-13-2l-12-4M-13 5l-11 4M13-2l12-4M13 5l11 4" stroke="#c92c5e" strokeWidth="3" strokeLinecap="round" />
            <rect x="-8.5" y="-9" width="17" height="20" rx="7.5" fill="#ff7d9c" />
          </g>

          <path d="M192 166c13 3 18 10 18 20" {...LIMB} />
          <g transform="translate(193 200) rotate(9)">
            <rect x="-19" y="-27" width="44" height="56" rx="6" fill={CREAM} />
            <path d="M22-20v44M18-20v44" stroke="#e9c48a" strokeWidth="2" />
            <rect x="-26" y="-30" width="44" height="60" rx="7" fill="url(#mascot-book)" />
            <path d="M-18-30v60" stroke="#1f6fd6" strokeWidth="3" />
            <path
              d="M1-13l4 8 8.9 1.3-6.4 6.3 1.5 8.8L1 7.2l-8 4.2 1.5-8.8-6.4-6.3L-3-5z"
              fill="#ffe796"
              stroke="#ffe796"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
          <circle cx="212" cy="196" r="12.5" fill={CREAM} />
        </g>
      </g>
    </svg>
  );
}

function Gradient({ id, from, to }: { id: string; from: string; to: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2=".7" y2="1">
      <stop stopColor={from} />
      <stop offset="1" stopColor={to} />
    </linearGradient>
  );
}

function Bell({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <path d="M-30 13a30 30 0 0 1 60 0z" fill="url(#mascot-gold)" />
      <rect x="-34" y="8" width="68" height="10" rx="5" fill="#ee9416" />
      <circle cy="-21" r="7" fill="#f7a325" />
      <path d="M-20 1a22 22 0 0 1 11-12" stroke="#fff" strokeOpacity=".7" strokeWidth="5" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Shoe({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <path d="M-21 11c0-11 9-18 20-18h7c7 0 11 4 11 11v7z" fill="url(#mascot-coral)" />
      <rect x="-23" y="8" width="43" height="9" rx="4.5" fill={CREAM} />
    </g>
  );
}

function Eye({ mood, side }: { mood: Mood; side: -1 | 1 }) {
  const line = { stroke: INK, strokeLinecap: "round", fill: "none" } as const;
  return (
    <g transform={`translate(${120 + side * 26} 134) scale(${side} 1)`}>
      {mood === "happy" ? (
        <path d="M-13 6C-9-9 9-9 13 6" strokeWidth="6.5" {...line} />
      ) : (
        <>
          <ellipse rx="11.5" ry="15" fill={INK} />
          {/* The light is on the same side of both eyes. She looks up at her hands while loading */}
          <circle cx={mood === "loading" ? 0 : -3.5 * side} cy={mood === "loading" ? -7.5 : -6} r="5" fill="#fff" />
          <path d="M8.5-9.5q4-1.5 6.5-5.5M11.5-3q4.5 0 8-3" strokeWidth="3.6" {...line} />
        </>
      )}
      {mood === "sad" && <path d="M12-20q-8-7-17-6" strokeWidth="4.5" {...line} />}
    </g>
  );
}

function Mouth({ mood }: { mood: Mood }) {
  if (mood === "sad")
    return <path d="M108 173q12-11 24 0" stroke="#7d1f45" strokeWidth="5.5" strokeLinecap="round" fill="none" />;
  if (mood === "loading") return <ellipse cx="120" cy="165" rx="7.5" ry="8.5" fill="#7d1f45" />;
  return (
    <>
      <path d="M103 157q17 4 34 0c1.5 13-6 22-17 22s-18.5-9-17-22z" fill="#7d1f45" />
      <path d="M109 173c2.5-5 7-6.5 11-6.5s8.5 1.5 11 6.5c-2.7 3.8-6.5 6-11 6s-8.3-2.2-11-6z" fill="#ff7d93" />
    </>
  );
}
