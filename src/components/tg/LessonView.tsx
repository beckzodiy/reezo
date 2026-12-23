"use client";

import { useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import Mascot from "./Mascot";
import { Dots, Header } from "./ui";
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
  const [videoLoaded, setVideoLoaded] = useState(false);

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
      <Header title={`${number}-dars`} onBack={onClose} />

      <div className="relative aspect-video overflow-hidden rounded-2xl bg-tg-soft">
        {!videoLoaded && (
          <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm font-semibold">
            <Mascot mood="loading" className="w-24" />
            <span>
              Video yuklanmoqda <Dots />
            </span>
          </div>
        )}
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${lesson.videoId || lesson.postId}?rel=0&playsinline=1`}
          title={lesson.title}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          onLoad={() => setVideoLoaded(true)}
          className={`relative h-full w-full border-0 ${videoLoaded ? "" : "opacity-0"}`}
        />
      </div>

      <h2 className="mt-4 font-heading text-xl font-bold">{lesson.title}</h2>

      <button
        type="button"
        onClick={toggle}
        disabled={saving}
        aria-pressed={lesson.isCompleted}
        className={`mt-4 flex w-full items-center justify-center gap-2 rounded-full py-3.5 font-heading font-bold disabled:opacity-60 ${
          lesson.isCompleted ? "border-2 border-tg-green-border bg-tg-green-tint text-tg-green-text" : "tg-button"
        }`}
      >
        {saving ? <Dots /> : <CheckCircle2 className="h-5 w-5" />}
        {lesson.isCompleted ? "Dars yakunlandi" : "Darsni yakunladim +50 XP"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-center text-sm text-tg-red-text">
          Saqlab bo&apos;lmadi. Qayta urinib ko&apos;ring.
        </p>
      )}

      <section className="tg-card mt-4 rounded-2xl p-5">
        <h3 className="mb-2 font-heading font-bold">Dars mavzusi va uyga vazifa</h3>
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
