import type { ReactNode } from "react";
import { useIsTalking } from "@/lib/sound";

/** "cheer" is for five right answers in a row, "star" for ten, and "dance" for a finished lesson. */
export type Mood = "hello" | "happy" | "cheer" | "star" | "dance" | "sad" | "cry" | "sleepy" | "loading";

const INK = "#2b3a42";
const CREAM = "#fff1d8";
const BLUE = "#1cb0f6";
const BLUE_DARK = "#1488c0";
const GOLD = "#ffc800";
const GOLD_DARK = "#e59a00";
const CORAL = "#ff6b93";
const CORAL_DARK = "#e0467a";
const MAROON = "#7d1f45";
const LIMB = { stroke: BLUE_DARK, strokeWidth: 14, strokeLinecap: "round", fill: "none" } as const;
const STAR = "M0-15l4.6 9.3 10.3 1.5-7.4 7.2 1.7 10.2L0 8.4l-9.2 4.8 1.7-10.2-7.4-7.2 10.3-1.5z";

// The twelve marks on the dial, longer at 12, 3, 6 and 9
const TICKS = Array.from({ length: 12 }, (_, hour) => {
  const angle = (hour * Math.PI) / 6;
  const point = (r: number) =>
    `${(120 + Math.sin(angle) * r).toFixed(1)} ${(140.5 - Math.cos(angle) * r).toFixed(1)}`;
  return `M${point(hour % 3 ? 54 : 49)}L${point(57)}`;
}).join("");

const HANDS_UP: Mood[] = ["cheer", "star", "dance"];

/** Where stars light up around her */
const SPARKS: Partial<Record<Mood, [x: number, y: number][]>> = {
  happy: [[16, 62], [226, 74], [232, 158]],
  star: [[8, 104], [232, 96], [-4, 176], [244, 170], [120, -8]],
};

/**
 * Soniya, the alarm clock lady ("soniya" also means "second"). Drawn in code and not in a picture
 * file, so that she can jump, dance and talk. The movements are in globals.css.
 */
export default function Mascot({ mood = "hello", className }: { mood?: Mood; className: string }) {
  const isTalking = useIsTalking();
  const handsUp = HANDS_UP.includes(mood);
  const armsDown = mood === "sad" || mood === "cry" || mood === "sleepy";
  return (
    <svg
      viewBox="0 0 240 258"
      aria-hidden
      className={`mascot mascot-${mood} ${isTalking ? "mascot-talking" : ""} ${className}`}
    >
      <ellipse className="mascot-shadow" cx="120" cy="248" rx="64" ry="7" fill="#000" opacity=".12" />
      <g className="mascot-figure">
        <Leg className="mascot-leg-left" />
        <Mirrored>
          <Leg className="mascot-leg-right" />
        </Mirrored>

        <g className="mascot-body">
          <g transform="rotate(-3 120 200)">
            {handsUp ? <RaisedArm /> : armsDown ? <LoweredArm /> : <WavingArm />}
            {handsUp && (
              <Mirrored>
                <RaisedArm className="mascot-arm-right" />
              </Mirrored>
            )}

            <g className="mascot-bells">
              <Bell transform="translate(69 63) rotate(-38)" />
              <Bell transform="translate(171 63) rotate(38)" />
            </g>
            <circle cx="120" cy="139" r="80" fill={BLUE} />
            <circle cx="120" cy="140" r="67" fill={BLUE_DARK} />
            <circle cx="120" cy="141" r="64.5" fill={CREAM} />
            <path d="M176 109a64.5 64.5 0 0 1-112 64 64.5 64.5 0 0 0 112-64z" fill="#ffe2b3" />
            <path d="M53 116a71 71 0 0 1 30-37" stroke="#a5e4ff" strokeWidth="7" strokeLinecap="round" fill="none" />
            <path d={TICKS} stroke="#e2b26a" strokeWidth="5" strokeLinecap="round" />

            {/* Both hands point at 12, until she is loading */}
            <path className="mascot-hour" d="M120 139.5V111" stroke={CORAL_DARK} strokeWidth="7" strokeLinecap="round" />
            <path className="mascot-minute" d="M120 139.5V96" stroke={GOLD_DARK} strokeWidth="6" strokeLinecap="round" />

            <ellipse cx="79" cy="157" rx="10" ry="6.5" fill="#ffb3b8" />
            <ellipse cx="161" cy="157" rx="10" ry="6.5" fill="#ffb3b8" />
            <g className="mascot-eyes">
              <Eye mood={mood} side={-1} />
              <Eye mood={mood} side={1} />
            </g>
            <circle cx="120" cy="139.5" r="6" fill={CORAL_DARK} />
            <g className="mascot-mouth">
              <Mouth mood={mood} />
            </g>
            {mood === "cry" && (
              <g fill="#5cc8ff">
                <Tear x={88} />
                <Tear x={152} delay={-0.45} />
              </g>
            )}

            <g transform="translate(120 57)">
              <path
                d="M0 1C-9-15-29-20-33-11c-3 8-3 15 0 23 4 9 24 4 33-11zM0 1C9-15 29-20 33-11c3 8 3 15 0 23-4 9-24 4-33-11z"
                fill={CORAL}
              />
              <path d="M-13-2l-12-4M-13 5l-11 4M13-2l12-4M13 5l11 4" stroke={CORAL_DARK} strokeWidth="3" strokeLinecap="round" />
              <rect x="-8.5" y="-9" width="17" height="20" rx="7.5" fill="#ff8fae" />
            </g>

            {!handsUp && <Book />}
          </g>
        </g>
      </g>

      {(mood === "cheer" || mood === "star") && (
        <path
          className="mascot-ringing"
          d="M26 48q-9-16 2-31M10 54q-14-24 3-47M214 48q9-16-2-31M230 54q14-24-3-47"
          stroke={GOLD}
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {SPARKS[mood]?.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path className="mascot-spark" style={{ animationDelay: `${i * -0.35}s` }} d={STAR} fill={GOLD} />
        </g>
      ))}
      {mood === "sleepy" &&
        [[204, 52, 0.8], [220, 26, 1.1], [240, -6, 1.45]].map(([x, y, size], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${size})`}>
            <path
              className="mascot-zzz"
              style={{ animationDelay: `${i * 0.5}s` }}
              d="M-7-8H7L-7 8H7"
              stroke={BLUE}
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        ))}
      {mood === "dance" && (
        <>
          <Note x={-2} y={78} color={CORAL} />
          <Note x={236} y={96} color="#58cc02" delay={-0.6} />
          <Note x={222} y={36} color={GOLD} delay={-1.2} />
        </>
      )}
    </svg>
  );
}

const Mirrored = ({ children }: { children: ReactNode }) => (
  <g transform="translate(240 0) scale(-1 1)">{children}</g>
);

function WavingArm() {
  return (
    <g className="mascot-arm">
      <path d="M50 160C32 160 23 146 23 126" {...LIMB} />
      <circle cx="22" cy="114" r="13" fill={CREAM} />
      <path d="M33 119l7-7" stroke={CREAM} strokeWidth="9" strokeLinecap="round" />
    </g>
  );
}

function RaisedArm({ className = "" }: { className?: string }) {
  return (
    <g className={`mascot-arm ${className}`}>
      <path d="M52 156C28 144 16 118 16 88" {...LIMB} />
      <circle cx="16" cy="76" r="13" fill={CREAM} />
      <path d="M26 82l8-5" stroke={CREAM} strokeWidth="9" strokeLinecap="round" />
    </g>
  );
}

function LoweredArm() {
  return (
    <>
      <path d="M48 156C34 162 28 174 30 188" {...LIMB} />
      <circle cx="30" cy="196" r="12.5" fill={CREAM} />
    </>
  );
}

/** Her English book, in the right hand */
function Book() {
  return (
    <>
      <path d="M192 166c13 3 18 10 18 20" {...LIMB} />
      <g transform="translate(193 200) rotate(9)">
        <rect x="-19" y="-27" width="44" height="56" rx="6" fill={CREAM} />
        <path d="M22-20v44M18-20v44" stroke="#e9c48a" strokeWidth="2" />
        <rect x="-26" y="-30" width="44" height="60" rx="7" fill="#58cc02" />
        <path d="M-18-30v60" stroke="#46a302" strokeWidth="3" />
        <path d={STAR} transform="translate(1 0) scale(.85)" fill="#fff" />
      </g>
      <circle cx="212" cy="196" r="12.5" fill={CREAM} />
    </>
  );
}

function Leg({ className }: { className: string }) {
  return (
    <g className={`mascot-leg ${className}`}>
      <path d="M97 206v26" {...LIMB} />
      <g transform="translate(92 233)">
        <path d="M-21 11c0-11 9-18 20-18h7c7 0 11 4 11 11v7z" fill={CORAL} />
        <rect x="-23" y="8" width="43" height="9" rx="4.5" fill={CREAM} />
      </g>
    </g>
  );
}

function Bell({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <path d="M-30 13a30 30 0 0 1 60 0z" fill={GOLD} />
      <rect x="-34" y="8" width="68" height="10" rx="5" fill={GOLD_DARK} />
      <circle cy="-21" r="7" fill={GOLD_DARK} />
      <path d="M-20 1a22 22 0 0 1 11-12" stroke="#fff0a8" strokeWidth="6" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Tear({ x, delay = 0 }: { x: number; delay?: number }) {
  return (
    <g transform={`translate(${x} 150)`}>
      <path className="mascot-tear" style={{ animationDelay: `${delay}s` }} d="M0-9c5 7 8 11 8 16a8 8 0 0 1-16 0c0-5 3-9 8-16z" />
    </g>
  );
}

function Note({ x, y, color, delay = 0 }: { x: number; y: number; color: string; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="mascot-note" style={{ animationDelay: `${delay}s` }}>
        <ellipse cx="-5" cy="12" rx="8" ry="6" transform="rotate(-18 -5 12)" fill={color} />
        <path d="M2 11v-25q8 1 11 9" stroke={color} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
    </g>
  );
}

function Eye({ mood, side }: { mood: Mood; side: -1 | 1 }) {
  const line = { stroke: INK, strokeLinecap: "round", fill: "none" } as const;
  return (
    <g transform={`translate(${120 + side * 26} 134) scale(${side} 1)`}>
      {mood === "star" ? (
        <path d={STAR} transform="scale(1.25)" fill={GOLD} stroke={GOLD_DARK} strokeWidth="2.5" strokeLinejoin="round" />
      ) : mood === "happy" || mood === "cheer" || mood === "dance" ? (
        <path d="M-13 6C-9-9 9-9 13 6" strokeWidth="6.5" {...line} />
      ) : mood === "cry" ? (
        <path d="M-13 0C-8 9 8 9 13 0" strokeWidth="6.5" {...line} />
      ) : mood === "sleepy" ? (
        <>
          {/* The lid has come down half of the way, and hangs on the outer side */}
          <path d="M-11.5-1Q0-1 11.5 3a11.5 13 0 0 1-23-4z" fill={INK} />
          <path d="M-13-1.5Q0-2 13 3.5M9 2l4 6" strokeWidth="4.5" {...line} />
          <path d="M-9-16q9-2 17 3" strokeWidth="3.5" {...line} />
        </>
      ) : (
        <>
          <ellipse rx="11.5" ry="15" fill={INK} />
          {/* The light is on the same side of both eyes. She looks up at her hands while loading */}
          <circle cx={mood === "loading" ? 0 : -3.5 * side} cy={mood === "loading" ? -7.5 : -6} r="5" fill="#fff" />
          <path d="M8.5-9.5q4-1.5 6.5-5.5M11.5-3q4.5 0 8-3" strokeWidth="3.6" {...line} />
        </>
      )}
      {(mood === "sad" || mood === "cry") && <path d="M12-20q-8-7-17-6" strokeWidth="4.5" {...line} />}
    </g>
  );
}

function Mouth({ mood }: { mood: Mood }) {
  if (mood === "sad")
    return <path d="M108 173q12-11 24 0" stroke={MAROON} strokeWidth="5.5" strokeLinecap="round" fill="none" />;
  if (mood === "cry") return <path d="M102 180c0-13 8-20 18-20s18 7 18 20c-11-5-25-5-36 0z" fill={MAROON} />;
  if (mood === "loading" || mood === "sleepy") return <ellipse cx="120" cy="165" rx="7.5" ry="8.5" fill={MAROON} />;
  return (
    <>
      <path d="M103 157q17 4 34 0c1.5 13-6 22-17 22s-18.5-9-17-22z" fill={MAROON} />
      <path d="M109 173c2.5-5 7-6.5 11-6.5s8.5 1.5 11 6.5c-2.7 3.8-6.5 6-11 6s-8.3-2.2-11-6z" fill="#ff7d93" />
    </>
  );
}
