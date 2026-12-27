"use client";

import { useEffect, useRef, useState } from "react";
import { getStory, STORY_LINK_NAME, writeStory, type StoryTask } from "@/lib/story";
import { playEffect } from "@/lib/sound";
import { openTelegramLink, supports } from "@/lib/telegramWebApp";
import Sheet from "../Sheet";
import { Dots } from "../ui";
import { toMessage } from "../useApi";
import { H } from "./texts";

const T = H.story;
/** How often the app asks whether the bot has seen the story */
const ASK_MS = 4000;
/** After that it says what else can be done */
const PATIENCE_MS = 24_000;

/** The task to post today's video of Bo'ta as a story. Telegram does not tell the app about it, so it waits for the bot */
export default function StorySheet({
  task,
  xp,
  onStart,
  onRefresh,
  onClose,
}: {
  task: StoryTask;
  xp: number;
  /** Returns the student's own invitation. Throws with a message for the student */
  onStart: () => Promise<{ link: string }>;
  onRefresh: () => Promise<unknown>;
  onClose: () => void;
}) {
  const [state, setState] = useState<"new" | "starting" | "waiting" | "long">("new");
  const [error, setError] = useState("");
  // The same one until this is closed, also after midnight
  const [story] = useState(() => getStory());
  const isDone = task === "done";
  const isWaiting = !isDone && (state === "waiting" || state === "long");

  const refresh = useRef(onRefresh);
  useEffect(() => {
    refresh.current = onRefresh;
  });
  useEffect(() => {
    if (!isWaiting) return;
    // A phone stops this while the window for the story is open, so the time only runs here
    const ask = setInterval(() => void refresh.current().catch(() => {}), ASK_MS);
    const lose = setTimeout(() => setState("long"), PATIENCE_MS);
    return () => {
      clearInterval(ask);
      clearTimeout(lose);
    };
  }, [isWaiting]);
  useEffect(() => {
    if (isDone) playEffect("xp");
  }, [isDone]);

  const post = async () => {
    const app = supports("7.8");
    if (!app || !/^(ios|android)/.test(app.platform)) return setError(T.onPhone);
    setError("");
    setState("starting");
    try {
      const { link } = await onStart();
      app.shareToStory(story.video, {
        text: writeStory(link),
        // Telegram lets only its Premium users post a link that opens with a tap
        ...(app.initDataUnsafe.user?.is_premium && { widget_link: { url: link, name: STORY_LINK_NAME } }),
      });
      setState("waiting");
    } catch (problem) {
      setError(toMessage(problem));
      setState("new");
    }
  };

  return (
    <Sheet label={T.title} onClose={onClose}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={story.picture} alt="" className="mx-auto aspect-[9/16] h-[min(15rem,34vh)] rounded-2xl object-cover" />
      <h2 className="mt-4 font-heading text-2xl font-bold">{isDone ? T.thanks(xp) : T.title}</h2>
      {error ? (
        <p role="alert" className="mx-auto mt-1 max-w-xs text-sm font-semibold text-tg-red-text">
          {error}
        </p>
      ) : (
        <p className="tg-hint mx-auto mt-1 max-w-xs text-sm" aria-live="polite">
          {isDone ? T.seen : state === "long" ? T.help : isWaiting ? T.waits : T.about(xp)}
        </p>
      )}
      {isDone ? (
        <button type="button" onClick={onClose} className="tg-button mt-5 w-full rounded-full py-3.5 font-heading font-bold">
          {T.good}
        </button>
      ) : (
        <>
          {state === "long" ? (
            <button type="button" onClick={() => openTelegramLink(T.bot)} className="tg-button mt-5 w-full rounded-full py-3.5 font-heading font-bold">
              {T.toBot}
            </button>
          ) : (
            <button
              type="button"
              onClick={post}
              disabled={state !== "new"}
              className="tg-button mt-5 flex w-full items-center justify-center rounded-full py-3.5 font-heading font-bold"
            >
              {state === "new" ? T.post : <Dots />}
            </button>
          )}
          <button
            type="button"
            onClick={isWaiting ? post : onClose}
            disabled={state === "starting"}
            className="mt-2 w-full rounded-full py-3 font-heading font-bold"
          >
            {isWaiting ? T.again : T.later}
          </button>
        </>
      )}
    </Sheet>
  );
}
