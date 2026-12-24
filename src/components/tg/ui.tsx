import { useState, type ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import Mascot from "./Mascot";

export function Loader() {
  return (
    <div role="status" className="flex min-h-[70vh] flex-col items-center justify-center gap-6">
      <Mascot mood="loading" className="w-36" />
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

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 text-center">
      <Mascot mood="sad" className="w-36" />
      <p role="alert" className="tg-hint text-sm">
        {message || "Server bilan bog'lanib bo'lmadi. Internetni tekshiring."}
      </p>
      <button type="button" onClick={onRetry} className="tg-button rounded-full px-8 py-3 text-sm font-bold">
        Qayta urinish
      </button>
    </div>
  );
}

/** Decorative picture from public/tg, which pops up once it has loaded */
export function Art({ name, className }: { name: string; className: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/tg/${name}.svg`}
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

export function Bar({ value, max }: { value: number; max: number }) {
  const percent = Math.min(100, (value / max) * 100);
  return (
    <div className="h-3.5 overflow-hidden rounded-full bg-tg-line">
      <div
        className="tg-fill h-full rounded-full transition-transform duration-700"
        style={{ transform: `translateX(${percent - 100}%)` }}
      />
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
          stroke="var(--tg-green)"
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
      className={`relative block aspect-square overflow-hidden rounded-2xl border-2 ${
        unlocked ? "border-tg-gold-border bg-tg-gold-tint" : "border-tg-line bg-tg-soft"
      }`}
    >
      <span className={`block h-full w-full ${unlocked ? "" : "opacity-45 grayscale"}`}>
        <Art name={id} className="h-full w-full object-contain p-[12%]" />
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
