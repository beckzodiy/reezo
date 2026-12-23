export function Spinner() {
  return (
    <div role="status" aria-label="Yuklanmoqda" className="flex min-h-[60vh] items-center justify-center">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <p role="alert" className="tg-hint text-sm">
        {message || "Server bilan bog'lanib bo'lmadi. Internetni tekshiring."}
      </p>
      <button type="button" onClick={onRetry} className="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white">
        Qayta urinish
      </button>
    </div>
  );
}

export function ProgressBar({ done, total }: { done: number; total: number }) {
  const percent = total ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div className="mb-2 flex justify-between text-xs font-semibold">
        <span>
          {done} / {total} dars yakunlandi
        </span>
        <span>{percent}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-gray-500/25">
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
