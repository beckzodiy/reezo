"use client";

import { useRef, useState } from "react";
import { X } from "lucide-react";
import type { RatingEntry } from "@/lib/rating";
import { NOTE_LENGTH } from "@/lib/ratingNotes";
import { useBackButton } from "@/lib/telegramWebApp";
import Sheet from "../Sheet";
import { Dots } from "../ui";
import { toMessage } from "../useApi";
import { getLook } from "./Bubble";
import Portrait from "./Portrait";
import { N, PHRASES } from "./texts";

/** The field for the own note, with a few phrases in English for whoever does not know what to say */
export default function WriteSheet({
  entry: { place, name, photoUrl, note },
  onPost,
  onClose,
}: {
  entry: RatingEntry;
  /** Throws with a message for the student */
  onPost: (text: string) => Promise<void>;
  onClose: () => void;
}) {
  const [text, setText] = useState(note?.text ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const mention = text.match(/@\w*/)?.[0];
  useBackButton(onClose);

  const change = (value: string) => {
    setText(value.replace(/\n/g, " ").slice(0, NOTE_LENGTH));
    setError("");
  };
  const addMention = () => {
    if (!mention) change(`${text.trimEnd().slice(0, NOTE_LENGTH - 2)} @`.trimStart());
    field.current?.focus();
  };
  const post = async () => {
    setBusy(true);
    setError("");
    try {
      await onPost(text);
    } catch (reason) {
      setError(toMessage(reason));
      setBusy(false);
    }
  };

  return (
    <Sheet label={N.title} onClose={onClose}>
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-bold">{N.title}</h2>
        <button type="button" onClick={onClose} aria-label={N.close} className="tg-hint -m-2 flex h-11 w-11 items-center justify-center">
          <X aria-hidden className="h-6 w-6" />
        </button>
      </div>
      <div className={`flex items-end gap-4 ${place === 1 ? "mt-6" : "mt-3"}`}>
        <div className="flex-shrink-0 pb-1.5">
          <Portrait place={place} name={name} photoUrl={photoUrl} />
        </div>
        <label className={`relative min-w-0 flex-1 rounded-[1.4rem] px-4 pb-2 pt-3 text-left focus-within:outline focus-within:outline-2 focus-within:outline-tg-blue ${getLook(place)}`}>
          {["-left-1.5 bottom-7 h-4 w-4 [clip-path:inset(-2px_55%_-2px_-2px)]", "-left-3 bottom-4 h-[7px] w-[7px]"].map((where) => (
            <i key={where} aria-hidden className={`absolute rounded-full ${getLook(place)} ${where}`} />
          ))}
          <textarea
            ref={field}
            value={text}
            onChange={(event) => change(event.target.value)}
            rows={3}
            maxLength={NOTE_LENGTH}
            aria-label={N.title}
            placeholder={PHRASES[0]}
            enterKeyHint="done"
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              field.current?.blur();
            }}
            className="block w-full resize-none bg-transparent text-base font-semibold leading-snug focus:outline-none placeholder:text-current placeholder:opacity-50"
          />
          <span className="block text-right text-xs font-semibold opacity-80">
            {text.length}/{NOTE_LENGTH}
          </span>
        </label>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-left text-sm font-bold text-tg-red-text">
          {error}
        </p>
      )}

      <button type="button" onClick={addMention} className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-tg-blue-tint px-3.5 py-2.5 text-left text-sm leading-tight">
        <b aria-hidden className="text-xl text-tg-blue-text">
          @
        </b>
        <span className="min-w-0">
          <b className="block text-tg-blue-text">{N.addChannel}</b>
          {N.channelHint}
        </span>
      </button>

      <h3 className="tg-hint mb-2 mt-4 text-left text-sm">{N.phrases}</h3>
      <div lang="en" className="flex flex-wrap gap-2">
        {PHRASES.map((phrase) => (
          <button
            key={phrase}
            type="button"
            // The channel stays in the text
            onClick={() => change(mention && mention.length > 1 ? `${phrase} ${mention}` : phrase)}
            className="min-h-[2.5rem] rounded-full border border-tg-line px-3.5 text-sm font-semibold"
          >
            {phrase}
          </button>
        ))}
      </div>

      <button type="button" disabled={busy || !text.trim()} onClick={post} className="tg-button mt-5 w-full rounded-full py-3 font-heading font-bold">
        {busy ? <Dots /> : N.post}
      </button>
      <p className="tg-hint mt-2 text-xs">{N.leaves}</p>
    </Sheet>
  );
}
