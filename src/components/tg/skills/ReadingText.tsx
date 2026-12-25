"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { translate } from "@/lib/skills/dictionary";
import { toLetter } from "@/lib/skills/ielts";

/** A word with the marks before and after it, which stay on the same line */
const WORD = /^([^A-Za-z]*)([A-Za-z]+(?:['-][A-Za-z]+)*)(.*)$/;

/** How far the bubble may stand out beside the text, in pixels */
const BESIDE = 8;

interface Hint {
  /** Which word of the text it is */
  id: string;
  meaning: string;
  /** Middle and upper edge of the word, in pixels from the corner of the text */
  x: number;
  y: number;
}

/** An English text. A tap on a word shows what it means. */
export default function ReadingText({
  text,
  active,
  words,
  hasLetters,
}: {
  /** One string for each paragraph */
  text: string[];
  /** The paragraph that is being read aloud */
  active?: number;
  /** What words mean here, where it is not in the dictionary or something else than there */
  words?: Record<string, string>;
  /** A, B, C before the paragraphs */
  hasLetters?: boolean;
}) {
  const area = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const [hint, setHint] = useState<Hint | null>(null);

  // Over the word, but never over the edge of the screen
  useLayoutEffect(() => {
    if (!hint || !area.current || !bubble.current) return;
    const half = bubble.current.offsetWidth / 2 - BESIDE;
    const middle = Math.min(Math.max(hint.x, half), area.current.offsetWidth - half);
    bubble.current.style.left = `${middle}px`;
    bubble.current.style.setProperty("--tip", `${hint.x - middle}px`);
  }, [hint]);

  const show = (button: HTMLElement, id: string, meaning: string) => {
    const [word, box] = [button.getBoundingClientRect(), area.current!.getBoundingClientRect()];
    setHint(hint?.id === id ? null : { id, meaning, x: word.left + word.width / 2 - box.left, y: word.top - box.top });
  };

  return (
    <div ref={area} lang="en" className="relative text-left text-lg leading-relaxed">
      {text.map((paragraph, i) => (
        <p key={i} className={`-mx-2 mb-2 rounded-2xl px-2 py-1 transition-colors ${active === i ? "bg-tg-blue-tint" : ""}`}>
          {hasLetters && <b className="mr-2 text-tg-blue-text">{toLetter(i)}</b>}
          {paragraph.split(" ").map((token, j) => {
            const [, before, word, after] = WORD.exec(token) ?? [];
            const meaning = word && (words?.[word.toLowerCase()] ?? translate(word));
            if (!meaning) return `${token} `;
            const id = `${i} ${j}`;
            return (
              <span key={j}>
                <span className="whitespace-nowrap">
                  {before}
                  <button
                    type="button"
                    data-vibrate="select"
                    data-picked={hint?.id === id || undefined}
                    onClick={(event) => show(event.currentTarget, id, meaning)}
                    className="tg-word"
                  >
                    {word}
                  </button>
                  {after}
                </span>{" "}
              </span>
            );
          })}
        </p>
      ))}
      <span role="status" lang="uz">
        {hint && (
          <span key={hint.id} ref={bubble} className="tg-meaning" style={{ top: hint.y }}>
            {hint.meaning}
          </span>
        )}
      </span>
    </div>
  );
}
