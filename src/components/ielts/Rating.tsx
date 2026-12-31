import { useCallback, useEffect, useRef, useState } from "react";
import { vibrate } from "@/lib/haptics";
import { getMoves, LEAGUE_STUDENTS, LEAGUES, type IeltsState, type League, type LeagueMember } from "@/lib/ielts";
import { toMessage, type Send } from "../tg/useApi";
import { Badge, Icon, LEAGUE_COLORS, vars } from "./art";
import { Letters } from "./moving";
import { getWidth, Photo, useRings } from "./parts";
import { T } from "./texts";

/** As wide as a badge in elevel.css */
const WIDTH = 124;
/** Behind the pictures of those who have none */
const COLORS = ["#c24e2e", "#a3610e", "#a8325e", "#357a70", "#b5502e", "#8a6a2c", "#3c78b5"];

export default function Rating({ state, send, onStart, onRules, onInvite }: { state: IeltsState; send: Send; onStart: () => void; onRules: () => void; onInvite: () => void }) {
  const own = state.progress.league;
  const [league, setLeague] = useState<League | null>(null);
  const [problem, setProblem] = useState("");
  const [seen, setSeen] = useState(own);
  const [isAway, setAway] = useState(false);
  const page = useRef<HTMLElement>(null);
  const road = useRef<HTMLDivElement>(null);
  useRings(() => [getWidth() / 2, 160, LEAGUE_COLORS[seen]], [seen]);

  const load = useCallback(() => {
    setProblem("");
    send<League>("/api/ielts/league").then(setLeague, (error) => setProblem(toMessage(error)));
  }, [send]);
  useEffect(load, [load]);

  const show = useCallback((at: number, behavior: ScrollBehavior) => void road.current!.scrollTo({ left: at * WIDTH, behavior }), []);
  useEffect(() => show(own, "instant"), [own, show]);

  const members = league?.members ?? [];
  const mine = members.findIndex(({ isMe }) => isMe);
  // The own line stays at the bottom while it can't be seen in the list
  useEffect(() => {
    const row = page.current!.querySelector("[data-me]");
    if (!row) return setAway(false);
    const watch = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting), { root: page.current, rootMargin: "0px 0px -90px 0px" });
    watch.observe(row);
    return () => watch.disconnect();
  }, [mine]);

  const { up, down } = getMoves(members.length, own);
  const away = seen - own;
  const line = away === 0 ? (members.length ? T.rating.left(members.length, league!.endsAt - Date.now()) : T.rating.own) : away === 1 ? T.rating.next : away < 0 ? T.rating.below : T.rating.above;
  return (
    <>
      <main ref={page} className="el-screen el-rating">
        <Letters text={T.tabs.rating} className="el-title" />
        <div
          ref={road}
          className="el-road el-rise"
          onScroll={(event) => {
            const at = Math.max(0, Math.min(LEAGUES.length - 1, Math.round(event.currentTarget.scrollLeft / WIDTH)));
            if (at === seen) return;
            vibrate("tick");
            setSeen(at);
          }}
        >
          {LEAGUES.map((name, i) => (
            <button key={name} type="button" onClick={() => show(i, "smooth")} data-on={i === seen || undefined} aria-label={T.rating.league(name)}>
              <Badge league={i} />
            </button>
          ))}
        </div>
        <div className="el-league el-rise" style={vars({ "--i": 1 })}>
          <h2>{T.rating.league(LEAGUES[seen])}</h2>
          <button type="button" onClick={onRules} className="el-press">
            {line}
            <Icon name="info" size={18} />
          </button>
        </div>
        <div className="el-group" data-away={away !== 0 || undefined}>
          {problem ? (
            <div className="el-glass el-none">
              <p role="alert">{problem}</p>
              <button type="button" onClick={load} className="ie-button el-press">
                {T.retry}
              </button>
            </div>
          ) : !league ? null : league.active !== null ? (
            <div className="el-glass el-none el-rise" style={vars({ "--i": 2 })}>
              <h2>{T.rating.closed(LEAGUE_STUDENTS)}</h2>
              <span className="el-bar">
                <i style={{ width: `${Math.min(1, league.active / LEAGUE_STUDENTS) * 100}%` }} />
              </span>
              <p>{T.rating.active(league.active, LEAGUE_STUDENTS)}</p>
              <button type="button" onClick={onInvite} className="ie-button el-press">
                {T.mock.invite}
              </button>
            </div>
          ) : !members.length ? (
            <div className="el-glass el-none el-rise" style={vars({ "--i": 2 })}>
              <h2>{T.rating.none}</h2>
              <p>{T.rating.noneText}</p>
              <button type="button" onClick={onStart} className="ie-button el-press">
                {T.start}
              </button>
            </div>
          ) : (
            <ol className="el-glass el-list">
              {members.map((member, i) => (
                <li key={i} className="el-rise" style={vars({ "--i": Math.min(i, 9) + 2 })}>
                  <Row member={member} place={i + 1} kind={i < up ? "up" : i >= members.length - down ? "down" : undefined} />
                  {i === up - 1 && <p data-kind="up">{T.rating.up}</p>}
                  {down > 0 && i === members.length - down - 1 && <p data-kind="down">{T.rating.down}</p>}
                </li>
              ))}
            </ol>
          )}
        </div>
      </main>
      {mine >= 0 && (
        <div aria-hidden className="el-glass el-mine" data-on={(isAway && away === 0) || undefined}>
          <Row member={members[mine]} place={mine + 1} />
        </div>
      )}
    </>
  );
}

const Row = ({ member: { name, photoUrl, xp, isMe }, place, kind }: { member: LeagueMember; place: number; kind?: "up" | "down" }) => (
  <div className="el-row" data-kind={kind} data-me={isMe || undefined}>
    <span className="el-place el-num">{place}</span>
    <span style={isMe ? undefined : vars({ "--photo": COLORS[place % COLORS.length] })}>
      <Photo name={name} url={photoUrl} className="el-photo-small" />
    </span>
    <span className="el-name">{isMe ? T.rating.me : name}</span>
    <b className="el-num">{xp} XP</b>
  </div>
);
