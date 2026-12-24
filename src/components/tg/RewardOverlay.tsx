"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import type { Reward } from "@/lib/rewards";
import { LINES } from "@/lib/soniya";
import { playEffect, speak, stopTalking } from "@/lib/sound";
import { useBackButton, useSwipeLock, vibrate } from "@/lib/telegramWebApp";
import Mascot from "./Mascot";
import { BUTTON, Confetti, QUIET_BUTTON, Screen } from "./player/parts";
import { Caption } from "./Soniya";
import { RewardPicture } from "./ui";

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
  useEffect(() => {
    playEffect("grow");
    vibrate("success");
    void speak("reward", { delay: 800 }); // after the effect
    return stopTalking;
  }, []);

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
                  transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.25 + i * 0.12 }}
                >
                  <RewardPicture id={reward.id} unlocked />
                  <p className={`mt-3 font-heading font-bold leading-tight ${isOne ? "text-xl" : "text-xs"}`}>{reward.name}</p>
                  {isOne && <p className="tg-hint mt-1 text-sm">{reward.goal}</p>}
                </motion.li>
              ))}
            </ul>
            <div className="relative mt-6 flex items-center gap-3">
              <Mascot mood="cheer" className="w-16 flex-shrink-0" />
              <p className="tg-bubble rounded-2xl px-4 py-2.5 text-left text-sm">
                <Caption line={LINES.reward} />
              </p>
            </div>
          </div>
        </Screen>
      </div>
    </motion.div>
  );
}
