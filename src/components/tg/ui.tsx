import { useState, type ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { SUPPORT } from "@/lib/support";
import Bota from "./bota/Bota";
import { getSmallPicture } from "./smallPicture";

export function Loader() {
  return (
    <div role="status" className="flex min-h-[70vh] flex-col items-center justify-center gap-6">
      <Bota move="walk" className="w-32" />
      <p className="font-heading font-bold">
        Yuklanmoqda <Dots />
      </p>
    </div>
  );
}

/** Three jumping dots, for anything that waits for the server */
export function Dots() {
  return (
    <span aria-hidden className="tg-dots">
      <i />
      <i />
      <i />
    </span>
  );
}

/** With `onHelp` there is also a way to the support, for those who don't get any further */
export function ErrorState({ message, onRetry, onHelp }: { message: string; onRetry: () => void; onHelp?: () => void }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 text-center">
      <Bota move="sad" className="w-32" />
      <p role="alert" className="tg-hint text-sm">
        {message || "Server bilan bog'lanib bo'lmadi. Internetni tekshiring."}
      </p>
      <button type="button" onClick={onRetry} className="tg-button rounded-full px-8 py-3 text-sm font-bold">
        Qayta urinish
      </button>
      {onHelp && (
        <button type="button" onClick={onHelp} className="-mt-2 px-4 py-2 text-sm font-semibold text-tg-main-text">
          Yordam: {SUPPORT}
        </button>
      )}
    </div>
  );
}

/** Decorative picture from public/tg, which pops up once it has loaded */
export function Art({ name, className }: { name: string; className: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={getSmallPicture(name)}
      alt=""
      onLoad={() => setLoaded(true)}
      className={`${loaded ? "tg-pop" : "opacity-0"} ${className}`}
    />
  );
}

export function Header({ title, onBack, children }: { title: string; onBack?: () => void; children?: ReactNode }) {
  return (
    <header className="relative mb-4 flex min-h-[44px] items-center justify-center">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Orqaga"
          className="tg-card absolute left-0 flex h-11 w-11 items-center justify-center rounded-full"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}
      <h1 className="font-heading text-lg font-bold">{title}</h1>
      {children && <div className="absolute right-0">{children}</div>}
    </header>
  );
}

/** Uzbek text with English in “quotation marks”, which stands out */
export const Marked = ({ text }: { text: string }) => (
  <>
    {text.split(/“([^”]+)”/).map((part, i) =>
      i % 2 ? (
        <b key={i} lang="en" className="text-tg-blue-text">
          {part}
        </b>
      ) : (
        part
      )
    )}
  </>
);

export function Bar({ value, max, isThin }: { value: number; max: number; isThin?: boolean }) {
  const percent = Math.min(100, (value / max) * 100);
  return (
    <div className={`overflow-hidden rounded-full bg-tg-line ${isThin ? "h-1.5" : "h-3"}`}>
      <div
        className="tg-fill h-full rounded-full transition-transform duration-700"
        style={{ transform: `translateX(${percent - 100}%)` }}
      />
    </div>
  );
}

/** Shows one of a few things. The tile slides to what is chosen */
export function Segmented<Id extends string | number>({
  options,
  value,
  onChange,
  className = "",
}: {
  options: { id: Id; label: string; /** Stands small under it */ note?: string }[];
  value: Id;
  onChange: (id: Id) => void;
  className?: string;
}) {
  const share = `(100% - 0.5rem) / ${options.length}`;
  return (
    <div className={`tg-segmented ${className}`} style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 rounded-full bg-tg-main transition-transform duration-300 ease-out"
        style={{ width: `calc(${share})`, transform: `translateX(${options.findIndex(({ id }) => id === value) * 100}%)` }}
      />
      {options.map(({ id, label, note }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === value}
          onClick={() => onChange(id)}
          className={`relative min-w-0 rounded-full px-1 text-sm font-bold leading-[1.15] transition-colors ${id === value ? "text-tg-main-ink" : "tg-hint"}`}
        >
          {label}
          {note && <span className="block truncate text-[11px] font-semibold leading-[1.15] max-[359px]:sr-only">{note}</span>}
        </button>
      ))}
    </div>
  );
}

/** A round gauge with something in its middle */
export function Ring({ percent, children }: { percent: number; children: ReactNode }) {
  const length = 2 * Math.PI * 42;
  return (
    <span className="relative block h-20 w-20 flex-shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r="42" fill="none" stroke="var(--tg-line)" strokeWidth="13" />
        <circle
          className="tg-ring"
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="var(--tg-main)"
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={`${(length * Math.min(100, percent)) / 100} ${length}`}
          strokeOpacity={percent ? 1 : 0}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">{children}</span>
    </span>
  );
}

export function RewardPicture({ id, unlocked }: { id: string; unlocked: boolean }) {
  return (
    <span
      className={`relative block aspect-square overflow-hidden rounded-2xl border ${
        unlocked ? "border-tg-gold-border bg-tg-gold-tint" : "border-tg-line bg-tg-soft"
      }`}
    >
      <span className={`block h-full w-full ${unlocked ? "" : "opacity-45 grayscale"}`}>
        <Art name={id} className="h-full w-full object-contain p-[9%]" />
      </span>
      {!unlocked && (
        <>
          <Art name="lock" className="absolute bottom-[5%] right-[5%] w-[28%]" />
          <span className="sr-only">Qulflangan</span>
        </>
      )}
    </span>
  );
}
