"use client";

import { useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import type { TgLesson } from "./types";

export default function LessonView({
  lesson,
  number,
  prev,
  next,
  onOpen,
  onClose,
  onComplete,
}: {
  lesson: TgLesson;
  number: number;
  prev?: TgLesson;
  next?: TgLesson;
  onOpen: (id: string) => void;
  onClose: () => void;
  onComplete: (id: string, completed: boolean) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  const toggle = async () => {
    setSaving(true);
    setError(false);
    try {
      await onComplete(lesson.id, !lesson.isCompleted);
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  const navButton =
    "tg-card flex items-center justify-center gap-1 rounded-xl py-3 text-sm font-semibold disabled:opacity-40";

  return (
    <article>
      <button type="button" onClick={onClose} className="tg-link mb-3 flex items-center gap-1 py-1 text-sm font-semibold">
        <ChevronLeft className="h-4 w-4" /> Barcha darslar
      </button>

      <div className="-mx-4 aspect-video bg-black sm:mx-0 sm:overflow-hidden sm:rounded-2xl">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${lesson.videoId || lesson.postId}?rel=0&playsinline=1`}
          title={lesson.title}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>

      <p className="tg-hint mt-4 text-xs">{number}-dars</p>
      <h1 className="mt-1 font-heading text-xl font-extrabold">{lesson.title}</h1>

      <button
        type="button"
        onClick={toggle}
        disabled={saving}
        aria-pressed={lesson.isCompleted}
        className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white disabled:opacity-60 ${
          lesson.isCompleted ? "bg-emerald-600" : "bg-primary"
        }`}
      >
        <CheckCircle2 className="h-5 w-5" />
        {lesson.isCompleted ? "Dars yakunlandi" : "Darsni yakunladim"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-center text-sm text-red-500">
          Saqlab bo&apos;lmadi. Qayta urinib ko&apos;ring.
        </p>
      )}

      <section className="tg-card mt-4 rounded-2xl p-5">
        <h2 className="mb-2 font-heading font-bold">Dars mavzusi va uyga vazifa</h2>
        <p className="whitespace-pre-line break-words text-sm leading-relaxed">{lesson.description}</p>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" disabled={!prev} onClick={() => prev && onOpen(prev.id)} className={navButton}>
          <ChevronLeft className="h-4 w-4" /> Oldingi
        </button>
        <button type="button" disabled={!next} onClick={() => next && onOpen(next.id)} className={navButton}>
          Keyingi <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
