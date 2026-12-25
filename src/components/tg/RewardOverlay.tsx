"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { vibrate } from "@/lib/haptics";
import type { Reward } from "@/lib/rewards";
import { useBackButton, useSwipeLock } from "@/lib/telegramWebApp";
import Bota from "./bota/Bota";
import Caption from "./bota/Caption";
import { BUTTON, Confetti, QUIET_BUTTON, Screen } from "./player/parts";
import { RewardPicture } from "./ui";

/** Seconds until the first picture pops up, and from one to the next */
const DELAY = 0.25;
const STEP = 0.12;

/** Congratulates on new rewards. */
export default function RewardOverlay({
  rewards,
  onShowAll,
  onClose,
}: {
  rewards: Reward[];
  onShowAll: () => void;
  onClose: () => void;
}) {
  useBackButton(onClose);
  useSwipeLock();
  // Every picture is felt when it pops up
  useEffect(() => vibrate(Object.fromEntries(rewards.map((_, i) => [(DELAY + i * STEP) * 1000 + 80, "medium"] as const))), []);

  const isOne = rewards.length === 1;
  const title = isOne ? "Yangi mukofot!" : `${rewards.length} ta yangi mukofot!`;
  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label={title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="tg-player bg-tg-page"
    >
      <div className="mx-auto flex h-full max-w-xl flex-col">
        <Screen
          footer={
            <>
              <button type="button" onClick={onClose} className={BUTTON}>
                Davom etish
              </button>
              <button type="button" onClick={onShowAll} className={QUIET_BUTTON}>
                Hamma mukofotlar
              </button>
            </>
          }
        >
          <Confetti />
          <div className="flex min-h-full flex-col items-center justify-center pt-4 text-center">
            <h1 className="relative z-10 font-heading text-2xl font-bold">{title}</h1>
            <ul className={`relative mt-6 flex w-full flex-wrap justify-center gap-x-3 gap-y-5 ${isOne ? "max-w-[min(13rem,30vh)]" : "max-w-xs"}`}>
              <li aria-hidden className="tg-rays pointer-events-none absolute left-1/2 top-1/2 -ml-[60vw] -mt-[60vw] h-[120vw] w-[120vw]" />
              {rewards.map((reward, i) => (
                <motion.li
                  key={reward.id}
                  className={`relative ${isOne ? "w-full" : "w-[calc((100%_-_1.5rem)/3)]"}`}
                  initial={{ opacity: 0, scale: 0.4, rotate: -8 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 16, delay: DELAY + i * STEP }}
                >
                  <RewardPicture id={reward.id} unlocked />
                  <p className={`mt-3 font-heading font-bold leading-tight ${isOne ? "text-xl" : "text-xs"}`}>{reward.name}</p>
                  {isOne && <p className="tg-hint mt-1 text-sm">{reward.goal}</p>}
                </motion.li>
              ))}
            </ul>
            <div className="relative mt-6 flex items-center gap-6">
              <Bota move="gift" isLoud className="w-16" />
              <p className="tg-bubble rounded-2xl px-4 py-2.5 text-left text-sm">
                <Caption id="reward" />
              </p>
            </div>
          </div>
        </Screen>
      </div>
    </motion.div>
  );
}
