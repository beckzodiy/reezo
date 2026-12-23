import { ChevronRight } from "lucide-react";
import Avatar from "@/components/Avatar";
import { COURSE, COURSE_LESSONS } from "@/lib/course";
import { getCondition, isBasketFull } from "@/lib/garden";
import { describeGarden, T } from "./garden/texts";
import { HeartCount } from "./Hearts";
import { formatXp, getNextLesson } from "./progress";
import Soniya from "./Soniya";
import { Art, Bar, Ring } from "./ui";
import type { GameState, HeartState, TgLesson, TgUser, View } from "./types";

const COMING_SOON = [
  { picture: "reading", title: "Reading", subtitle: "Matnlar" },
  { picture: "listening", title: "Listening", subtitle: "Audio" },
  { picture: "writing", title: "Writing", subtitle: "Essay" },
  { picture: "speaking", title: "Speaking", subtitle: "Gapirish" },
  { picture: "exam", title: "Mock Exam", subtitle: "To'liq sinov" },
];

export default function HomeView({
  user,
  game,
  hearts,
  lessons,
  onStudy,
  onShowHearts,
  onNavigate,
}: {
  user: TgUser;
  game: GameState;
  hearts: HeartState;
  lessons: TgLesson[];
  /** Opens the next lesson */
  onStudy: () => void;
  onShowHearts: () => void;
  onNavigate: (view: View) => void;
}) {
  const total = COURSE_LESSONS.length + lessons.length;
  const completed = game.courseDone.length + lessons.filter((l) => l.isCompleted).length;
  const { inCourse, video } = getNextLesson(game, lessons);
  const next = inCourse ?? video;
  const unit = COURSE.findIndex((u) => u.lessons.some((l) => l.id === inCourse?.id));
  const tree = describeGarden(game.garden);
  const treeCalls = getCondition(game.garden) !== "healthy" || isBasketFull(game.garden);
  const tile = "tg-card flex flex-col items-center rounded-2xl px-1 pb-3 pt-4 text-center";

  return (
    <>
      <header className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate font-heading text-2xl font-bold">Salom, {user.name.split(" ")[0]}! 👋</h1>
          <p className="tg-hint mt-1 text-sm">
            {game.bonusClaimed ? "Bugungi bonus olindi. Davom eting!" : "Bugungi bonusingiz kutmoqda 🎁"}
          </p>
        </div>
        <button type="button" onClick={() => onNavigate("profile")} aria-label="Profil">
          <Avatar name={user.name} photoUrl={user.photoUrl} isPremium={!!game.premiumUntil} className="h-12 w-12 text-lg" />
        </button>
      </header>

      <section className="tg-card mb-4 flex items-center gap-4 rounded-3xl p-5">
        <Ring percent={Math.round((completed / total) * 100)} />
        <div className="grid flex-1 grid-cols-[auto_auto] justify-around gap-x-2 gap-y-3 font-heading text-lg font-bold leading-tight">
          <p className="text-tg-green-text">
            {completed}/{total} <Unit>dars</Unit>
          </p>
          <p>
            🔥 {game.streak} <Unit>kun ketma-ket</Unit>
          </p>
          <p>
            💎 {formatXp(game.xp)} <Unit>ball</Unit>
          </p>
          <button type="button" onClick={onShowHearts} className="text-left">
            <HeartCount hearts={hearts} /> <Unit>yurak</Unit>
          </button>
        </div>
      </section>

      <section className="tg-card mb-7 rounded-3xl p-5">
        <Soniya mood={next || treeCalls ? tree.mood : "happy"} line={treeCalls ? tree.line : undefined}>
          {treeCalls ? (
            <>
              <b className="block">{tree.title}</b> {tree.text}
            </>
          ) : next ? (
            <>
              Keyingi dars: <b>“{next.title}”</b>. Boshladikmi? 😄
            </>
          ) : (
            "Barakalla! Hamma darslarni yakunladingiz 🎉"
          )}
        </Soniya>
        <button type="button" onClick={onStudy} className="tg-button mt-5 w-full rounded-full py-3.5 font-heading font-bold">
          {next ? "Davom etish" : "Darslarni takrorlash"}
        </button>
        {treeCalls && (
          <button
            type="button"
            onClick={() => onNavigate("tree")}
            className="mt-2 w-full rounded-full border-2 border-tg-line py-3 font-heading font-bold"
          >
            {T.wallet.toTree}
          </button>
        )}
      </section>

      <h2 className="mb-3 font-heading text-lg font-bold">Mashqlar ro&apos;yxati</h2>
      <button
        type="button"
        onClick={() => onNavigate("course")}
        className="tg-card tg-press mb-4 flex w-full items-center gap-4 rounded-3xl p-4 text-left"
      >
        <Art name="course" className="h-16 w-16 flex-shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-heading font-bold">Ingliz tili kursi</span>
          <span className="tg-hint mb-2 block text-sm">
            {inCourse ? `${unit + 1}-bo'lim: ${COURSE[unit].title}` : "Kurs yakunlandi 🎉"}
          </span>
          <Bar value={game.courseDone.length} max={COURSE_LESSONS.length} />
        </span>
        <ChevronRight className="h-5 w-5 flex-shrink-0" />
      </button>
      <div className="grid grid-cols-3 gap-3">
        <button type="button" onClick={() => onNavigate("lessons")} className={`${tile} tg-press`}>
          <Art name="video" className="h-12 w-12" />
          <span className="mt-2 text-sm font-bold">Video</span>
          <span className="tg-hint text-xs">{lessons.length} ta dars</span>
        </button>
        {COMING_SOON.map((item) => (
          <div key={item.title} className={`${tile} relative`}>
            <Art name={item.picture} className="h-12 w-12" />
            <span className="mt-2 text-sm font-bold">{item.title}</span>
            <span className="tg-hint text-xs">{item.subtitle}</span>
            <span className="absolute -top-2.5 rounded-full bg-tg-gold px-2 py-0.5 text-[10px] font-bold text-tg-gold-ink">
              Tez orada
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

const Unit = ({ children }: { children: string }) => (
  <span className="tg-hint block font-sans text-xs font-medium">{children}</span>
);
