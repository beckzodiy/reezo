import { useState } from "react";
import { vibrate } from "@/lib/haptics";
import { SHOWN_WEEKS, WEEK_GOALS, type IeltsState } from "@/lib/ielts";
import { addDays, getWeekday } from "@/lib/time";
import { Badge, Flame, Icon, vars } from "./art";
import { Ruler } from "./Dial";
import { getWidth, useRings } from "./parts";
import { formatDate, T } from "./texts";

/** From nothing to a lot, on the map of the days */
const HEAT = ["rgba(255, 255, 255, 0.07)", "#5a2418", "#97341f", "#dc4a2d", "#ff8a5c"];
const HOUR = 60 * 60;

export default function Stats({ state: { progress }, onStart }: { state: IeltsState; onStart: () => void }) {
  const { today, days, saved, streak, bestStreak, total, week } = progress;
  const [chosen, setChosen] = useState<string | null>(null);
  useRings(() => [getWidth() * 0.16, 130]);
  if (!total.done)
    return (
      <main className="el-screen">
        <h1 className="el-title">{T.tabs.stats}</h1>
        <div className="el-glass el-none">
          <span className="el-none-badge">
            <Badge league={4} color="#6d5a53" />
          </span>
          <h2>{T.stats.none}</h2>
          <p>{T.stats.noneText}</p>
          <button type="button" onClick={onStart} className="ie-button el-press">
            {T.start}
          </button>
        </div>
      </main>
    );

  const count = new Map(days.map(({ day, done }) => [day, done]));
  const weekday = getWeekday(today);
  const monday = addDays(today, -weekday);
  const first = addDays(monday, -7 * (SHOWN_WEEKS - 1));
  const shown = Array.from({ length: (SHOWN_WEEKS - 1) * 7 + weekday + 1 }, (_, i) => addDays(first, i));
  const goals = [
    { name: T.stats.done, value: week.done, goal: WEEK_GOALS.done, unit: "" },
    { name: T.stats.time, value: Math.round(week.seconds / 60), goal: WEEK_GOALS.minutes, unit: ` ${T.stats.minutes}` },
    { name: "XP", value: week.xp, goal: WEEK_GOALS.xp, unit: "" },
  ];
  const totals = [
    [total.done.toLocaleString("ru"), T.stats.done],
    [total.seconds < HOUR ? `${Math.round(total.seconds / 60)} ${T.stats.minutes}` : `${(total.seconds / HOUR).toFixed(1).replace(".", ",")} ${T.stats.hours}`, T.stats.time],
    [total.total ? `${Math.round((total.right / total.total) * 100)}%` : "–", T.stats.right],
    [T.days(bestStreak), T.stats.best],
  ];
  return (
    <main className="el-screen">
      <h1 className="el-title">{T.tabs.stats}</h1>
      <section className="el-glass el-box">
        <div className="el-streak">
          <Flame size={50} />
          <strong className="el-num">{streak}</strong>
          <p>
            <b>{T.stats.streak}</b>
            <small>{count.has(today) ? T.stats.isDone : T.stats.toDo}</small>
          </p>
        </div>
        <ol className="el-week">
          {T.stats.weekdays.map((name, i) => {
            const day = addDays(monday, i);
            const kind = count.has(day) ? "done" : saved.includes(day) ? "saved" : day === today ? "today" : undefined;
            return (
              <li key={name} data-kind={kind}>
                <i>{kind === "done" ? <Icon name="check" size={18} width={3} /> : kind === "saved" && <Icon name="freeze" size={18} width={2.4} />}</i>
                {name}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="el-glass el-box el-goals">
        <dl>
          {goals.map(({ name, value, goal, unit }) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd className="el-num">
                {value}
                <small>
                  {" "}
                  / {goal}
                  {unit}
                </small>
              </dd>
              <Ruler part={value / goal} />
            </div>
          ))}
        </dl>
      </section>

      <section className="el-glass el-box">
        <h2 className="el-heat-head">
          {T.stats.activity}
          <small className="el-num" role="status">
            {chosen ? `${formatDate(chosen)}: ${T.stats.exercises(count.get(chosen) ?? 0)}` : T.stats.weeks}
          </small>
        </h2>
        <div className="el-heat">
          {shown.map((day, i) => (
            <button
              key={day}
              type="button"
              aria-pressed={day === chosen}
              aria-label={`${formatDate(day)}: ${T.stats.exercises(count.get(day) ?? 0)}`}
              onClick={() => {
                vibrate("tick");
                setChosen(day);
              }}
              style={vars({ "--h": HEAT[Math.min(HEAT.length - 1, count.get(day) ?? 0)] })}
            />
          ))}
        </div>
        <p className="el-keys">
          {T.stats.few}
          {HEAT.map((color) => (
            <i key={color} style={vars({ "--h": color })} />
          ))}
          {T.stats.many}
        </p>
      </section>

      <dl className="el-glass el-grid el-metrics">
        {totals.map(([value, name]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd className="el-num">{value}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
