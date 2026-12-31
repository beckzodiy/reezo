import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { hasOpenMock } from "@/components/tg/mock/kept";
import type { MockGoal } from "@/components/tg/mock/MockPlayer";
import { vibrate } from "@/lib/haptics";
import type { Certificate, CheckedWork, Gain, IeltsResult, IeltsState, Skill } from "@/lib/ielts";
import { allowMessages, askOnceForMessages, openTelegramLink, useSwipeLock } from "@/lib/telegramWebApp";
import type { Send } from "../tg/useApi";
import { Icon, Rings, vars, type IconName } from "./art";
import Welcome, { GoalForm, type GoalValue } from "./Goal";
import Home from "./Home";
import Mock from "./Mock";
import { light } from "./moving";
import type { Chosen } from "./Practice";
import Profile from "./Profile";
import Rating from "./Rating";
import Sheet from "./Sheet";
import { CertificatesSheet, FreezeSheet, HelpSheet, PremiumSheet, RulesSheet, type SheetName } from "./sheets";
import Stats from "./Stats";
import { NAMES, T } from "./texts";

const Wait = () => <div className="ie-cover" />;
// The first page has to be there at once, and what can be practised is long
const loadPractice = () => import("./Practice");
const Practice = dynamic(loadPractice, { loading: () => <div className="el-loading" /> });
const PaperPlayer = dynamic(() => import("./PaperPlayer"), { loading: Wait });
const WritingDesk = dynamic(() => import("./WritingDesk"), { loading: Wait });
const TalkPlayer = dynamic(() => import("./TalkPlayer"), { loading: Wait });
const Work = dynamic(() => import("./Work"), { loading: Wait });
const MockPlayer = dynamic(() => import("@/components/tg/mock/MockPlayer"), { loading: Wait });
const Promotion = dynamic(() => import("./Promotion"));
const CertificateScreen = dynamic(() => import("./CertificateScreen"));
const loadSample = () => import("./CertificateScreen").then(({ SAMPLE }) => SAMPLE);

const TABS = ["home", "stats", "rating", "profile"] as const satisfies readonly IconName[];
type Tab = (typeof TABS)[number];
type Open = SheetName | Skill;
const isSkill = (open: Open): open is Skill => open in NAMES;

/** The four pages, what lies on them, and all that the server has said about the student */
export default function App({ first, send }: { first: IeltsState; send: Send }) {
  const [state, setState] = useState(first);
  const [tab, setTab] = useState<Tab>("home");
  const [open, setOpen] = useState<Open | null>(null);
  const [chosen, setChosen] = useState<Chosen | null>(null);
  const [work, setWork] = useState<CheckedWork | string | null>(null);
  const [mockGoal, setMockGoal] = useState<MockGoal | null>(null);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  useSwipeLock();

  const reload = useCallback(async () => {
    const next = await send<IeltsState>("/api/ielts");
    setState(next);
    return next;
  }, [send]);
  /** What is on the screen stays right, even if the server can't be reached at the moment */
  const refresh = useCallback(() => void reload().catch(() => {}), [reload]);

  // Where a button of the bot leads
  useEffect(() => {
    const page = new URLSearchParams(window.location.search).get("page");
    if (hasOpenMock() && first.mock.attempt) {
      // Every second counts
      setOpen("mock");
      setMockGoal("back");
    } else if (page === "mock" || page === "premium") setOpen(page);
    else if (page === "stats" || page === "rating") setTab(page);
    // The rest is loaded while somebody looks at the first page
    const timer = setTimeout(() => void loadPractice().catch(() => {}), 2500);
    return () => clearTimeout(timer);
  }, [first]);

  const isNew = state.target === null;
  const saveGoal = async (goal: GoalValue) => {
    await send("/api/ielts", "PUT", goal);
    setState((now) => ({ ...now, ...goal }));
    if (isNew) void askOnceForMessages("ielts-asked-messages").then((isAllowed) => isAllowed && send("/api/ielts/chat", "POST").catch(() => {}));
    else setOpen(null);
  };
  const saveReminds = async (reminds: boolean) => {
    vibrate("tick");
    const show = (reminds: boolean) => setState((now) => ({ ...now, reminds }));
    show(reminds);
    try {
      if (reminds && !(await allowMessages())) return show(false);
      await send("/api/ielts", "PUT", { reminds });
      if (reminds) await send("/api/ielts/chat", "POST");
    } catch {
      show(!reminds);
    }
  };
  const addResult = useCallback(
    (result: IeltsResult, gain?: Gain) => {
      setState((now) => ({ ...now, results: [result, ...now.results.filter(({ id }) => id !== result.id)] }));
      if (gain) refresh();
    },
    [refresh]
  );
  const showWork = useCallback(
    (done: CheckedWork) => {
      setChosen(null);
      setWork(done);
      refresh();
    },
    [refresh]
  );
  const invite = () => state.link && openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(state.link)}&text=${encodeURIComponent(T.invite)}`);
  const showSample = () => void loadSample().then(setCertificate, () => {});

  const page = useRef<HTMLDivElement>(null);
  const isCovered = !!(chosen || work || mockGoal || certificate);
  useEffect(() => {
    if (page.current) page.current.inert = isCovered;
  }, [isCovered]);
  // While something lies on the page it stays as it was. So the needle moves when somebody can see it
  const still = useRef(state);
  if ((!isCovered && !open) || still.current.target === null) still.current = state;
  const seen = still.current;

  if (isNew) return <Welcome onSave={saveGoal} />;

  const { news } = state.progress;
  const go = (next: Tab) => {
    if (next === tab) return;
    vibrate("tick");
    setTab(next);
  };
  const shared = { state, send, onReload: reload };
  return (
    <>
      <div ref={page} className="el-app" data-covered={isCovered || undefined} {...light}>
        <Rings />
        {tab === "home" ? (
          <Home state={seen} onSkill={setOpen} onMock={() => setOpen("mock")} onGoal={() => setOpen("goal")} onProfile={() => go("profile")} onStats={() => go("stats")} />
        ) : tab === "stats" ? (
          <Stats state={seen} onStart={() => go("home")} />
        ) : tab === "rating" ? (
          <Rating key={seen.progress.week.xp} state={seen} send={send} onStart={() => go("home")} onRules={() => setOpen("rules")} onInvite={invite} />
        ) : (
          <Profile state={seen} onSheet={setOpen} onTab={go} onReminds={(reminds) => void saveReminds(reminds)} />
        )}
        <nav className="el-glass el-tabs">
          <i aria-hidden style={vars({ "--at": TABS.indexOf(tab) })} />
          {TABS.map((name) => (
            <button key={name} type="button" onClick={() => go(name)} aria-current={name === tab ? "page" : undefined}>
              <Icon name={name} size={25} />
              {T.tabs[name]}
            </button>
          ))}
        </nav>
        {open && (
          <Sheet key={open} label={isSkill(open) ? NAMES[open] : T.sheets[open]} onClose={() => setOpen(null)}>
            {isSkill(open) ? (
              <Practice skill={open} state={state} onChoose={setChosen} onWork={setWork} onPremium={() => setOpen("premium")} />
            ) : open === "goal" ? (
              <>
                <h2>{T.goal.title}</h2>
                <GoalForm target={state.target} examDay={state.examDay} button={T.goal.save} onSave={saveGoal} />
              </>
            ) : open === "mock" ? (
              <Mock {...shared} onStart={setMockGoal} onInvite={invite} onPremium={() => setOpen("premium")} onCertificate={setCertificate} onSample={showSample} />
            ) : open === "premium" ? (
              <PremiumSheet {...shared} />
            ) : open === "freeze" ? (
              <FreezeSheet {...shared} />
            ) : open === "certificates" ? (
              <CertificatesSheet certificates={state.certificates} onOpen={setCertificate} onSample={showSample} />
            ) : open === "rules" ? (
              <RulesSheet onClose={() => setOpen(null)} />
            ) : (
              <HelpSheet link={state.link} />
            )}
          </Sheet>
        )}
      </div>
      {chosen?.kind === "paper" && <PaperPlayer paper={chosen.paper} send={send} onResult={addResult} onClose={() => setChosen(null)} />}
      {chosen?.kind === "writing" && <WritingDesk task={chosen.task} send={send} onWork={showWork} onClose={() => setChosen(null)} />}
      {chosen?.kind === "talk" && <TalkPlayer talk={chosen.talk} send={send} onWork={showWork} onClose={() => setChosen(null)} />}
      {work && <Work work={work} send={send} onBack={() => setWork(null)} />}
      {certificate && <CertificateScreen certificate={certificate} link={state.link} send={send} onClose={() => setCertificate(null)} />}
      {news && !isCovered && !open && (
        <Promotion
          {...news}
          onClose={() => {
            setState((now) => ({ ...now, progress: { ...now.progress, news: null } }));
            setTab("rating");
            void send("/api/ielts/league", "POST").catch(() => {});
          }}
        />
      )}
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
