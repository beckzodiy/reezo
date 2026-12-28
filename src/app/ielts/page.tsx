"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Script from "next/script";
import Goal, { type GoalValue } from "@/components/ielts/Goal";
import Home from "@/components/ielts/Home";
import Mock from "@/components/ielts/Mock";
import Premium from "@/components/ielts/Premium";
import type { Chosen } from "@/components/ielts/Practice";
import { Waiting } from "@/components/ielts/parts";
import { T } from "@/components/ielts/texts";
import { hasOpenMock } from "@/components/tg/mock/kept";
import type { MockGoal } from "@/components/tg/mock/MockPlayer";
import { request, toMessage, useApi } from "@/components/tg/useApi";
import type { CheckedWork, IeltsResult, IeltsState, Skill } from "@/lib/ielts";
import { askOnceForMessages, getWebApp, openTelegramLink, supports } from "@/lib/telegramWebApp";

const Wait = () => <div className="ie-cover" />;
// The first page has to be there at once, and what can be practised is long
const loadPractice = () => import("@/components/ielts/Practice");
const Practice = dynamic(loadPractice, { loading: Wait });
const PaperPlayer = dynamic(() => import("@/components/ielts/PaperPlayer"), { loading: Wait });
const WritingDesk = dynamic(() => import("@/components/ielts/WritingDesk"), { loading: Wait });
const TalkPlayer = dynamic(() => import("@/components/ielts/TalkPlayer"), { loading: Wait });
const Work = dynamic(() => import("@/components/ielts/Work"), { loading: Wait });
const MockPlayer = dynamic(() => import("@/components/tg/mock/MockPlayer"), { loading: Wait });

const PAGE_COLORS = { light: "#f4f4f1", dark: "#0c0d0e" };

type View = "home" | "goal" | "mock" | "premium" | Skill;

export default function IeltsPage() {
  const [token, setToken] = useState<string | null>(null);
  const [state, setState] = useState<IeltsState | null>(null);
  const [error, setError] = useState("");
  /** Pages lie on each other, and the last one is seen */
  const [views, setViews] = useState<View[]>(["home"]);
  const [chosen, setChosen] = useState<Chosen | null>(null);
  const [work, setWork] = useState<CheckedWork | string | null>(null);
  const [mockGoal, setMockGoal] = useState<MockGoal | null>(null);
  const [sweeps, setSweeps] = useState(true);
  const send = useApi(token);

  const reload = useCallback(async () => {
    const next = await send<IeltsState>("/api/ielts");
    setState(next);
    return next;
  }, [send]);
  /** What is on the screen stays right, even if the server can't be reached at the moment */
  const refresh = useCallback(() => void reload().catch(() => {}), [reload]);

  const login = useCallback(async (initData: string) => {
    setError("");
    try {
      const session = await request<{ token: string }>(null, "/api/ielts/auth", "POST", { initData });
      const next = await request<IeltsState>(session.token, "/api/ielts");
      const page = new URLSearchParams(window.location.search).get("page");
      setToken(session.token);
      setState(next);
      if (hasOpenMock() && next.mock.attempt) {
        // Every second counts
        setViews(["home", "mock"]);
        setMockGoal("back");
      } else if (page === "mock" || page === "premium") setViews(["home", page]);
    } catch (problem) {
      setError(toMessage(problem));
    }
  }, []);

  // Runs once the Telegram SDK has loaded, or failed to load
  const start = useCallback(() => {
    const app = getWebApp();
    if (!app) return setError(T.outside);
    app.ready();
    app.expand();
    const isPhone = app.platform === "ios" || app.platform === "android";
    if (isPhone && !app.isFullscreen) supports("8.0")?.requestFullscreen();
    const paint = () => {
      const color = PAGE_COLORS[app.colorScheme];
      document.querySelector<HTMLElement>(".tg-app")!.dataset.theme = app.colorScheme;
      supports("6.9")?.setHeaderColor(color);
      supports("6.1")?.setBackgroundColor(color);
      supports("7.10")?.setBottomBarColor(color);
    };
    paint();
    app.onEvent("themeChanged", paint);
    void login(app.initData);
  }, [login]);

  const view = views[views.length - 1];
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [view, views.length]);
  const open = (next: View) => setViews((all) => [...all, next]);
  const back = useCallback(() => setViews((all) => (all.length > 1 ? all.slice(0, -1) : all)), []);

  // The rest is loaded while somebody looks at the first page
  const isReady = state !== null;
  useEffect(() => {
    if (!isReady) return;
    const timers = [setTimeout(() => void loadPractice().catch(() => {}), 1500), setTimeout(() => setSweeps(false), 1600)];
    return () => timers.forEach(clearTimeout);
  }, [isReady]);

  const isNew = state?.target === null;
  const saveGoal = async (goal: GoalValue) => {
    await send("/api/ielts", "PUT", goal);
    setState((now) => now && { ...now, ...goal });
    if (isNew) void askOnceForMessages("ielts-asked-messages").then((isAllowed) => isAllowed && send("/api/ielts/chat", "POST").catch(() => {}));
    else back();
  };
  const addResult = useCallback((result: IeltsResult) => setState((now) => now && { ...now, results: [result, ...now.results.filter(({ id }) => id !== result.id)] }), []);
  const showWork = useCallback(
    (done: CheckedWork) => {
      setChosen(null);
      setWork(done);
      refresh();
    },
    [refresh]
  );

  const page = useRef<HTMLDivElement>(null);
  const isCovered = !!(chosen || work || mockGoal);
  useEffect(() => {
    if (page.current) page.current.inert = isCovered;
  }, [isCovered]);

  if (!state)
    return (
      <>
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="afterInteractive" onReady={start} onError={() => setError(T.outside)} />
        <main className="ie-first">
          {error ? (
            <>
              <p role="alert">{error}</p>
              {getWebApp() && (
                <button type="button" className="ie-button" onClick={() => void login(getWebApp()!.initData)}>
                  {T.retry}
                </button>
              )}
            </>
          ) : (
            <Waiting title="IELTS" />
          )}
        </main>
      </>
    );

  if (isNew) return <Goal target={null} examDay={null} onSave={saveGoal} onBack={null} />;

  const invite = () => state.link && openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(state.link)}&text=${encodeURIComponent(T.invite)}`);
  return (
    <>
      <div ref={page}>
        {view === "home" ? (
          <Home state={state} sweeps={sweeps} onSkill={open} onMock={() => open("mock")} onGoal={() => open("goal")} onPremium={() => open("premium")} />
        ) : view === "goal" ? (
          <Goal target={state.target} examDay={state.examDay} onSave={saveGoal} onBack={back} />
        ) : view === "mock" ? (
          <Mock mock={state.mock} onStart={setMockGoal} onInvite={invite} onPremium={() => open("premium")} onBack={back} />
        ) : view === "premium" ? (
          <Premium until={state.premiumUntil} send={send} onReload={reload} onBack={back} />
        ) : (
          <Practice key={view} skill={view} state={state} onChoose={setChosen} onWork={setWork} onPremium={() => open("premium")} onBack={back} />
        )}
      </div>
      {chosen?.kind === "paper" && <PaperPlayer paper={chosen.paper} send={send} onResult={addResult} onClose={() => setChosen(null)} />}
      {chosen?.kind === "writing" && <WritingDesk task={chosen.task} send={send} onWork={showWork} onClose={() => setChosen(null)} />}
      {chosen?.kind === "talk" && <TalkPlayer talk={chosen.talk} send={send} onWork={showWork} onClose={() => setChosen(null)} />}
      {work && <Work work={work} send={send} onBack={() => setWork(null)} />}
      {mockGoal && (
        <MockPlayer
          state={state.mock}
          goal={mockGoal}
          send={send}
          onClose={() => {
            setMockGoal(null);
            refresh();
          }}
        />
      )}
    </>
  );
}
