import { ChevronRight } from "lucide-react";
import Avatar from "@/components/Avatar";
import { COURSE, COURSE_LESSONS } from "@/lib/course";
import Mascot from "./Mascot";
import { Art, Bar, Ring } from "./ui";
import type { GameState, TgLesson, TgUser, View } from "./types";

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
  lessons,
  onOpenLesson,
  onOpenCourseLesson,
  onNavigate,
}: {
  user: TgUser;
  game: GameState;
  lessons: TgLesson[];
  onOpenLesson: (id: string) => void;
  onOpenCourseLesson: (id: string) => void;
  onNavigate: (view: View) => void;
}) {
  const total = COURSE_LESSONS.length + lessons.length;
  const completed = game.courseDone.length + lessons.filter((l) => l.isCompleted).length;
  const percent = Math.round((completed / total) * 100);
  // First the course, then the videos that are left
  const nextInCourse = COURSE_LESSONS.find((l) => !game.courseDone.includes(l.id));
  const nextVideo = lessons.find((l) => !l.isCompleted);
  const next = nextInCourse ?? nextVideo;
  const unit = COURSE.findIndex((u) => u.lessons.some((l) => l.id === nextInCourse?.id));
  const tile = "tg-card flex flex-col items-center rounded-2xl px-1 pb-3 pt-4 text-center";

  return (
    <>
      <header className="mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate font-heading text-2xl font-bold">Salom, {user.name.split(" ")[0]}! 👋</h1>
          <p className="tg-hint mt-1 text-sm">
            {game.bonusClaimed ? "Bugungi bonus olindi. Davom eting!" : "Bugungi bonusingiz kutmoqda 🎁"}
          </p>
        </div>
        <button type="button" onClick={() => onNavigate("profile")} aria-label="Profil">
          <Avatar name={user.name} photoUrl={user.photoUrl} isPremium={!!game.premiumUntil} className={`h-12 w-12 text-lg ${game.premiumUntil ? "" : "ring-2 ring-[#8b62ff]"}`} />
        </button>
      </header>

      <section className="tg-card mb-4 flex items-center gap-5 rounded-3xl p-5">
        <Ring percent={percent} />
        <div className="border-l border-white/15 pl-5">
          <p className="tg-hint text-sm">Darslar</p>
          <p className="font-heading text-lg font-bold text-cyan-300">
            {completed} / {total}
          </p>
          <p className="mt-2 font-heading text-lg font-bold">🔥 {game.streak} kun</p>
        </div>
      </section>

      <section className="tg-card mb-3 flex items-center gap-4 rounded-3xl px-5 py-4">
        <Mascot mood={next ? "hello" : "happy"} className="w-24 flex-shrink-0" />
        <div>
          <p className="font-heading font-bold">Soniya</p>
          <p className="mt-1 text-sm">
            {next ? `Keyingi dars: “${next.title}”. Boshladikmi? 😄` : "Barakalla! Hamma darslarni yakunladingiz 🎉"}
          </p>
        </div>
      </section>
      <button
        type="button"
        onClick={() => {
          if (nextInCourse) onOpenCourseLesson(nextInCourse.id);
          else if (nextVideo) onOpenLesson(nextVideo.id);
          else onNavigate("tree");
        }}
        className="tg-button mb-7 w-full rounded-full py-3.5 font-heading font-bold"
      >
        {next ? "Davom etish" : "Hayot daraxtini ko'rish"}
      </button>

      <h2 className="mb-3 font-heading text-lg font-bold">Mashqlar ro&apos;yxati</h2>
      <button
        type="button"
        onClick={() => onNavigate("course")}
        className="tg-card tg-press mb-4 flex w-full items-center gap-4 rounded-3xl p-4 text-left ring-1 ring-[#8b62ff]"
      >
        <Art name="course" className="h-16 w-16 flex-shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-heading font-bold">Ingliz tili kursi</span>
          <span className="tg-hint mb-2 block text-sm">
            {nextInCourse ? `${unit + 1}-bo'lim: ${COURSE[unit].title}` : "Kurs yakunlandi 🎉"}
          </span>
          <Bar value={game.courseDone.length} max={COURSE_LESSONS.length} />
        </span>
        <ChevronRight className="h-5 w-5 flex-shrink-0" />
      </button>
      <div className="grid grid-cols-3 gap-3">
        <button type="button" onClick={() => onNavigate("lessons")} className={`${tile} ring-1 ring-[#8b62ff]`}>
          <Art name="video" className="h-12 w-12" />
          <span className="mt-2 text-sm font-bold">Video</span>
          <span className="tg-hint text-xs">{lessons.length} ta dars</span>
        </button>
        {COMING_SOON.map((item) => (
          <div key={item.title} className={`${tile} relative`}>
            <Art name={item.picture} className="h-12 w-12" />
            <span className="mt-2 text-sm font-bold">{item.title}</span>
            <span className="tg-hint text-xs">{item.subtitle}</span>
            <span className="absolute -top-2 rounded-full bg-[#5a34e0] px-2 py-0.5 text-[10px] font-bold">Tez orada</span>
          </div>
        ))}
      </div>
    </>
  );
}
