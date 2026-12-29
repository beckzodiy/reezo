"use client";

import { buildPractice } from "@/lib/exercises";
import Caption from "./bota/Caption";
import ExercisePlayer, { type Outcome, type PlayerApp } from "./player/ExercisePlayer";
import { Message, PICTURE } from "./player/parts";
import { Art } from "./ui";
import { H } from "./home/texts";

/** A short session with words and sentences that were answered wrong before. */
export default function MistakesPlayer(app: PlayerApp & { onFinish: (outcome: Outcome) => Promise<unknown> }) {
  const { mistakes, mistakesXp } = app.game;
  return (
    <ExercisePlayer
      build={() => buildPractice(mistakes)}
      startLabel={mistakesXp > 0 ? `Boshlash +${mistakesXp} XP` : "Boshlash"}
      intro={
        <Message
          picture={<Art name="mistakes" className={PICTURE} />}
          title={H.mistakes.title}
          text={<Caption id="mistakes" />}
        >
          <p className="tg-hint mt-4 max-w-xs text-sm">{H.mistakes.about}</p>
        </Message>
      }
      title={H.mistakes.done}
      {...app}
    />
  );
}
