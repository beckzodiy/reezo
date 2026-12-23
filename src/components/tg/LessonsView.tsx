"use client";

import { useState } from "react";
import { CheckCircle2, Play, Search } from "lucide-react";
import { ProgressBar } from "./ui";
import type { TgLesson, TgUser } from "./types";

export default function LessonsView({
  user,
  lessons,
  onOpen,
}: {
  user: TgUser;
  lessons: TgLesson[];
  onOpen: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const next = lessons.find((l) => !l.isCompleted);
  const visible = lessons
    .map((lesson, i) => ({ lesson, number: i + 1 }))
    .filter(({ lesson }) => `${lesson.title} ${lesson.description}`.toLowerCase().includes(q));

  return (
    <>
      <section className="gradient-primary mb-5 rounded-2xl p-5 text-white">
        <h1 className="mb-4 font-heading text-xl font-extrabold">Xush kelibsiz, {user.name}!</h1>
        <ProgressBar done={lessons.filter((l) => l.isCompleted).length} total={lessons.length} />
        {next && (
          <button
            type="button"
            onClick={() => onOpen(next.id)}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-bold text-primary"
          >
            <Play className="h-4 w-4 fill-current" /> Darsni davom ettirish
          </button>
        )}
      </section>

      <div className="relative mb-4">
        <Search className="tg-hint absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2" />
        <input
          type="search"
          aria-label="Darsni qidirish"
          placeholder="Darsni qidirish..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="tg-card w-full rounded-xl py-3 pl-10 pr-4 text-base focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {visible.length === 0 && <p className="tg-hint py-12 text-center text-sm">Darslar topilmadi</p>}

      <ul className="space-y-3">
        {visible.map(({ lesson, number }) => (
          <li key={lesson.id}>
            <button
              type="button"
              onClick={() => onOpen(lesson.id)}
              className="tg-card flex w-full items-center gap-3 rounded-2xl p-3 text-left active:opacity-70"
            >
              {lesson.thumbSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={lesson.thumbSrc} alt="" loading="lazy" className="h-16 w-28 flex-shrink-0 rounded-xl object-cover" />
              ) : (
                <span className="gradient-primary flex h-16 w-28 flex-shrink-0 items-center justify-center rounded-xl text-white">
                  <Play className="h-6 w-6" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="tg-hint text-xs">{number}-dars</span>
                <span className="line-clamp-2 text-sm font-semibold">{lesson.title}</span>
              </span>
              {lesson.isCompleted && (
                <CheckCircle2 aria-label="Yakunlangan" className="h-5 w-5 flex-shrink-0 text-emerald-500" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
