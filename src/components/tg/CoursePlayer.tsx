"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Heart, X } from "lucide-react";
import { COURSE, type CourseLesson } from "@/lib/course";
import { buildExercises, checkAnswer, spokenText, type Exercise, type Verdict } from "@/lib/exercises";
import { playEffect, preload, say, stopTalking, unlockSound } from "@/lib/sound";
import { supports, useBackButton } from "@/lib/telegramWebApp";
import ExerciseView, { SayButton } from "./ExerciseView";
import Glass from "./Glass";
import Mascot from "./Mascot";
import { Art, Bar, Dots } from "./ui";

const HEARTS = 5;
const PRAISE = ["Barakalla!", "Zo'r!", "Ajoyib!", "To'g'ri!", "Qoyil!"];
const CONFETTI = ["#ffd76a", "#ff7d9c", "#6fd6ff", "#b295ff", "#8fe37a"];
const SPRING = { type: "spring", stiffness: 420, damping: 36 } as const;

interface Run {
  /** A wrong answer puts its exercise at the end once more */
  queue: Exercise[];
  total: number;
  /** -1 while Soniya explains the lesson */
  position: number;
  mistakes: number;
}

function newRun(lesson: CourseLesson, position: number): Run {
  const queue = buildExercises(lesson);
  return { queue, total: queue.length, position, mistakes: 0 };
}

/** One lesson of the course: new words, exercises and the result. Covers the whole screen. */
export default function CoursePlayer({
  lesson,
  isRepeat,
  onFinish,
  onClose,
}: {
  lesson: CourseLesson;
  /** Finished before, so it gives no XP */
  isRepeat: boolean;
  /** Saves the lesson, throws if that did not work */
  onFinish: (lessonId: string) => Promise<void>;
  onClose: () => void;
}) {
  const [run, setRun] = useState(() => newRun(lesson, -1));
  const [answer, setAnswer] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [cannotListen, setCannotListen] = useState(false);
  const [isLeaving, setLeaving] = useState(false);
  const [saving, setSaving] = useState<"no" | "yes" | "failed">("no");
  const [givesXp] = useState(!isRepeat); // stays true after the lesson has been saved

  const { queue, total, position, mistakes } = run;
  const hearts = HEARTS - mistakes;
  const planned: Exercise | undefined = queue[position];
  const exercise: Exercise | undefined =
    cannotListen && planned?.kind === "listen" ? { ...planned, kind: "build", from: "uz" } : planned;
  const isLost = hearts === 0 && !verdict;
  const isDone = position === queue.length;
  const solved = total - (queue.length - Math.max(position, 0)) + (verdict ? 1 : 0);

  const leave = () => {
    if (position < 0 || isLost || isDone) onClose();
    else setLeaving((leaving) => !leaving);
  };
  useBackButton(saving === "yes" ? null : leave);

  useEffect(() => {
    // Otherwise a swipe down closes the whole app in the middle of a lesson
    supports("7.7")?.disableVerticalSwipes();
    return () => {
      supports("7.7")?.enableVerticalSwipes();
      stopTalking();
    };
  }, []);

  useEffect(() => {
    new Set(queue.map(spokenText)).forEach((text) => {
      if (text) void preload(text);
    });
  }, [queue]);

  const save = async () => {
    if (!givesXp) return;
    setSaving("yes");
    try {
      await onFinish(lesson.id);
      setSaving("no");
    } catch {
      setSaving("failed");
    }
  };

  const check = (given: string) => {
    if (!planned || !exercise) return;
    const result = checkAnswer(exercise, given);
    const isWrong = result === "wrong";
    setVerdict(result);
    if (isWrong) setRun({ ...run, mistakes: mistakes + 1, queue: [...queue, planned] });
    supports("6.1")?.HapticFeedback.notificationOccurred(isWrong ? "error" : "success");
    playEffect(isWrong ? "wrong" : "right");
    // Only what the student has not just heard
    const isNew = exercise.kind === "gap" || exercise.kind === "type" || (exercise.kind === "build" && exercise.from === "uz");
    const text = spokenText(exercise);
    if (text && (isNew || isWrong)) void say(text, { delay: 350 }); // after the effect
  };

  const next = () => {
    stopTalking();
    setVerdict(null);
    setAnswer("");
    if (hearts === 0) return;
    setRun({ ...run, position: position + 1 });
    if (position + 1 === queue.length) {
      playEffect("done");
      supports("6.1")?.HapticFeedback.notificationOccurred("success");
      void save();
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (verdict) next();
    else if (answer.trim()) check(answer);
  };

  let screen: ReactNode;
  if (position < 0)
    screen = (
      <Screen
        footer={
          <button
            type="button"
            onClick={() => {
              unlockSound();
              setRun({ ...run, position: 0 });
            }}
            className={BUTTON}
          >
            Boshlash {givesXp && "+50 XP"}
          </button>
        }
      >
        <Intro lesson={lesson} />
      </Screen>
    );
  else if (isLost)
    screen = (
      <Screen
        footer={
          <>
            <button type="button" onClick={() => setRun(newRun(lesson, 0))} className={BUTTON}>
              Qaytadan boshlash
            </button>
            <button type="button" onClick={onClose} className={QUIET_BUTTON}>
              Chiqish
            </button>
          </>
        }
      >
        <Message
          picture={<Mascot mood="sad" className={PICTURE} />}
          title="Yuraklar tugadi"
          text="Hechqisi yo'q, xatolar ham o'rgatadi. Yana bir urinib ko'ramizmi?"
        />
      </Screen>
    );
  else if (isDone)
    screen = (
      <Screen
        footer={
          <>
            {saving === "failed" && (
              <p role="alert" className="mb-3 text-center text-sm text-[#ffb3c6]">
                Natija saqlanmadi. Internetni tekshirib, qayta urinib ko&apos;ring.
              </p>
            )}
            <button
              type="button"
              disabled={saving === "yes"}
              onClick={saving === "failed" ? save : onClose}
              className={BUTTON}
            >
              {saving === "yes" ? <Dots /> : saving === "failed" ? "Qayta urinish" : "Davom etish"}
            </button>
          </>
        }
      >
        <Result lesson={lesson} givesXp={givesXp} accuracy={Math.round((total / (total + mistakes)) * 100)} />
      </Screen>
    );
  else if (exercise)
    screen = (
      <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
        <Screen
          footer={
            <button type="submit" disabled={!answer.trim() || verdict !== null} className={`${BUTTON} ${exercise.kind === "pairs" ? "invisible" : ""}`}>
              Tekshirish
            </button>
          }
        >
          <motion.div key={position} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={SPRING}>
            {position >= total && <p className="mb-2 text-sm font-bold text-[#ffd76a]">🔁 Xatoni tuzatamiz</p>}
            <ExerciseView
              exercise={exercise}
              answer={answer}
              onAnswer={(given) => {
                setAnswer(given);
                if (exercise.kind === "pairs") check(given); // only ends when everything matches
              }}
              verdict={verdict}
              onCannotListen={() => {
                stopTalking();
                setAnswer("");
                setCannotListen(true);
              }}
            />
          </motion.div>
        </Screen>
        {verdict && <Feedback exercise={exercise} verdict={verdict} praise={PRAISE[position % PRAISE.length]} />}
      </form>
    );

  return (
    <MotionConfig reducedMotion="user">
      <main className="tg-player mx-auto flex max-w-xl flex-col">
        <header className="flex h-14 flex-shrink-0 items-center gap-2 px-3">
          {!isDone && (
            <button type="button" onClick={leave} aria-label="Darsdan chiqish" className="tg-press flex h-11 w-11 flex-shrink-0 items-center justify-center">
              <X className="h-6 w-6" />
            </button>
          )}
          {exercise && !isLost && (
            <>
              <div role="progressbar" aria-label="Dars" aria-valuemin={0} aria-valuemax={total} aria-valuenow={solved} className="flex-1">
                <Bar value={solved} max={total} />
              </div>
              <p aria-label={`${hearts} ta yurak`} className="flex w-14 items-center justify-end gap-1.5 pr-1 font-heading font-bold">
                <Heart key={hearts} className="tg-pop h-6 w-6 text-[#ff5f86]" fill="currentColor" /> {hearts}
              </p>
            </>
          )}
        </header>
        {screen}
      </main>
      {isLeaving && <LeaveSheet onStay={() => setLeaving(false)} onLeave={onClose} />}
    </MotionConfig>
  );
}

const BUTTON =
  "tg-button tg-press w-full rounded-full py-3.5 font-heading font-bold disabled:opacity-45 disabled:shadow-none";
const QUIET_BUTTON = "tg-press mt-2 w-full rounded-full py-3 font-heading font-bold";
const PICTURE = "w-[min(11rem,24vh)]";

function Screen({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  return (
    <>
      <motion.div layoutScroll className="tg-player-content min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-6 pt-2">
        {children}
      </motion.div>
      <div className="tg-player-footer flex-shrink-0 px-4 pt-3">{footer}</div>
    </>
  );
}

function Intro({ lesson }: { lesson: CourseLesson }) {
  const unit = COURSE.findIndex((u) => u.lessons.includes(lesson));
  const number = COURSE[unit].lessons.indexOf(lesson) + 1;
  if (lesson.isReview)
    return <Message picture={<Art name="trophy" className={PICTURE} />} title={`${unit + 1}-${lesson.title.toLowerCase()}`} text={lesson.tip} />;

  // English stands in quotation marks
  const parts = lesson.tip.split(/“([^”]+)”/);
  return (
    <>
      <div className="mb-5 flex items-center gap-4">
        <Mascot className="w-24 flex-shrink-0" />
        <div>
          <p className="tg-hint text-sm font-semibold">
            {unit + 1}-bo&apos;lim · {number}-dars
          </p>
          <h1 className="font-heading text-2xl font-bold leading-tight">{lesson.title}</h1>
        </div>
      </div>
      <p className="tg-card mb-4 rounded-2xl p-4 leading-relaxed">
        {parts.map((part, i) =>
          i % 2 ? (
            <b key={i} className="text-[#ffd76a]">
              {part}
            </b>
          ) : (
            part
          )
        )}
      </p>
      <section className="tg-card rounded-2xl px-4 py-3">
        <h2 className="font-heading font-bold">Yangi so&apos;zlar</h2>
        <ul className="divide-y divide-white/10">
          {lesson.words.map((word) => (
            <li key={word.en} className="flex items-center gap-3 py-2">
              <span className="min-w-0 flex-1 leading-snug">
                <b>{word.en}</b>
                <span className="tg-hint block text-sm">{word.uz}</span>
              </span>
              {word.emoji && <span aria-hidden className="text-2xl">{word.emoji}</span>}
              <SayButton text={word.en} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** Slides up over the check button and says whether the answer was right. */
function Feedback({ exercise, verdict, praise }: { exercise: Exercise; verdict: Verdict; praise: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => buttonRef.current?.focus({ preventScroll: true }), []); // also closes the keyboard

  const isWrong = verdict === "wrong";
  const isSentence = exercise.kind === "gap" || exercise.kind === "listen";
  const solution = isSentence ? exercise.sentence.en : exercise.answer;
  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      transition={SPRING}
      className={`tg-player-footer absolute inset-x-0 bottom-0 z-10 rounded-t-3xl px-5 pt-5 ${
        isWrong ? "bg-[#5c1531]" : "bg-[#0d4a31]"
      }`}
    >
      <div role="status" className={isWrong ? "text-[#ffc2d1]" : "text-[#a5f3c4]"}>
        <p className="font-heading text-xl font-bold">{isWrong ? "To'g'ri javob:" : praise}</p>
        {verdict === "typo" && <p className="mt-1">Yozilishiga e&apos;tibor bering:</p>}
        {(isWrong || verdict === "typo" || exercise.kind === "listen") && (
          <p className="mt-1 text-lg font-bold text-white">{solution}</p>
        )}
        {exercise.kind === "listen" && <p className="mt-0.5">{exercise.sentence.uz}</p>}
      </div>
      <button
        ref={buttonRef}
        type="submit"
        className={`tg-press mt-4 w-full rounded-full py-3.5 font-heading font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
          isWrong ? "bg-[#ff9db5] text-[#43091f]" : "bg-[#6ee7a0] text-[#06301d]"
        }`}
      >
        Davom etish
      </button>
    </motion.div>
  );
}

function Message({
  picture,
  title,
  text,
  children,
}: {
  picture: ReactNode;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center text-center">
      {picture}
      <h1 className="mt-6 font-heading text-2xl font-bold">{title}</h1>
      <p className="tg-hint mt-2 max-w-xs">{text}</p>
      {children}
    </div>
  );
}

function Result({ lesson, givesXp, accuracy }: { lesson: CourseLesson; givesXp: boolean; accuracy: number }) {
  const unit = COURSE.findIndex((u) => u.lessons.includes(lesson));
  const stats = [
    { icon: "🎯", value: `${accuracy}%`, label: "Aniqlik" },
    ...(givesXp ? [{ icon: "💎", value: "+50", label: "XP" }] : []),
  ];
  return (
    <>
      <div aria-hidden className="tg-confetti">
        {Array.from({ length: 24 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${(i * 37) % 100}%`,
              background: CONFETTI[i % CONFETTI.length],
              animationDelay: `${((i * 7) % 24) * 0.06}s`,
              animationDuration: `${1.8 + ((i * 5) % 7) * 0.2}s`,
            }}
          />
        ))}
      </div>
      <Message
        picture={lesson.isReview ? <Art name="trophy" className={PICTURE} /> : <Mascot mood="happy" className={PICTURE} />}
        title={lesson.isReview ? `${unit + 1}-bo'lim yakunlandi!` : "Dars yakunlandi!"}
        text={accuracy === 100 ? "Bironta ham xato yo'q. Qoyil!" : "Har bir dars sizni oldinga olib boradi."}
      >
        <dl className="mt-6 flex gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="tg-card tg-pop w-32 rounded-2xl py-3">
              <dt className="tg-hint text-sm">
                {stat.icon} {stat.label}
              </dt>
              <dd className="font-heading text-2xl font-bold">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </Message>
    </>
  );
}

function LeaveSheet({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  const stayRef = useRef<HTMLButtonElement>(null);
  useEffect(() => stayRef.current?.focus({ preventScroll: true }), []);
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-[#050722]/60 p-3" onClick={onStay}>
      <motion.div
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        transition={SPRING}
        role="dialog"
        aria-modal
        aria-labelledby="leave-title"
        onClick={(event) => event.stopPropagation()}
        className="mx-auto w-full max-w-md"
        style={{ paddingBottom: "var(--tg-bottom)" }}
      >
        <Glass variant="regular" className="rounded-[2rem] p-5 text-center">
          <Mascot mood="sad" className="mx-auto w-24" />
          <h2 id="leave-title" className="mt-3 font-heading text-xl font-bold">
            Darsdan chiqasizmi?
          </h2>
          <p className="mb-5 mt-1">Bu darsdagi natijangiz saqlanmaydi.</p>
          <button ref={stayRef} type="button" onClick={onStay} className={`${BUTTON} focus:outline-none`}>
            Darsda qolish
          </button>
          <button type="button" onClick={onLeave} className={QUIET_BUTTON}>
            Chiqish
          </button>
        </Glass>
      </motion.div>
    </div>
  );
}
