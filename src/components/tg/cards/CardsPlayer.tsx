"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import { vibrate } from "@/lib/haptics";
import { playEffect, preload, say } from "@/lib/sound";
import { SayButton } from "../ExerciseView";
import { BUTTON, Message, PICTURE, Player, QUIET_BUTTON, Screen } from "../player/parts";
import { Art } from "../ui";
import { countKnown, DECKS, isKnown, remember, type Card } from "./memory";
import { C } from "./texts";
import "./cards.css";

/** How far a card must be pulled to count */
const FAR = 90;

/** The words that are still to be learned, or all of them if none is left */
const begin = (deck: Card[]) => {
  const open = deck.filter((card) => !isKnown(card));
  return open.length ? open : deck;
};

/** Shows the words of a unit one after another. What is not known yet comes again at the end. */
export default function CardsPlayer({ number, onClose }: { number: number; onClose: () => void }) {
  const deck = DECKS[number - 1];
  const [cards, setCards] = useState(() => begin(deck));
  const [count, setCount] = useState(cards.length);
  const [hard, setHard] = useState<Card[]>([]);
  const [isFlipped, setFlipped] = useState(false);
  /** Counts the cards, so that each comes in anew */
  const [turn, setTurn] = useState(0);
  const card: Card | undefined = cards[0];

  useEffect(() => {
    if (card) void say(card.en);
    if (cards[1]) void preload(cards[1].en);
  }, [card, cards]);

  const flip = () => {
    playEffect("flip");
    setFlipped(!isFlipped);
  };

  const decide = (knows: boolean) => {
    remember(card, knows);
    if (knows) playEffect("match");
    if (!knows && !hard.includes(card)) setHard([...hard, card]);
    if (knows && cards.length === 1) vibrate("medium", { delay: 0.2 });
    setCards(knows ? cards.slice(1) : [...cards.slice(1), card]);
    setFlipped(false);
    setTurn(turn + 1);
  };

  const restart = () => {
    setCards(deck);
    setCount(deck.length);
    setHard([]);
    setTurn(turn + 1);
  };

  if (!card) {
    const { done, all } = countKnown(deck);
    return (
      <Player progress={null} isFree onClose={onClose}>
        <Screen
          footer={
            <>
              <button type="button" onClick={onClose} className={BUTTON}>
                {C.close}
              </button>
              <button type="button" onClick={restart} className={QUIET_BUTTON}>
                {C.repeat}
              </button>
            </>
          }
        >
          <Message picture={<Art name="flashcards" className={PICTURE} />} title={C.finished} text={C.result(done, all)}>
            {hard.length > 0 && (
              <div className="mt-6 w-full max-w-sm text-left">
                <p className="tg-hint mb-2 text-sm font-bold">{C.hard}</p>
                <ul className="tg-card divide-y divide-tg-line rounded-2xl px-3">
                  {hard.map(({ en, uz }) => (
                    <li key={en} className="flex items-center gap-3 py-2.5">
                      <SayButton text={en} className="h-10 w-10" />
                      <b lang="en">{en}</b>
                      <span className="tg-hint ml-auto text-right text-sm">{uz}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Message>
        </Screen>
      </Player>
    );
  }

  return (
    <Player
      progress={{ value: count - cards.length, max: count }}
      right={<span className="tg-hint text-sm font-bold tabular-nums">{cards.length}</span>}
      isFree
      onClose={onClose}
    >
      <Screen
        footer={
          isFlipped ? (
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  vibrate("tick"); // like the other one, although it is no main button
                  decide(false);
                }}
                className="tg-button-plain flex items-center justify-center gap-2 rounded-full py-3.5 font-heading font-bold"
              >
                <RotateCcw aria-hidden className="h-5 w-5" strokeWidth={2.5} /> {C.again}
              </button>
              <button type="button" onClick={() => decide(true)} className="tg-button flex items-center justify-center gap-2 rounded-full py-3.5 font-heading font-bold">
                <Check aria-hidden className="h-5 w-5" strokeWidth={3} /> {C.knows}
              </button>
            </div>
          ) : (
            <button type="button" data-quiet onClick={flip} className={BUTTON}>
              {C.flip}
            </button>
          )
        }
      >
        <div className="flex min-h-full flex-col items-center justify-center">
          <Turning key={turn} isFlipped={isFlipped} onFlip={flip} onDecide={decide} card={card} />
          <p className="tg-hint mt-5 max-w-[17rem] text-center text-xs">{isFlipped ? C.swipe : C.tap}</p>
        </div>
      </Screen>
    </Player>
  );
}

/** A card with two sides. Once it is turned, it can also be thrown to one side */
function Turning({
  card,
  isFlipped,
  onFlip,
  onDecide,
}: {
  card: Card;
  isFlipped: boolean;
  onFlip: () => void;
  onDecide: (knows: boolean) => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-9, 9]);
  const isFar = useRef(false);
  /** It ticks where it can be let go */
  const onDrag = (_: unknown, { offset }: PanInfo) => {
    const now = Math.abs(offset.x) > FAR;
    if (now && !isFar.current) vibrate("tick");
    isFar.current = now;
  };
  return (
    <motion.div
      drag={isFlipped ? "x" : false}
      dragSnapToOrigin
      dragElastic={0.7}
      dragConstraints={{ left: 0, right: 0 }}
      style={{ x, rotate }}
      onDrag={onDrag}
      onDragEnd={(_, { offset }) => {
        isFar.current = false;
        if (Math.abs(offset.x) > FAR) onDecide(offset.x > 0);
      }}
      initial={{ opacity: 0, y: 24, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="tg-flash"
    >
      <motion.div
        className="tg-flash-inner"
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 190, damping: 22 }}
        onTap={onFlip}
      >
        <Side isHidden={isFlipped}>
          {card.emoji && (
            <span aria-hidden className="text-7xl leading-none">
              {card.emoji}
            </span>
          )}
          <span lang="en" className="font-heading text-3xl font-bold leading-tight">
            {card.en}
          </span>
        </Side>
        <Side isBack isHidden={!isFlipped}>
          <span className="font-heading text-2xl font-bold leading-tight">{card.uz}</span>
          {card.example && (
            <span className="leading-snug">
              <b lang="en" className="text-tg-blue-text">
                {card.example.en}
              </b>
              <span className="tg-hint mt-1 block text-sm">{card.example.uz}</span>
            </span>
          )}
        </Side>
      </motion.div>
      <span className="absolute right-4 top-4">
        <SayButton text={card.en} />
      </span>
    </motion.div>
  );
}

const Side = ({ isBack, isHidden, children }: { isBack?: boolean; isHidden: boolean; children: ReactNode }) => (
  <div aria-hidden={isHidden} data-back={isBack || undefined} className="tg-flash-side">
    {children}
  </div>
);
