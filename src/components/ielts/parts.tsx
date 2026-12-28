import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { formatBand } from "@/lib/bands";
import { SPEAKING_CRITERIA, WRITING_CRITERIA } from "@/lib/mock";
import { useBackButton } from "@/lib/telegramWebApp";
import { Scale } from "./Dial";
import { T } from "./texts";

/** A page over the first one. Telegram's own button leads back too */
export function Page({ title, side, onBack, children, footer }: { title: string; side?: ReactNode; onBack: () => void; children: ReactNode; footer?: ReactNode }) {
  useBackButton(onBack);
  return (
    <div className="ie-page" data-foot={footer ? true : undefined}>
      <header className="ie-head">
        <button type="button" onClick={onBack} aria-label={T.back} className="ie-icon">
          <ChevronLeft size={24} />
        </button>
        <h1 lang="en">{title}</h1>
        {side}
      </header>
      {children}
      {footer && <div className="ie-foot">{footer}</div>}
    </div>
  );
}

export const Band = ({ band }: { band: number | null }) => <b className="ie-band">{band === null ? "–" : formatBand(band)}</b>;

/** The marks for the criteria of Writing or Speaking */
export const Marks = ({ skill, marks }: { skill: "writing" | "speaking"; marks: number[] }) => (
  <dl className="ie-rows">
    {(skill === "writing" ? WRITING_CRITERIA : SPEAKING_CRITERIA).map((name, i) => (
      <div key={name}>
        <dt lang="en">{T.work.criteria[name]}</dt>
        <Scale band={marks[i]} />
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
