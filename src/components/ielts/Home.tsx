import { ArrowRight, SlidersHorizontal } from "lucide-react";
import { formatBand } from "@/lib/bands";
import { countDays, getBands, getLevel, SKILLS, type IeltsState, type Skill } from "@/lib/ielts";
import { canTakeMock, getMinutes } from "@/lib/mock";
import Dial, { Scale } from "./Dial";
import { Band } from "./parts";
import { NAMES, T } from "./texts";

const pad = (n: number) => String(n).padStart(2, "0");
export const toDay = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** "2:46": the three papers with their recording, as long as they last */
const toLength = (audioSeconds: number) => {
  const { listening, reading, writing } = getMinutes(audioSeconds);
  const all = listening + reading + writing;
  return `${Math.floor(all / 60)}:${pad(all % 60)}`;
};

export default function Home({ state, sweeps, onSkill, onMock, onGoal, onPremium }: { state: IeltsState; sweeps: boolean; onSkill: (skill: Skill) => void; onMock: () => void; onGoal: () => void; onPremium: () => void }) {
  const { target, examDay, mock, premiumUntil } = state;
  const bands = getBands(state);
  const { band, known } = getLevel(bands);
  const days = examDay ? countDays(examDay, toDay(new Date())) : null;
  const status = mock.attempt?.status;
  const isRunning = status === "running" || status === "speaking";
  return (
    <main className="ie-home">
      <header className="ie-top">
        <strong lang="en">IELTS</strong>
        <button type="button" onClick={onGoal} aria-label={T.home.settings} className="ie-day">
          <span>{days !== null && days >= 0 ? T.home.days(days) : T.home.noDay}</span>
          <SlidersHorizontal size={18} />
        </button>
      </header>

      <Dial band={band} target={target} sweeps={sweeps}>
        <span className="ie-big">{band === null ? "–" : formatBand(band)}</span>
        <small>{band === null ? T.home.none : known < SKILLS.length ? T.home.known(known) : target !== null && T.home.target(formatBand(target))}</small>
      </Dial>

      <button type="button" onClick={onMock} data-hot={isRunning || undefined} className="ie-mock tg-press">
        <span>{isRunning ? T.home.running : status === "waiting" ? T.home.speaking : T.home.mock}</span>
        {!status && canTakeMock(mock) && !mock.bannedUntil && mock.next && <small>{toLength(mock.next.audioSeconds)}</small>}
        <ArrowRight size={22} />
      </button>

      <ul className="ie-skills">
        {SKILLS.map((skill) => (
          <li key={skill}>
            <button type="button" onClick={() => onSkill(skill)}>
              <span lang="en">{NAMES[skill]}</span>
              <Scale band={bands[skill]} target={target} />
              <Band band={bands[skill]} />
            </button>
          </li>
        ))}
      </ul>

      {!premiumUntil && (
        <button type="button" onClick={onPremium} className="ie-quiet">
          {T.home.premium}
        </button>
      )}
    </main>
  );
}
