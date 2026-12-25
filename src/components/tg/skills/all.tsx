"use client";

// Everything that Later.tsx loads when somebody opens an exercise

import { EXAM, getIelts, getSkill, type Skill } from "@/lib/skills";
import CardsPage from "../cards/CardsPage";
import CardsPlayer from "../cards/CardsPlayer";
import FilmPage from "../film/FilmPage";
import FilmPlayer from "../film/FilmPlayer";
import type { PlayerApp } from "../player/ExercisePlayer";
import type { GameState } from "../types";
import ExamPage from "./ExamPage";
import ExamPlayer from "./ExamPlayer";
import IeltsPlayer from "./IeltsPlayer";
import ListeningPlayer from "./ListeningPlayer";
import ReadingPlayer from "./ReadingPlayer";
import SkillPage from "./SkillPage";
import SpeakingPlayer from "./SpeakingPlayer";
import WritingPlayer from "./WritingPlayer";

export interface PageProps {
  skill: Skill | typeof EXAM | "cards" | "film";
  game: GameState;
  /** Starts an exercise, or the exam */
  onOpen: (id: string) => void;
  onBack: () => void;
}

export function Page({ skill, ...page }: PageProps) {
  switch (skill) {
    case EXAM:
      return <ExamPage {...page} />;
    case "cards":
      return <CardsPage done={page.game.courseDone} {...page} />;
    case "film":
      return <FilmPage {...page} />;
    default:
      return <SkillPage skill={skill} {...page} />;
  }
}

export type SkillPlayerProps = PlayerApp & {
  id: string;
  /** Saves the result, with the right answers in percent where there are some */
  onSave: (score?: number) => Promise<unknown>;
};

export function SkillPlayer({ id, onSave, ...app }: SkillPlayerProps) {
  const number = Number(id.split("-")[1]);
  // These two are not known to the server, because they only help to practice
  if (id.startsWith("cards-")) return <CardsPlayer number={number} onClose={app.onClose} />;
  if (id.startsWith("film-")) return <FilmPlayer number={number} onClose={app.onClose} />;
  if (getIelts(id)) return <IeltsPlayer id={id} onFinish={onSave} {...app} />;
  switch (getSkill(id)) {
    case "reading":
      return <ReadingPlayer number={number} onFinish={({ score }) => onSave(score)} {...app} />;
    case "listening":
      return <ListeningPlayer number={number} onFinish={({ score }) => onSave(score)} {...app} />;
    case "writing":
      return <WritingPlayer number={number} onFinish={() => onSave()} {...app} />;
    case "speaking":
      return <SpeakingPlayer number={number} onFinish={() => onSave()} {...app} />;
    default:
      return <ExamPlayer onFinish={onSave} {...app} />;
  }
}
