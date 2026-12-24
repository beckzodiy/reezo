"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { getWebApp, useBackButton } from "@/lib/telegramWebApp";
import { useProfileApp } from "./context";
import { ActionRow, Icon } from "./parts";
import { P } from "./texts";

/** Asks where a new profile picture should come from. */
export default function PhotoSheet({ onClose }: { onClose: () => void }) {
  const { me, setPhoto, open } = useProfileApp();
  const sheet = useRef<HTMLDivElement>(null);
  useBackButton(onClose);
  useEffect(() => sheet.current?.focus({ preventScroll: true }), []);

  const pick = (file: File | undefined) => {
    onClose();
    if (file) open({ name: "crop", file });
  };

  return (
    <motion.div
      className="pf fixed inset-0 z-[46] flex flex-col justify-end"
      initial={{ backgroundColor: "rgba(8,12,20,0)" }}
      animate={{ backgroundColor: "rgba(8,12,20,0.42)" }}
      exit={{ backgroundColor: "rgba(8,12,20,0)" }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <motion.div
        ref={sheet}
        role="dialog"
        aria-modal
        aria-label={P.photo.title}
        tabIndex={-1}
        onKeyDown={(event) => event.key === "Escape" && onClose()}
        onClick={(event) => event.stopPropagation()}
        className="mx-auto w-full max-w-xl px-2 outline-none"
        style={{ paddingBottom: "max(0.75rem, var(--tg-bottom))" }}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%", transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
        transition={{ type: "spring", stiffness: 420, damping: 38 }}
      >
        <div className="overflow-hidden rounded-[1.75rem] bg-[var(--pf-panel)]">
          <FileRow icon="image" onPick={pick}>
            {P.photo.gallery}
          </FileRow>
          {/* Telegram for Android opens the gallery anyway */}
          {getWebApp()?.platform === "ios" && (
            <FileRow icon="camera" fromCamera onPick={pick}>
              {P.photo.camera}
            </FileRow>
          )}
          {me.hasOwnPhoto && (
            <ActionRow
              icon="trash"
              label={P.photo.remove}
              className="!text-[var(--pf-red)]"
              onClick={() => {
                onClose();
                void setPhoto(null);
              }}
            />
          )}
        </div>
        <button type="button" onClick={onClose} className="pf-main mt-2 !bg-[var(--pf-panel)] !text-[var(--pf-blue)]">
          {P.cancel}
        </button>
      </motion.div>
    </motion.div>
  );
}

const FileRow = ({ icon, fromCamera, onPick, children }: { icon: string; fromCamera?: boolean; onPick: (file: File | undefined) => void; children: ReactNode }) => (
  <label className="pf-row cursor-pointer text-[var(--pf-blue)]">
    <span className="pf-lead">
      <Icon name={`line-${icon}`} size={26} />
    </span>
    <span className="pf-label">{children}</span>
    <input
      type="file"
      accept="image/*"
      capture={fromCamera ? "user" : undefined}
      onChange={(event) => onPick(event.target.files?.[0])}
      className="absolute inset-0 cursor-pointer text-[0] opacity-0"
    />
  </label>
);
