import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { formatBand } from "@/lib/bands";
import { vibrate } from "@/lib/haptics";
import type { Gain } from "@/lib/ielts";
import { SPEAKING_CRITERIA, WRITING_CRITERIA } from "@/lib/mock";
import { useBackButton } from "@/lib/telegramWebApp";
import { Flame, moveRings } from "./art";
import { Bar } from "./Dial";
import { T } from "./texts";

/** A page over the others, for reading. Telegram's own button leads back too */
export function Page({ title, onBack, children, footer }: { title: string; onBack: () => void; children: ReactNode; footer?: ReactNode }) {
  useBackButton(onBack);
  return (
    <div className="ie-page" data-foot={footer ? true : undefined}>
      <header className="ie-head">
        <button type="button" onClick={onBack} aria-label={T.back} className="ie-icon">
          <ChevronLeft size={24} />
        </button>
        <h1 lang="en">{title}</h1>
      </header>
      {children}
      {footer && <div className="ie-foot">{footer}</div>}
    </div>
  );
}

/** Keeps the middle of the rings where a page wants it, also when the window gets another size */
export function useRings(find: () => [x: number, y: number, tint?: string] | null, changes: unknown[] = []) {
  useEffect(() => {
    const move = () => {
      const place = find();
      if (place) moveRings(...place);
    };
    move();
    addEventListener("resize", move);
    return () => removeEventListener("resize", move);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, changes);
}
export const getWidth = () => document.querySelector(".el-app")?.clientWidth ?? innerWidth;

/** The picture of somebody, or else the first letter */
export function Photo({ name, url, className = "" }: { name: string; url: string | null; className?: string }) {
  const [hasFailed, setFailed] = useState(false);
  return (
    <span className={`el-photo ${className}`}>
      {url && !hasFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        (Array.from(name.trim())[0] ?? "?").toUpperCase()
      )}
    </span>
  );
}

export const Band = ({ band }: { band: number | null }) => <b className="ie-band">{band === null ? "–" : formatBand(band)}</b>;

/** What an exercise has brought. It comes a moment after the marks, because the server counts it */
export function GainCard({ gain }: { gain: Gain }) {
  useEffect(() => vibrate(gain.isLonger ? "medium" : "light"), [gain]);
  return (
    <dl className="el-gain">
      <Flame size={40} />
      <div>
        <dd className="el-num">+{gain.xp} XP</dd>
        <dt>{gain.xp === 0 ? T.gain.again : gain.place === null ? T.gain.week : gain.isHigher ? T.gain.higher(gain.place) : T.gain.place(gain.place)}</dt>
      </div>
      <div>
        <dd className="el-num">{T.days(gain.streak)}</dd>
        <dt>{gain.isLonger ? T.gain.longer : T.gain.streak}</dt>
      </div>
    </dl>
  );
}

/** The marks for the criteria of Writing or Speaking */
export const Marks = ({ skill, marks }: { skill: "writing" | "speaking"; marks: number[] }) => (
  <dl className="ie-rows">
    {(skill === "writing" ? WRITING_CRITERIA : SPEAKING_CRITERIA).map((name, i) => (
      <div key={name}>
        <dt lang="en">{T.work.criteria[name]}</dt>
        <Bar band={marks[i]} />
        <dd>
          <b className="ie-band">{marks[i]}</b>
        </dd>
      </div>
    ))}
  </dl>
);

/** While the AI works: the needle has nothing to show yet, so it looks for it */
export const Waiting = ({ title, text }: { title: string; text?: string }) => (
  <div className="ie-wait" role="status">
    <svg viewBox="0 0 120 70" aria-hidden>
      <path d="M12 62a48 48 0 0 1 96 0" />
      <line x1="60" y1="62" x2="60" y2="24" />
    </svg>
    <h2>{title}</h2>
    {text && <p>{text}</p>}
  </div>
);
