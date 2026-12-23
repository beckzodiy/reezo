import type { ReactNode } from "react";
import type { LineId } from "@/lib/soniya";
import { getHealth, getStage, TREE_STAGES, type Tree } from "@/lib/tree";
import type { Mood } from "./Mascot";

// Where flowers and apples hang on the big tree, in percent from the left and the top
const SPOTS = [
  [51, 39], [41, 38], [67, 38], [73, 25], [51, 25], [57, 51], [63, 19],
  [31, 24], [34, 46], [47, 15], [58, 32], [29, 36], [77, 35], [43, 50],
];

// How big each picture is drawn at the first and at the last lesson of its stage. The trees in the
// pictures differ in height, and with these numbers every lesson makes the tree taller.
const SCALES = {
  seed: [0.7, 0.7],
  sprout: [0.5, 0.58],
  sapling: [0.66, 0.82],
  young: [0.79, 0.96],
  big: [0.84, 1],
};

/** How the tree is doing, and what Soniya says about it */
export function describeTree(tree: Tree): { title: string; text: string; mood: Mood; line: LineId } {
  if (tree.lessons === 0)
    return {
      title: "Bu sizning urug'ingiz",
      text: "Birinchi darsni qiling, u unib chiqadi!",
      mood: "hello",
      line: "letsGo",
    };
  switch (getHealth(tree)) {
    case "green":
      return {
        title: "Daraxtingiz sog'lom!",
        text: "Har bir dars uni sug'oradi va o'stiradi.",
        mood: "happy",
        line: "treeGrows",
      };
    case "yellow":
      return {
        title: "Daraxtingiz chanqadi",
        text: "Bugun dars qiling, aks holda u quriy boshlaydi.",
        mood: "sad",
        line: "treeThirsty",
      };
    case "brown":
      return {
        title: "Daraxtingiz quriyapti!",
        text: "Hoziroq dars qiling va uni qutqaring.",
        mood: "sad",
        line: "treeThirsty",
      };
    case "dead":
      return {
        title: "Daraxtingiz qurib qoldi",
        text: "Xafa bo'lmang: uchta dars uni yana yam-yashil qiladi.",
        mood: "cry",
        line: "treeDead",
      };
  }
}

/** The tree of life. Its size comes from the finished lessons, and its leaves from the water. */
export default function TreePicture({ tree, className = "" }: { tree: Tree; className?: string }) {
  const stage = getStage(tree);
  const health = getHealth(tree);
  const { picture, from } = TREE_STAGES[stage];

  // Every lesson can be seen: the tree gets bigger, then it blooms, then it bears fruit
  const [first, last] = SCALES[picture];
  const steps = stage < 5 ? TREE_STAGES[stage + 1].from - from - 1 : 0;
  const scale = stage < 5 ? first + (steps && ((last - first) * (tree.lessons - from)) / steps) : last;
  const flowers = stage >= 5 ? Math.min(SPOTS.length, (tree.lessons - TREE_STAGES[5].from + 1) * 2) : 0;
  const apples = Math.max(0, tree.lessons - TREE_STAGES[6].from + 1);
  const shown = health === "green" ? flowers : health === "yellow" ? Math.ceil(flowers / 2) : 0;

  return (
    <div className={`relative aspect-square ${className}`}>
      <div
        className="tg-tree h-full w-full"
        // Another stage or state is a new picture, which grows out of the ground
        key={`${picture} ${health}`}
        style={{ transform: `scale(${scale})` }}
      >
        <div className={`h-full w-full ${health === "green" || health === "yellow" ? "tg-sway" : ""}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/tg/tree/${picture}-${health}.svg`} alt="" className="h-full w-full" />
          {SPOTS.slice(0, shown).map(([left, top], i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={`/tg/tree/${i < apples ? "apple" : "flower"}.svg`}
              alt=""
              className="tg-pop absolute w-[8.5%]"
              style={{ left: `${left - 4}%`, top: `${top - 4}%`, animationDelay: `${i * 0.05}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** The tree on its hill. The weather and the grass change with the tree. */
export function TreeScene({ tree, children }: { tree: Tree; children?: ReactNode }) {
  const health = getHealth(tree);
  const falling = health === "yellow" ? 3 : health === "brown" ? 6 : 0;
  return (
    <div className="tg-scene relative overflow-hidden rounded-3xl" data-health={health}>
      <svg aria-hidden viewBox="0 0 360 330" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <circle className="tg-scene-sun" cx="306" cy="92" r="24" />
        <g className="tg-scene-cloud">
          <path d="M34 132a16 16 0 0 1 3-32 24 24 0 0 1 45-5 19 19 0 0 1 9 37z" />
          <path d="M268 160a12 12 0 0 1 2-24 18 18 0 0 1 34-4 14 14 0 0 1 7 28z" />
        </g>
        <path className="tg-scene-back" d="M0 292c40-34 96-40 150-22 70 24 130-20 210-10v80H0z" />
        <path className="tg-scene-hill" d="M0 306c60-26 120-34 180-34s120 8 180 34v40H0z" />
      </svg>
      <TreePicture tree={tree} className="mx-auto mt-10 w-[86%] max-w-[22rem]" />
      {Array.from({ length: falling }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className="tg-leaf"
          style={{ left: `${24 + ((i * 37) % 54)}%`, top: `${34 + ((i * 11) % 16)}%`, animationDelay: `${i * -0.9}s` }}
        />
      ))}
      {children}
    </div>
  );
}
