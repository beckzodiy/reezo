import { ChevronLeft } from "lucide-react";

export function Spinner() {
  return (
    <div role="status" aria-label="Yuklanmoqda" className="flex min-h-[80vh] flex-col items-center justify-center gap-5">
      <Art name="mascot" className="w-24 animate-pulse" />
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#8b62ff] border-t-transparent" />
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-5 text-center">
      <Art name="mascot" className="w-24" />
      <p role="alert" className="tg-hint text-sm">
        {message || "Server bilan bog'lanib bo'lmadi. Internetni tekshiring."}
      </p>
      <button type="button" onClick={onRetry} className="tg-button rounded-full px-8 py-3 text-sm font-bold">
        Qayta urinish
      </button>
    </div>
  );
}

/** Decorative picture from public/tg */
export function Art({ name, className }: { name: string; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/tg/${name}.webp`} alt="" className={className} />;
}

export function Header({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <header className="relative mb-4 flex min-h-[40px] items-center justify-center">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Orqaga"
          className="tg-card absolute left-0 flex h-10 w-10 items-center justify-center rounded-full"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}
      <h1 className="font-heading text-lg font-bold">{title}</h1>
    </header>
  );
}

export function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-white/15">
      <div
        className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-all duration-700"
        style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
      />
    </div>
  );
}

export function Ring({ percent }: { percent: number }) {
  const length = 2 * Math.PI * 42;
  return (
    <div className="relative h-24 w-24 flex-shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r="42" fill="none" stroke="#3f5fe0" strokeOpacity="0.55" strokeWidth="10" />
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="#4ade80"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${(length * percent) / 100} ${length}`}
          strokeOpacity={percent ? 1 : 0}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-heading text-lg font-bold">
        {percent}%
      </span>
    </div>
  );
}

export function RewardPicture({ id, unlocked }: { id: string; unlocked: boolean }) {
  return (
    <span className="relative block aspect-square overflow-hidden rounded-2xl border border-[#96a5ff]/30 bg-[radial-gradient(circle_at_50%_40%,#7a52f0,#1c1f6b_75%)]">
      <Art name={id} className={`h-full w-full object-contain p-[14%] ${unlocked ? "" : "opacity-40 grayscale"}`} />
      {!unlocked && <span className="absolute inset-0 flex items-center justify-center text-2xl">🔒</span>}
    </span>
  );
}
