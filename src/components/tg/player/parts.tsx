"use client";

// What every lesson and exercise is made of

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { stopTalking } from "@/lib/sound";
import { useBackButton, useSwipeLock } from "@/lib/telegramWebApp";
import Bota from "../bota/Bota";
import Sheet from "../Sheet";
import { Bar } from "../ui";

export const BUTTON = "tg-button w-full rounded-full py-3.5 font-heading font-bold";
export const QUIET_BUTTON = "mt-2 w-full rounded-full py-3 font-heading font-bold";
/** Size of the picture in the middle of a screen. Small phones need the room for the words */
export const PICTURE = "w-[clamp(5.5rem,44vh_-_10.5rem,13rem)]";
/** The same for Bo'ta, who is slimmer */
export const BOTA = "w-[clamp(4.75rem,38vh_-_9rem,11rem)]";
export const SPRING = { type: "spring", stiffness: 420, damping: 36 } as const;

const PRAISE = ["Barakalla!", "Zo'r!", "Ajoyib!", "To'g'ri!", "Qoyil!"];
const COMFORT = ["Hechqisi yo'q!", "Xato qilib o'rganamiz!", "Keyingi safar chiqadi!", "Bo'sh kelmang!", "Yana urinib ko'ramiz!"];
const CONFETTI = ["#f2b134", "#e2574d", "#2f6bc4", "#12989f", "#4fa856"];

/** Covers the whole screen, even the tab bar: how far the student is, and what there is to do. */
export function Player({
  progress,
  above,
  right,
  canClose = true,
  isFree,
  thing = "dars",
  leaving = `Bu ${thing}dagi natijangiz saqlanmaydi.`,
  onClose,
  children,
}: {
  /** Null before the start and after the end */
  progress: { value: number; max: number } | null;
  /** A few words over the progress bar */
  above?: ReactNode;
  right?: ReactNode;
  /** False while something is being saved */
  canClose?: boolean;
  /** Nothing gets lost now, so it closes without a question */
  isFree: boolean;
  /** What is left with the button */
  thing?: "dars" | "mashq" | "sinov";
  /** What happens to the answers then */
  leaving?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const [isLeaving, setLeaving] = useState(false);
  const leave = () => (isFree ? onClose() : setLeaving((leaving) => !leaving));
  const name = thing[0].toUpperCase() + thing.slice(1);
  useBackButton(canClose ? leave : null);
  useSwipeLock();
  useEffect(() => stopTalking, []);
  return (
    <>
      <main className="tg-player mx-auto flex max-w-xl flex-col">
        <header className="relative z-10 flex h-14 flex-shrink-0 items-center gap-2 px-3">
          {canClose && (
            <button type="button" onClick={leave} aria-label={`${name}dan chiqish`} className="tg-press flex h-11 w-11 flex-shrink-0 items-center justify-center">
              <X className="h-6 w-6" />
            </button>
          )}
          {progress && (
            <>
              <div className="relative flex-1">
                {above}
                <div role="progressbar" aria-label={name} aria-valuemin={0} aria-valuemax={progress.max} aria-valuenow={progress.value}>
                  <Bar {...progress} />
                </div>
              </div>
              <div className="flex min-w-[2rem] justify-end pl-1 pr-1">{right}</div>
            </>
          )}
        </header>
        {children}
      </main>
      {isLeaving && (
        <Sheet label={`${name}dan chiqasizmi?`} onClose={() => setLeaving(false)}>
          <Bota move="please" className="mx-auto w-20" />
          <h2 className="mt-3 font-heading text-xl font-bold">{name}dan chiqasizmi?</h2>
          <p className="mb-5 mt-1">{leaving}</p>
          <button type="button" onClick={() => setLeaving(false)} className={BUTTON}>
            {name}da qolish
          </button>
          <button type="button" onClick={onClose} className={QUIET_BUTTON}>
            Chiqish
          </button>
        </Sheet>
      )}
    </>
  );
}

/** What scrolls, and the buttons under it */
export function Screen({
  hasOpenTop = false,
  children,
  footer,
}: {
  /** What Bo'ta throws into the air is seen behind the header too, and not cut off there */
  hasOpenTop?: boolean;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="tg-player-screen flex min-h-0 flex-1 flex-col">
      <motion.div
        layoutScroll
        className={`tg-player-content min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-6 pt-2 ${hasOpenTop ? "tg-open-top" : ""}`}
      >
        {children}
      </motion.div>
      <div className="tg-player-footer flex-shrink-0 px-4 pt-3">{footer}</div>
    </div>
  );
}

/** A picture with a few words, in the middle of the screen */
export function Message({
  picture,
  title,
  text,
  children,
}: {
  picture: ReactNode;
  title: string;
  text: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center pt-6 text-center">
      {picture}
      <h1 className="mt-6 font-heading text-2xl font-bold">{title}</h1>
      <p className="mt-2 max-w-xs">{text}</p>
      {children}
    </div>
  );
}

export function Confetti() {
  return (
    <div aria-hidden className="tg-confetti">
      {Array.from({ length: 24 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            background: CONFETTI[i % CONFETTI.length],
            animationDelay: `${((i * 7) % 24) * 0.06}s`,
            animationDuration: `${1.8 + ((i * 5) % 7) * 0.2}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Slides up over the check button and says whether the answer was right. Its button submits the form around it. */
export function Feedback({
  isWrong,
  number,
  hasBota,
  children,
}: {
  isWrong: boolean;
  /** Counts the exercises, so that the words change */
  number: number;
  hasBota: boolean;
  children?: ReactNode;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => buttonRef.current?.focus({ preventScroll: true }), []); // also closes the keyboard
  const words = isWrong ? COMFORT : PRAISE;
  return (
    <motion.div
      initial={{ y: "110%" }}
      animate={{ y: 0 }}
      transition={SPRING}
      data-state={isWrong ? "wrong" : "right"}
      className="tg-feedback tg-player-footer absolute inset-x-0 bottom-0 z-10 rounded-t-3xl px-5 pt-5"
    >
      {hasBota && <Bota move={isWrong ? "sad" : "happy"} className="absolute -top-10 right-6 w-16" />}
      <div role="status" className={hasBota ? "min-h-[2rem] pr-24" : ""}>
        <p className="font-heading text-xl font-bold">{words[number % words.length]}</p>
        {children}
      </div>
      <button
        ref={buttonRef}
        type="submit"
        data-quiet
        className="tg-button mt-4 w-full rounded-full py-3.5 font-heading font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-tg-text"
      >
        Davom etish
      </button>
    </motion.div>
  );
}
