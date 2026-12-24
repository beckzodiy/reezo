import { memo, useState, type ReactNode, type Ref } from "react";
import Avatar from "@/components/Avatar";
import type { Look, Pattern } from "@/lib/profile";
import { Badge, SYMBOLS } from "./parts";
import { P } from "./texts";

/** Rings of small symbols around the picture: distance from its middle, how many, their size, and how clear they are */
const RINGS = [
  [78, 9, 20, 1],
  [112, 11, 22, 0.86],
  [150, 13, 20, 0.66],
  [190, 15, 18, 0.46],
];
const MARKS = RINGS.flatMap(([distance, count, size, opacity], ring) =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + ring * 0.42 - Math.PI / 2;
    return { x: Math.round(Math.cos(angle) * distance), y: Math.round(Math.sin(angle) * distance * 0.94), size, opacity };
  })
).filter(({ x, y, size }) => Math.abs(x) > 92 || y - size / 2 < 40 || y - size / 2 > 112); // none behind the name

/** The colored background, with the pattern that Premium students can choose */
const Cover = memo(function Cover({ color, pattern }: { color: string; pattern: Pattern | null }) {
  return (
    <div aria-hidden data-color={color} className="pf-cover">
      {pattern &&
        MARKS.map(({ x, y, size, opacity }, i) => (
          <svg
            key={i}
            width={size}
            height={size}
            fill="currentColor"
            opacity={opacity}
            style={{ left: `calc(50% + ${x - size / 2}px)`, top: `calc(var(--middle) + ${y - size / 2}px)` }}
          >
            <use href={`${SYMBOLS}#${pattern}`} />
          </svg>
        ))}
    </div>
  );
});

/** Whether something is different from what it was at first */
const useIsNew = (value: unknown) => {
  const [first] = useState(value);
  return value !== first;
};

/** The picture, name, badge and emoji of a student. The same everywhere it appears. */
export default function ProfileHeader({
  name,
  photoUrl,
  look,
  children,
  isLow,
  nameRef,
  onBadge,
}: {
  name: string;
  photoUrl: string | null;
  /** Null without Premium */
  look: Look | null;
  /** The line under the name */
  children?: ReactNode;
  /** Leaves room for a title above the picture */
  isLow?: boolean;
  nameRef?: Ref<HTMLDivElement>;
  onBadge?: () => void;
}) {
  const isNewBadge = useIsNew(look?.badge);
  const isNewEmoji = useIsNew(look?.emoji);
  const color = look && (look.color ?? (look.pattern && "slate"));
  const badge = look && <Badge key={look.badge} id={look.badge} size={27} className={isNewBadge ? "pf-new" : ""} />;
  return (
    <header className={`pf-head ${isLow ? "pf-head-low" : ""} ${color ? "pf-head-dyed" : ""}`}>
      {color && <Cover color={color} pattern={look.pattern} />}
      <Avatar name={name} photoUrl={photoUrl} className="h-[6.25rem] w-[6.25rem] text-[2.5rem]" />
      <div ref={nameRef} className="pf-name">
        <h1>{name}</h1>
        {onBadge && look ? (
          <button type="button" onClick={onBadge} aria-label={P.actions.badge} className="pf-badge">
            {badge}
          </button>
        ) : (
          badge
        )}
        {look?.emoji && (
          <span key={look.emoji} className={`flex-shrink-0 text-2xl leading-[1.6875rem] ${isNewEmoji ? "pf-new" : ""}`}>
            {look.emoji}
          </span>
        )}
      </div>
      <p className="relative mt-px min-h-[1.375rem] text-[var(--pf-soft)]">{children}</p>
    </header>
  );
}
