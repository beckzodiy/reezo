"use client";

import { Apple, Droplet, HeartPulse, Leaf, Sprout } from "lucide-react";
import { getStage, getStageProgress, type GardenState } from "@/lib/garden";
import Bubble from "../bota/Bubble";
import Sheet from "../Sheet";
import { describeGarden, getStageName, T } from "./texts";

const VALUES = [
  { key: "hydration", icon: Droplet, color: "var(--tg-blue)" },
  { key: "nutrition", icon: Leaf, color: "var(--tg-gold)" },
  { key: "health", icon: HeartPulse, color: "var(--tg-red)" },
  { key: "growth", icon: Sprout, color: "var(--tg-green)" },
  { key: "fruit", icon: Apple, color: "var(--tg-red)" },
] as const;

/** All numbers of the tree, and what changes them */
export default function StateSheet({ garden, onWarehouse, onClose }: { garden: GardenState; onWarehouse: () => void; onClose: () => void }) {
  const { title, text, move } = describeGarden(garden);
  const stage = getStage(garden);
  const hasFruit = stage >= 5;
  return (
    <Sheet label={T.state.title} onClose={onClose}>
      <div className="text-left">
        {/* With some room for what flies around Bo'ta */}
        <div className="pl-2 pt-2.5">
          <Bubble move={move}>
            <b className="block">{title}</b> {text}
          </Bubble>
        </div>
        <ul className="mt-4 space-y-3">
          {VALUES.map(({ key, icon: Icon, color }) => {
            const value = key === "growth" ? getStageProgress(garden) * 100 : garden[key];
            const isMissing = key === "fruit" && !hasFruit;
            return (
              <li key={key} className="flex items-center gap-3">
                <Icon className="h-5 w-5 flex-shrink-0" style={{ color }} fill="currentColor" fillOpacity={0.25} />
                <div className="min-w-0 flex-1">
                  <p className="flex justify-between text-sm font-bold">
                    <span>{T.state.values[key]}</span>
                    <span>{isMissing ? "—" : key === "growth" ? `${stage + 1} / 7` : `${Math.round(value)}%`}</span>
                  </p>
                  <div className="my-1 h-2 overflow-hidden rounded-full bg-tg-line">
                    <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${isMissing ? 0 : value}%`, background: color }} />
                  </div>
                  <p className="tg-hint text-xs leading-snug">
                    {isMissing ? T.state.noFruit : key === "growth" ? `${getStageName(garden.species, stage)}. ${T.state.hints.growth}` : T.state.hints[key]}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <button type="button" onClick={onWarehouse} className="tg-button mt-5 w-full rounded-full py-3.5 font-heading font-bold">
          {T.state.warehouse}
        </button>
        <button type="button" onClick={onClose} className="mt-1 w-full rounded-full py-3 font-heading font-bold">
          {T.close}
        </button>
      </div>
    </Sheet>
  );
}
