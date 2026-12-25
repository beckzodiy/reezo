// Shows the movements of Bo'ta on a canvas, one picture after another

import { getPlace, INFO, PER_SECOND, ROOM, THEN, type Move } from "./moves";
import { openSheet, wantsStills, type Sheet } from "./sheets";

/** Milliseconds from one picture to the next */
const STEP = 1000 / PER_SECOND;
/** If the phone is busy, the movement waits for it and does not jump further than this */
const LONGEST_JUMP = 4;

export interface Stage {
  /** Starts a movement as soon as it is loaded. Until then the one before goes on */
  perform(move: Move): void;
  leave(): void;
}

/**
 * Lets Bo'ta move on a canvas. `onStart` is called when a movement begins, with false if its film can't be shown,
 * and `onEnd` when it is over for the first time.
 */
export function createStage(canvas: HTMLCanvasElement, onStart: (isFilm: boolean) => void, onEnd: () => void): Stage {
  const pen = canvas.getContext("2d");
  /** `shown` counts the pictures of all rounds */
  let show: { sheet: Sheet; startedAt: number; shown: number; rounds: number } | null = null;
  /** What follows it without a break */
  let next: Sheet | null = null;
  let requests = 0; // only the newest one counts
  let frame = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  // Nothing is loaded before Bo'ta comes into sight, and nothing is drawn while nobody can see it
  let isSeen = false;
  let onSeen: (() => void) | null = null;
  const observer = new IntersectionObserver(
    (entries) => {
      isSeen = entries[entries.length - 1].isIntersecting;
      if (!isSeen) return;
      onSeen?.();
      onSeen = null;
    },
    { rootMargin: "150px" }
  );
  observer.observe(canvas.parentElement ?? canvas);

  const draw = ({ move, image }: Sheet, number: number) => {
    const { size, columns, chosen } = INFO[move];
    // If this one is not on the sheet, the last one before it is
    const place = chosen ? chosen.reduce((last, first, i) => (first <= number ? i : last), 0) : number;
    const width = image.width / columns;
    const height = (width * size[1]) / size[0];
    const [left, top] = [(place % columns) * width, Math.floor(place / columns) * height];
    pen?.clearRect(0, 0, canvas.width, canvas.height);
    pen?.drawImage(image, left, top, width, height, 0, 0, canvas.width, canvas.height);
  };

  const begin = (sheet: Sheet, startedAt: number) => {
    const { move, image } = sheet;
    show?.sheet.close();
    next?.close();
    next = null;
    // As many pixels as the screen has there. The browser would make a larger canvas smaller in an ugly way
    const { size, columns, box } = INFO[move];
    const width = image.width / columns;
    const wanted = ((canvas.parentElement?.clientWidth ?? 0) * window.devicePixelRatio * box[2]) / ROOM.width;
    canvas.width = Math.ceil(Math.min(width, wanted || width));
    canvas.height = Math.ceil((canvas.width * size[1]) / size[0]);
    if (pen) pen.imageSmoothingQuality = "high";
    Object.assign(canvas.style, getPlace(move));
    draw(sheet, 0);

    const current = { sheet, startedAt, shown: 0, rounds: 0 };
    show = current;
    const then = THEN[move];
    if (then)
      openSheet(then).then(
        (it) => (show === current ? (next = it) : it.close()),
        () => {} // then this one repeats itself
      );
    frame ||= requestAnimationFrame(tick);
  };

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (!show) return;
    const { sheet, shown } = show;
    let number = Math.floor((now - show.startedAt) / STEP);
    const furthest = isSeen ? shown + LONGEST_JUMP : shown;
    if (number > furthest) {
      number = furthest;
      show.startedAt = now - number * STEP;
    }
    if (number <= shown) return;
    show.shown = number;
    const { count } = INFO[sheet.move];
    if (number >= (show.rounds + 1) * count) {
      show.rounds++;
      if (show.rounds === 1) onEnd();
      if (next) {
        const follower = next;
        next = null;
        return begin(follower, now);
      }
    }
    draw(sheet, number % count);
  }

  const start = async (move: Move) => {
    const request = ++requests;
    clearTimeout(timer);
    try {
      if (wantsStills()) throw new Error("No films");
      const sheet = await openSheet(move);
      if (request !== requests) return sheet.close();
      begin(sheet, performance.now());
      onStart(true);
    } catch {
      if (request !== requests) return;
      onStart(false);
      timer = setTimeout(onEnd, INFO[move].count * STEP);
    }
  };

  return {
    perform: (move) => {
      onSeen = isSeen ? null : () => void start(move);
      if (isSeen) void start(move);
    },
    leave: () => {
      requests++;
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      show?.sheet.close();
      next?.close();
      show = next = null;
    },
  };
}
