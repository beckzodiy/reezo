"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { COURSE, type CourseLesson } from "@/lib/course";
import { buildExercises, checkAnswer, spokenText, type Exercise, type Verdict } from "@/lib/exercises";
import { LINES, type LineId } from "@/lib/soniya";
import { playEffect, preload, preloadLine, say, speak, stopTalking } from "@/lib/sound";
import { supports, useBackButton } from "@/lib/telegramWebApp";
import { getHealth, getStage, lessonsUntilGreen, TREE_STAGES, type Tree } from "@/lib/tree";
import ExerciseView, { SayButton } from "./ExerciseView";
import { BuyPremiumButton, HeartCount, HeartsPanel } from "./Hearts";
import Mascot, { type Mood } from "./Mascot";
import Sheet from "./Sheet";
import { Caption } from "./Soniya";
import { TreeScene } from "./TreePicture";
import { Art, Bar, Dots } from "./ui";
import type { BuyPremium, HeartState } from "./types";

const PRAISE = ["Barakalla!", "Zo'r!", "Ajoyib!", "To'g'ri!", "Qoyil!"];
const CONFETTI = ["#ffc800", "#ff6b93", "#1cb0f6", "#58cc02", "#ffa033"];
const SPRING = { type: "spring", stiffness: 420, damping: 36 } as const;

/** Soniya celebrates when this many answers in a row are right. */
const COMBOS: Record<number, { mood: Mood; line: LineId }> = {
  5: { mood: "cheer", line: "five" },
  10: { mood: "star", line: "ten" },
};
/** Where drops fall on the tree, and where it sparkles after that, in percent from the left and the top */
const SPARKS = [
  [22, 44], [32, 22], [43, 62], [50, 12], [58, 34], [67, 20], [76, 50], [38, 40],
];
const LINES_NEEDED: LineId[] = ["letsGo", "five", "ten", "done", "perfect", "noHearts", "treeGrows"];

interface Run {
  /** A wrong answer puts its exercise at the end once more */
  queue: Exercise[];
  total: number;
  /** -1 while Soniya explains the lesson */
  position: number;
  mistakes: number;
  /** Right answers since the last mistake */
  inRow: number;
}

function newRun(lesson: CourseLesson): Run {
  const queue = buildExercises(lesson);
  return { queue, total: queue.length, position: -1, mistakes: 0, inRow: 0 };
}

/** One lesson of the course: new words, exercises and the result. Covers the whole screen. */
export default function CoursePlayer({
  lesson,
  isRepeat,
  hearts,
  tree,
  onLoseHeart,
  onBuyPremium,
  onFinish,
  onClose,
}: {
  lesson: CourseLesson;
  /** Finished before, so it gives no XP and costs no hearts, but still waters the tree */
  isRepeat: boolean;
  hearts: HeartState;
  tree: Tree;
  onLoseHeart: () => void;
  onBuyPremium: BuyPremium;
  /** Saves the lesson, throws if that did not work */
  onFinish: (lessonId: string) => Promise<void>;
  onClose: () => void;
}) {
  const [run, setRun] = useState(() => newRun(lesson));
  const [answer, setAnswer] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [combo, setCombo] = useState<number | null>(null);
  const [cannotListen, setCannotListen] = useState(false);
  const [isLeaving, setLeaving] = useState(false);
  const [saving, setSaving] = useState<"no" | "yes" | "failed">("no");
  const [showsTree, setShowsTree] = useState(false);
  // How things were at the start, because both change once the lesson has been saved
  const [isNew] = useState(!isRepeat);
  const [treeBefore] = useState(tree);

  const { queue, total, position, mistakes, inRow } = run;
  const planned: Exercise | undefined = queue[position];
  const exercise: Exercise | undefined =
    cannotListen && planned?.kind === "listen" ? { ...planned, kind: "build", from: "uz" } : planned;
  const isOut = isNew && hearts.left === 0;
  const isDone = position === queue.length;
  const solved = total - (queue.length - Math.max(position, 0)) + (verdict ? 1 : 0);
  const isTreeChanged = tree.lessons !== treeBefore.lessons || tree.water !== treeBefore.water;

  const leave = () => {
    if (position < 0 || (isOut && !verdict) || isDone) onClose();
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
    LINES_NEEDED.forEach((line) => void preloadLine(line));
  }, []);
  useEffect(() => {
    new Set(queue.map(spokenText)).forEach((text) => {
      if (text) void preload(text);
    });
  }, [queue]);

  const save = async () => {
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
    if (isWrong) {
      setRun({ ...run, mistakes: mistakes + 1, inRow: 0, queue: [...queue, planned] });
      if (isNew) onLoseHeart();
    } else setRun({ ...run, inRow: inRow + 1 });
    supports("6.1")?.HapticFeedback.notificationOccurred(isWrong ? "error" : "success");
    // The more right answers in a row, the higher the notes
    playEffect(isWrong ? "wrong" : "right", isWrong ? 1 : 2 ** (Math.min(inRow, 9) / 12));
    // Only what the student has not just heard
    const isUnheard =
      exercise.kind === "gap" || exercise.kind === "type" || (exercise.kind === "build" && exercise.from === "uz");
    const text = spokenText(exercise);
    if (text && (isUnheard || isWrong)) void say(text, { delay: 350 }); // after the effect
  };

  const next = () => {
    stopTalking();
    setVerdict(null);
    setAnswer("");
    setRun({ ...run, position: position + 1 });
    if (position + 1 === queue.length) {
      playEffect("done");
      supports("6.1")?.HapticFeedback.notificationOccurred("success");
      void speak(mistakes ? "done" : "perfect", { delay: 600 });
      void save();
    } else if (isOut) {
      void speak("noHearts");
    } else if (verdict !== "wrong" && COMBOS[inRow]) {
      setCombo(inRow);
      playEffect("bells");
      supports("6.1")?.HapticFeedback.notificationOccurred("success");
      void speak(COMBOS[inRow].line, { delay: 800 }); // after the bells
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
              setRun({ ...run, position: 0 });
              void speak("letsGo");
            }}
            className={BUTTON}
          >
            Boshlash {isNew && "+50 XP"}
          </button>
        }
      >
        <Intro lesson={lesson} isNew={isNew} />
      </Screen>
    );
  else if (showsTree)
    screen = (
      <Screen
        footer={
          <button type="button" onClick={onClose} className={BUTTON}>
            Davom etish
          </button>
        }
      >
        <Growth before={treeBefore} after={tree} />
      </Screen>
    );
  else if (isDone)
    screen = (
      <Screen
        footer={
          <>
            {saving === "failed" && (
              <p role="alert" className="mb-3 text-center text-sm text-tg-red-text">
                Natija saqlanmadi. Internetni tekshirib, qayta urinib ko&apos;ring.
              </p>
            )}
            <button
              type="button"
              disabled={saving === "yes"}
              onClick={() => {
                if (saving === "failed") void save();
                else if (isTreeChanged) setShowsTree(true);
                else onClose();
              }}
              className={BUTTON}
            >
              {saving === "yes" ? <Dots /> : saving === "failed" ? "Qayta urinish" : "Davom etish"}
            </button>
            {saving === "failed" && (
              <button type="button" onClick={onClose} className={QUIET_BUTTON}>
                Chiqish
              </button>
            )}
          </>
        }
      >
        <Result lesson={lesson} isNew={isNew} total={total} mistakes={mistakes} />
      </Screen>
    );
  else if (combo)
    screen = (
      <Screen
        footer={
          <button
            type="button"
            onClick={() => {
              stopTalking();
              setCombo(null);
            }}
            className={BUTTON}
          >
            Davom etish
          </button>
        }
      >
        <Confetti />
        <Message
          picture={<Mascot mood={COMBOS[combo].mood} className={PICTURE} />}
          title={`${combo} ta ketma-ket! 🔥`}
          text={<Caption line={LINES[COMBOS[combo].line]} />}
        />
      </Screen>
    );
  else if (isOut && !verdict)
    // Goes on by itself as soon as a heart is back or Premium has been bought
    screen = (
      <Screen
        footer={
          <>
            <BuyPremiumButton label="Cheksiz yurak" onBuy={onBuyPremium} />
            <button type="button" onClick={onClose} className={QUIET_BUTTON}>
              Chiqish
            </button>
          </>
        }
      >
        <div className="flex min-h-full flex-col justify-center text-center">
          <HeartsPanel hearts={hearts} />
        </div>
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
            {position >= total && <p className="mb-2 text-sm font-bold text-tg-gold-text">🔁 Xatoni tuzatamiz</p>}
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
    <>
      <main className="tg-player mx-auto flex max-w-xl flex-col">
        <header className="flex h-14 flex-shrink-0 items-center gap-2 px-3">
          {!isDone && (
            <button type="button" onClick={leave} aria-label="Darsdan chiqish" className="tg-press flex h-11 w-11 flex-shrink-0 items-center justify-center">
              <X className="h-6 w-6" />
            </button>
          )}
          {exercise && !(isOut && !verdict) && (
            <>
              <div className="relative flex-1">
                {inRow >= 3 && (
                  <p key={inRow} className="tg-pop absolute bottom-full left-1 pb-0.5 text-xs font-bold leading-none text-tg-gold-text">
                    {inRow} ta ketma-ket 🔥
                  </p>
                )}
                <div role="progressbar" aria-label="Dars" aria-valuemin={0} aria-valuemax={total} aria-valuenow={solved}>
                  <Bar value={solved} max={total} />
                </div>
              </div>
              <div className="flex min-w-[2rem] justify-end pl-1 pr-1">{isNew && <HeartCount hearts={hearts} />}</div>
            </>
          )}
        </header>
        {screen}
      </main>
      {isLeaving && (
        <Sheet label="Darsdan chiqasizmi?" onClose={() => setLeaving(false)}>
          <Mascot mood="sad" className="mx-auto w-24" />
          <h2 className="mt-3 font-heading text-xl font-bold">Darsdan chiqasizmi?</h2>
          <p className="mb-5 mt-1">Bu darsdagi natijangiz saqlanmaydi.</p>
          <button type="button" onClick={() => setLeaving(false)} className={BUTTON}>
            Darsda qolish
          </button>
          <button type="button" onClick={onClose} className={QUIET_BUTTON}>
            Chiqish
          </button>
        </Sheet>
      )}
    </>
  );
}

const BUTTON = "tg-button w-full rounded-full py-3.5 font-heading font-bold";
const QUIET_BUTTON = "mt-2 w-full rounded-full py-3 font-heading font-bold";
const PICTURE = "w-[min(13rem,26vh)]";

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

function Intro({ lesson, isNew }: { lesson: CourseLesson; isNew: boolean }) {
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
      {!isNew && (
        <p className="mb-4 rounded-2xl bg-tg-blue-tint p-4 text-sm font-semibold text-tg-blue-text">
          💧 Takrorlashda yurak ketmaydi. Daraxtingiz esa suv ichadi!
        </p>
      )}
      <p className="tg-card mb-4 rounded-2xl p-4 leading-relaxed">
        {parts.map((part, i) =>
          i % 2 ? (
            <b key={i} className="text-tg-blue-text">
              {part}
            </b>
          ) : (
            part
          )
        )}
      </p>
      <section className="tg-card rounded-2xl px-4 py-3">
        <h2 className="font-heading font-bold">Yangi so&apos;zlar</h2>
        <ul className="divide-y-2 divide-tg-line">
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
  // In the others she is already on the screen, beside her speech bubble
  const showsSoniya = isSentence || exercise.kind === "picture" || exercise.kind === "pairs";
  return (
    <motion.div
      initial={{ y: "110%" }}
      animate={{ y: 0 }}
      transition={SPRING}
      data-state={isWrong ? "wrong" : "right"}
      className="tg-feedback tg-player-footer absolute inset-x-0 bottom-0 z-10 rounded-t-3xl px-5 pt-5"
    >
      {showsSoniya && <Mascot mood={isWrong ? "sad" : "happy"} className="absolute -top-10 right-5 w-20" />}
      <div role="status" className={showsSoniya ? "min-h-[2rem] pr-24" : ""}>
        <p className="font-heading text-xl font-bold">{isWrong ? "To'g'ri javob:" : praise}</p>
        {verdict === "typo" && <p className="mt-1">Yozilishiga e&apos;tibor bering:</p>}
        {(isWrong || verdict === "typo" || exercise.kind === "listen") && (
          <p className="mt-1 text-lg font-bold text-tg-text">{solution}</p>
        )}
        {exercise.kind === "listen" && <p className="mt-0.5">{exercise.sentence.uz}</p>}
      </div>
      <button
        ref={buttonRef}
        type="submit"
        className="tg-button mt-4 w-full rounded-full py-3.5 font-heading font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-tg-text"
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
  text: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center pt-6 text-center">
      {picture}
      <h1 className="mt-6 font-heading text-2xl font-bold">{title}</h1>
      <p className="mt-2 max-w-xs">{text}</p>
      {children}
    </div>
  );
}

function Confetti() {
  return (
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
  );
}

function Result({ lesson, isNew, total, mistakes }: { lesson: CourseLesson; isNew: boolean; total: number; mistakes: number }) {
  const unit = COURSE.findIndex((u) => u.lessons.includes(lesson));
  const stats = [
    { icon: "🎯", value: `${Math.round((total / (total + mistakes)) * 100)}%`, label: "Aniqlik" },
    ...(isNew ? [{ icon: "💎", value: "+50", label: "XP" }] : []),
  ];
  return (
    <>
      <Confetti />
      <Message
        picture={
          <div className="relative">
            <Mascot mood="dance" className={PICTURE} />
            {lesson.isReview && <Art name="trophy" className="absolute -right-14 bottom-0 w-20" />}
          </div>
        }
        title={lesson.isReview ? `${unit + 1}-bo'lim yakunlandi!` : "Dars yakunlandi!"}
        text={<Caption line={LINES[mistakes ? "done" : "perfect"]} />}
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

/** Waters the tree as it was, and a moment later shows what the lesson has done for it. */
function Growth({ before, after }: { before: Tree; after: Tree }) {
  const [tree, setTree] = useState(before);
  const hasGrown = tree === after;
  const stage = getStage(after);
  const isAlive = getHealth(before) === "dead";
  const line: LineId = isAlive ? "treeLives" : after.lessons > before.lessons ? "treeGrows" : "treeHappy";
  const next = TREE_STAGES[stage + 1];
  const missing = lessonsUntilGreen(after);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTree(after);
      playEffect("grow");
      supports("6.1")?.HapticFeedback.notificationOccurred("success");
      void speak(line, { delay: 900 });
    }, 1300);
    return () => clearTimeout(timer);
  }, [after, line]);

  return (
    <Message
      picture={
        <div className="relative w-[min(20rem,48vh)] max-w-full">
          <div className={hasGrown ? "tg-grown" : ""}>
            <TreeScene tree={tree}>
              {SPARKS.map(([left, top], i) => (
                <i
                  key={`${i} ${hasGrown}`}
                  aria-hidden
                  className={hasGrown ? "tg-spark" : "tg-drop"}
                  style={{ left: `${left}%`, top: hasGrown ? `${top}%` : 0, animationDelay: `${(i * 0.37) % 0.6}s` }}
                />
              ))}
            </TreeScene>
          </div>
          <Mascot mood={hasGrown ? "happy" : "hello"} key={String(hasGrown)} className="absolute -bottom-3 -right-2 w-20" />
        </div>
      }
      title={
        isAlive
          ? "Daraxtingiz tirildi!"
          : stage > getStage(before)
            ? `Yangi bosqich: ${TREE_STAGES[stage].name}!`
            : after.lessons > before.lessons
              ? "Daraxtingiz o'sdi!"
              : "Daraxtingiz suv ichdi!"
      }
      text={<Caption line={LINES[line]} />}
    >
      <p className="mt-4 rounded-full bg-tg-green-tint px-4 py-2 text-sm font-bold text-tg-green-text">
        {missing
          ? `Yana ${missing} ta dars va u yam-yashil bo'ladi`
          : next
            ? `Keyingi bosqichga ${next.from - after.lessons} ta dars`
            : "Endi har bir dars bitta olma beradi 🍎"}
      </p>
    </Message>
  );
}
