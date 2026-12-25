import { Art } from "../ui";

export type Accent = "main" | "blue" | "red" | "gold" | "green" | "clay";

/** One of the ways to learn. All of them look alike, but each has its own color and picture */
export default function SectionCard({
  accent,
  picture,
  title,
  text,
  done,
  all,
  note,
  onClick,
}: {
  accent: Accent;
  picture: string;
  title: string;
  text: string;
  /** How much of it is done */
  done?: number;
  all?: number;
  /** Stands there in place of the numbers */
  note?: string;
  onClick: () => void;
}) {
  const count = note ?? (done ? `${done}/${all}` : undefined);
  return (
    <button type="button" onClick={onClick} data-accent={accent} className="tg-section tg-press">
      <span className="block font-heading text-[1.0625rem] font-bold leading-tight">{title}</span>
      <span className="tg-hint mt-0.5 block text-xs font-medium leading-tight">{text}</span>
      {count && <span className="tg-section-count">{count}</span>}
      <Art name={picture} className="tg-section-picture" />
    </button>
  );
}
