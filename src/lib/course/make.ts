// What the lessons are made of. Each lesson has five or six words and exactly four sentences:
// the first three words should have an emoji, and at least three sentences a gap.

export interface Word {
  en: string;
  uz: string;
  /** For exercises where the student picks the right picture */
  emoji?: string;
}

export interface Sentence {
  en: string;
  uz: string;
  /** Word to leave out in a gap exercise: the right one first, then wrong ones */
  gap?: string[];
  /** The same words in another order that is right too, in either language */
  also?: string[];
}

export interface CourseLesson {
  /** Marks the lesson as finished in the database, so it must never change */
  id: string;
  title: string;
  /** What Bo'ta explains before the exercises. English stands in “quotation marks” */
  tip: string;
  words: Word[];
  sentences: Sentence[];
  /** The test at the end of a unit, made from its other lessons */
  isReview?: boolean;
}

export interface Unit {
  /** Makes the ids of its lessons and finds its picture on the map, so it must never change. Its place in the course is another one */
  number: number;
  emoji: string;
  title: string;
  goal: string;
  lessons: CourseLesson[];
}

export const w = (en: string, uz: string, emoji?: string): Word => ({ en, uz, emoji });
export const s = (en: string, uz: string, ...gap: string[]): Sentence => ({
  en,
  uz,
  gap: gap.length ? gap : undefined,
});
export const or = (sentence: Sentence, ...also: string[]): Sentence => ({ ...sentence, also });

// Ids come from the number of the unit and the order of its lessons, so new lessons go to the end of a unit. A new unit may
// stand anywhere in the course, with the next free number
export const unit = (
  number: number,
  emoji: string,
  title: string,
  goal: string,
  lessons: Omit<CourseLesson, "id">[]
): Unit => ({
  number,
  emoji,
  title,
  goal,
  lessons: [
    ...lessons.map((lesson, i) => ({ id: `u${number}l${i + 1}`, ...lesson })),
    {
      id: `u${number}r`,
      title: "Bo'lim sinovi",
      tip: `Zo'r, “${title}” bo'limining oxiriga yetdingiz! Endi hamma so'z va gaplarni birga takrorlaymiz.`,
      words: lessons.flatMap((lesson) => lesson.words),
      sentences: lessons.flatMap((lesson) => lesson.sentences),
      isReview: true,
    },
  ],
});
