"use client";

// Everything that Later.tsx loads when somebody opens an exercise

import { EXAM, getSkill, type Skill } from "@/lib/skills";
import type { PlayerApp } from "../player/ExercisePlayer";
import type { GameState } from "../types";
import ExamPage from "./ExamPage";
import ExamPlayer from "./ExamPlayer";
import ListeningPlayer from "./ListeningPlayer";
import ReadingPlayer from "./ReadingPlayer";
import SkillPage from "./SkillPage";
import SpeakingPlayer from "./SpeakingPlayer";
import WritingPlayer from "./WritingPlayer";

export interface PageProps {
  skill: Skill | typeof EXAM;
  game: GameState;
  /** Starts an exercise, or the exam */
  onOpen: (id: string) => void;
  onBack: () => void;
}

export const Page = ({ skill, ...page }: PageProps) =>
  skill === EXAM ? <ExamPage {...page} /> : <SkillPage skill={skill} {...page} />;

export type SkillPlayerProps = PlayerApp & {
  id: string;
  /** Saves the result, with the right answers in percent where there are some */
  onSave: (score?: number) => Promise<unknown>;
};

export function SkillPlayer({ id, onSave, ...app }: SkillPlayerProps) {
  const number = Number(id.split("-")[1]);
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
