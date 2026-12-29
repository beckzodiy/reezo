"use client";

import { useState } from "react";
import { CheckCircle2, Play, Search } from "lucide-react";
import { openTelegramLink } from "@/lib/telegramWebApp";
import { H } from "./home/texts";
import { useLoaded } from "./profile/context";
import { Art, Dots, Header } from "./ui";
import type { TgLesson } from "./types";
import type { Send } from "./useApi";

/** For students with Premium: the way into the private channel, and the videos that open here */
export default function LessonsView({
  load,
  lessons,
  onOpen,
  onBack,
}: {
  load: Send;
  lessons: TgLesson[];
  onOpen: (id: string) => void;
  onBack: () => void;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const visible = lessons
    .map((lesson, i) => ({ lesson, number: i + 1 }))
    .filter(({ lesson }) => `${lesson.title} ${lesson.description}`.toLowerCase().includes(q));

  return (
    <>
      <Header title={H.videoTitle} onBack={onBack} />
      <Channel load={load} />

      {lessons.length > 0 && (
        <div className="relative mb-4">
          <Search className="tg-hint absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Darsni qidirish"
            placeholder="Darsni qidirish..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="tg-card w-full rounded-xl py-3 pl-10 pr-4 text-base focus:outline-none placeholder:text-tg-hint"
          />
        </div>
      )}

      {lessons.length > 0 && visible.length === 0 && <p className="tg-hint py-12 text-center text-sm">Darslar topilmadi</p>}

      <ul className="space-y-3">
        {visible.map(({ lesson, number }) => (
          <li key={lesson.id}>
            <button
              type="button"
              onClick={() => onOpen(lesson.id)}
              className="tg-card flex w-full items-center gap-3 rounded-2xl p-3 text-left active:opacity-70"
            >
              <Thumbnail src={lesson.thumbSrc} />
              <span className="min-w-0 flex-1">
                <span className="tg-hint text-xs">{number}-dars</span>
                <span className="line-clamp-2 text-sm font-semibold">{lesson.title}</span>
              </span>
              {lesson.isCompleted && (
                <CheckCircle2 aria-label="Yakunlangan" className="h-6 w-6 flex-shrink-0 text-tg-green-text" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

const V = H.videos;

function Channel({ load }: { load: Send }) {
  const { data, failed, retry } = useLoaded(() => load<{ link: string | null }>("/api/videos"));
  const link = data?.link;
  return (
    <section className="tg-card mb-5 rounded-3xl p-5 text-center">
      <Art name="video" className="mx-auto h-24 w-24" />
      <p className="mt-3 font-heading text-lg font-bold leading-snug">{V.about}</p>
      {failed ? (
        <>
          <p role="alert" className="tg-hint mt-4 text-sm">
            {V.failed}
          </p>
          <button type="button" onClick={retry} className="tg-button-plain mt-3 w-full rounded-full px-6 py-3 font-heading font-bold">
            {V.retry}
          </button>
        </>
      ) : data && !link ? (
        <p className="tg-hint mt-3 text-sm">{V.soon}</p>
      ) : (
        <>
          <button
            type="button"
            disabled={!link}
            onClick={() => openTelegramLink(link!)}
            className="tg-button mt-5 w-full rounded-full px-6 py-3.5 font-heading text-lg font-bold"
          >
            {link ? V.open : <Dots />}
          </button>
          <p className="tg-hint mt-3 text-xs">{V.note}</p>
        </>
      )}
    </section>
  );
}

/** Video picture. Shimmers while it loads, and stays a play button if there is no picture. */
export function Thumbnail({ src }: { src?: string | null }) {
  const [status, setStatus] = useState<"loading" | "loaded" | "failed">(src ? "loading" : "failed");
  return (
    <span
      className={`gradient-primary relative flex h-16 w-28 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl text-white ${
        status === "loading" ? "tg-shimmer" : ""
      }`}
    >
      <Play className="h-6 w-6" />
      {src && status !== "failed" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("failed")}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            status === "loaded" ? "" : "opacity-0"
          }`}
        />
      )}
    </span>
  );
}
