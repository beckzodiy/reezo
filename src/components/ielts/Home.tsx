import { useEffect, useRef } from "react";
import { formatBand } from "@/lib/bands";
import { getBands, getLevel, type IeltsState, type Skill } from "@/lib/ielts";
import { Flame, Icon, Mark, scrollRings } from "./art";
import Dial, { Bar } from "./Dial";
import { getWidth, Photo, useRings } from "./parts";
import { NAMES, T } from "./texts";

const ORDER: Skill[] = ["reading", "listening", "writing", "speaking"];

export default function Home({ state, onSkill, onMock, onGoal, onProfile, onStats }: { state: IeltsState; onSkill: (skill: Skill) => void; onMock: () => void; onGoal: () => void; onProfile: () => void; onStats: () => void }) {
  const { name, photoUrl, mock, progress } = state;
  const target = state.target!;
  const bands = getBands(state);
  const page = useRef<HTMLElement>(null);
  // Behind the dial
  useRings(() => {
    const dial = page.current!.querySelector<HTMLElement>(".el-dial")!;
    return [getWidth() / 2, dial.offsetTop + dial.offsetHeight * 0.63];
  });
  useEffect(() => () => scrollRings(0), []);
  const status = mock.attempt?.status;
  return (
    <main ref={page} className="el-screen" onScroll={(event) => scrollRings(event.currentTarget.scrollTop)}>
      <h1 className="sr-only">ELEVEL</h1>
      <header className="el-top">
        <button type="button" onClick={onProfile} aria-label={T.tabs.profile} className="el-press">
          <Photo name={name} url={photoUrl} />
        </button>
        <span className="el-space" />
        <button type="button" onClick={onStats} aria-label={T.stats.streak} className="el-glass el-chip el-press el-num">
          <Flame size={20} />
          {progress.streak}
        </button>
      </header>
      <Dial band={getLevel(bands).band} target={target} onGoal={onGoal} />
      <div className="el-glass el-grid el-skills">
        {ORDER.map((skill) => (
          <button key={skill} type="button" onClick={() => onSkill(skill)}>
            <h2 lang="en">{NAMES[skill]}</h2>
            <b className="el-num">{bands[skill] === null ? "–" : formatBand(bands[skill]!)}</b>
            <Bar band={bands[skill]} target={target} />
          </button>
        ))}
      </div>
      <button type="button" onClick={onMock} data-hot={status === "running" || status === "speaking" || undefined} className="el-glass el-mock el-press">
        <Mark size={34} />
        <span className="el-space">
          <b lang="en">Mock exam</b>
          <small>{status === "running" || status === "speaking" ? T.home.running : status === "waiting" ? T.home.speaking : T.home.mock}</small>
        </span>
        <Icon name="next" size={20} />
      </button>
    </main>
  );
}
