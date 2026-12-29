"use client";

import { useState, type ReactNode } from "react";
import { CATEGORIES, type Category } from "@/lib/collectibles";
import { C, CATEGORY_NAMES } from "./texts";

/** A grid with three columns. If there are things of several kinds, buttons above it show only one kind. */
export default function Shelf<T>({
  things,
  getCategory,
  getKey,
  children,
}: {
  things: readonly T[];
  getCategory: (thing: T) => Category;
  getKey: (thing: T) => string;
  children: (thing: T) => ReactNode;
}) {
  const [chosen, setChosen] = useState<Category | "all">("all");
  const kinds = CATEGORIES.filter((c) => things.some((thing) => getCategory(thing) === c));
  // The last thing of the chosen kind can be gone
  const category = kinds.length > 1 && kinds.some((c) => c === chosen) ? chosen : "all";
  return (
    <>
      {kinds.length > 1 && (
        <div role="group" aria-label={C.kinds} className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
          {(["all", ...kinds] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setChosen(c)}
              className={`flex-shrink-0 rounded-full px-4 py-2.5 text-sm font-bold ${
                category === c ? "bg-tg-main text-tg-main-ink" : "tg-hint bg-tg-soft"
              }`}
            >
              {c === "all" ? C.all : CATEGORY_NAMES[c]}
            </button>
          ))}
        </div>
      )}
      <ul key={category} className="grid grid-cols-3 gap-2.5">
        {things
          .filter((thing) => category === "all" || getCategory(thing) === category)
          .map((thing) => (
            <li key={getKey(thing)} className="min-w-0">
              {children(thing)}
            </li>
          ))}
      </ul>
    </>
  );
}
