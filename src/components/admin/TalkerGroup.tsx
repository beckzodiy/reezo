"use client";

import { useState } from "react";
import type { Voice } from "@/lib/native";
import { ABOUT_LENGTH } from "@/lib/talk";
import type { Talker } from "@/lib/talkStore";
import { ActionRow, Group, Row, SwitchRow } from "../tg/profile/parts";
import { Dots, Segmented } from "../tg/ui";
import { FieldRow } from "./parts";
import { A } from "./texts";

const T = A.talks;
const VOICES = (Object.keys(T.speakerVoices) as Voice[]).map((id) => ({ id, label: T.speakerVoices[id] }));

/** Makes an account a native speaker, or puts a student into the other group. The owner only appoints whom they know */
export default function TalkerGroup({
  talker,
  canManage,
  canAppoint,
  isBusy,
  onSave,
  onDismiss,
}: {
  talker: Talker | null;
  canManage: boolean;
  canAppoint: boolean;
  isBusy: boolean;
  onSave: (talker: Talker, done: string) => Promise<boolean>;
  /** Asks first */
  onDismiss: () => void;
}) {
  const [isOpen, setOpen] = useState(false);
  const [voice, setVoice] = useState<Voice>(talker?.voice ?? "men");
  const [about, setAbout] = useState(talker?.about ?? "");
  const isSpeaker = !!talker?.isSpeaker;
  if (!canAppoint && !talker) return null;
  return (
    <>
      <Group title={T.title} note={isOpen ? T.appointNote : undefined}>
        {canAppoint && (
          <SwitchRow
            label={T.speaker}
            sub={isSpeaker ? [T.speakerVoices[talker!.voice], talker!.about].filter(Boolean).join(" · ") : T.speakerText}
            isOn={isSpeaker || isOpen}
            onChange={() => (isSpeaker ? onDismiss() : setOpen(!isOpen))}
          />
        )}
        {canAppoint && isSpeaker && !isOpen && <ActionRow icon="at" label={T.change} onClick={() => setOpen(true)} />}
        {!canAppoint && isSpeaker && <Row label={T.speaker} sub={T.speakerVoices[talker!.voice]} />}
        {talker && !isSpeaker && (
          <Row label={T.group} sub={T.groupText}>
            <span className="pf-value">{T.studentVoices[talker.voice]}</span>
          </Row>
        )}
        {talker && !isSpeaker && canManage && (
          <ActionRow
            icon="users"
            label={T.move}
            disabled={isBusy}
            onClick={() => void onSave({ voice: talker.voice === "men" ? "women" : "men", isSpeaker: false, about: "" }, T.moved)}
          />
        )}
        {isOpen && (
          <>
            <div className="p-3">
              <Segmented options={VOICES} value={voice} onChange={setVoice} />
            </div>
            <FieldRow label={T.about}>
              <input type="text" lang="en" value={about} placeholder={T.aboutHint} maxLength={ABOUT_LENGTH} onChange={(event) => setAbout(event.target.value)} className="w-full bg-transparent py-1 outline-none" />
            </FieldRow>
          </>
        )}
      </Group>
      {isOpen && (
        <div className="mx-4 -mt-2 mb-7">
          <button
            type="button"
            disabled={isBusy || !about.trim()}
            onClick={async () => {
              if (await onSave({ voice, isSpeaker: true, about }, T.appointed)) setOpen(false);
            }}
            className="pf-main"
          >
            {isBusy ? <Dots /> : isSpeaker ? T.save : T.appoint}
          </button>
        </div>
      )}
    </>
  );
}
