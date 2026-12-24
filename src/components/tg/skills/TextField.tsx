"use client";

import { useRef } from "react";
import { countWords } from "@/lib/skills/check";
import { K } from "./texts";

/** A field for a text in English. The phone does not correct anything, because that is what is practiced here. */
export default function TextField({
  value,
  label,
  isLong,
  least,
  words,
  onChange,
}: {
  value: string;
  label: string;
  /** For several sentences */
  isLong?: boolean;
  /** Shows how many of these words are written */
  least?: number;
  /** Useful words. A tap puts them into the text */
  words?: [en: string, uz: string][];
  onChange: (value: string) => void;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  const written = countWords(value);

  const insert = (en: string) => {
    const at = field.current?.selectionStart ?? value.length;
    const [before, after] = [value.slice(0, at), value.slice(at)];
    // "Do you like …?" is only the beginning of a sentence
    const start = (/\S$/.test(before) ? `${before} ` : before) + en.split("…")[0].trim();
    onChange(start + (/^\s/.test(after) ? after : ` ${after}`));
    requestAnimationFrame(() => field.current?.setSelectionRange(start.length + 1, start.length + 1));
  };

  return (
    <>
      <textarea
        ref={field}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        lang="en"
        rows={isLong ? 6 : 2}
        maxLength={2000}
        aria-label={label}
        placeholder={K.writing.placeholder}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        className="tg-option block w-full resize-none px-4 py-3 text-lg !font-medium leading-relaxed focus:border-tg-blue focus:outline-none placeholder:text-tg-hint"
      />
      {least !== undefined && (
        <p className={`mt-1.5 text-right text-sm font-bold ${written >= least ? "text-tg-green-text" : "tg-hint"}`}>
          {K.writing.counter(written, least)}
        </p>
      )}
      {words && (
        <>
          <h2 className="tg-hint mb-2 mt-2 text-sm font-semibold">{K.writing.words}</h2>
          <ul className="flex flex-wrap gap-2">
            {words.map(([en, uz]) => (
              <li key={en}>
                <button
                  type="button"
                  // So that the keyboard stays open
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => insert(en)}
                  className="tg-tile !min-h-0 !py-1.5 text-left !text-sm leading-tight"
                >
                  <b lang="en">{en}</b>
                  <span className="tg-hint block text-xs font-medium">{uz}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
