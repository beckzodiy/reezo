"use client";

import { buildPractice } from "@/lib/exercises";
import { MAX_HEARTS } from "@/lib/hearts";
import Caption from "./bota/Caption";
import ExercisePlayer, { type Outcome, type PlayerApp } from "./player/ExercisePlayer";
import { Message, PICTURE } from "./player/parts";
import { Art } from "./ui";
import { H } from "./home/texts";

/** A short session with words and sentences that were answered wrong before. It costs no hearts and brings one back. */
export default function MistakesPlayer(app: PlayerApp & { onFinish: (outcome: Outcome) => Promise<unknown> }) {
  const { mistakes, mistakesXp } = app.game;
  const isHeartMissing = app.hearts.left < MAX_HEARTS;
  const brings = [isHeartMissing && H.mistakes.heart.label, mistakesXp > 0 && `+${mistakesXp} XP`].filter(Boolean).join(", ");
  return (
    <ExercisePlayer
      build={() => buildPractice(mistakes)}
      costsHearts={false}
      givesHeart
      startLabel={`Boshlash ${brings}`.trim()}
      intro={
        <Message
          picture={<Art name="mistakes" className={PICTURE} />}
          title={H.mistakes.title}
          text={<Caption id="mistakes" />}
        >
          {isHeartMissing && <p className="mt-4 max-w-xs font-bold text-tg-gold-text">{H.mistakes.heart.about}</p>}
          <p className="tg-hint mt-4 max-w-xs text-sm">{H.mistakes.about}</p>
        </Message>
      }
      title={H.mistakes.done}
      {...app}
    />
  );
}
