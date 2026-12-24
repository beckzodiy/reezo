"use client";

import { useState, type ReactNode } from "react";
import { COLORS, PATTERNS, type Color, type Pattern } from "@/lib/profile";
import { useClose, useProfileApp } from "./context";
import Page from "./Page";
import { Group, Icon } from "./parts";
import ProfileHeader from "./ProfileHeader";
import { COLOR_NAMES, formatPhone, P, PATTERN_NAMES } from "./texts";

const L = P.look;
/** Where the small copies of a symbol lie on its tile */
const CORNERS = ["left-[8%] top-[10%]", "right-[8%] top-[8%]", "bottom-[12%] left-[6%]", "bottom-[12%] right-[8%]"];

/** Color and pattern behind the profile picture. Nothing changes for others until it is saved. */
export default function LookScreen() {
  const { me, change, say } = useProfileApp();
  const close = useClose();
  const [color, setColor] = useState<Color | null>(me.color);
  const [pattern, setPattern] = useState<Pattern | null>(me.pattern);
  const [isSaving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    if (await change({ color, pattern })) {
      close();
      say(L.saved);
    }
    setSaving(false);
  };

  return (
    <Page
      title={L.title}
      footer={
        <button type="button" onClick={save} disabled={isSaving || (color === me.color && pattern === me.pattern)} className="pf-main">
          {L.save}
        </button>
      }
    >
      <ProfileHeader name={me.name} photoUrl={me.photoUrl} look={{ ...me, color, pattern }} isLow>
        {formatPhone(me.phone) || me.course}
      </ProfileHeader>
      <Group title={L.color}>
        <div className="grid grid-cols-7 p-2">
          {[null, ...COLORS].map((c) => (
            <Choice key={c} label={c ? COLOR_NAMES[c] : L.noColor} isOn={c === color} onClick={() => setColor(c)} className="mx-auto aspect-square w-full max-w-11 rounded-full p-[5px]">
              <span
                data-color={c ?? undefined}
                className={`grid h-full place-items-center rounded-full ${
                  c ? "bg-[var(--cover)] shadow-[inset_0_0_0_1px_var(--mark)]" : "bg-[var(--pf-page)] text-[var(--pf-soft)]"
                }`}
              >
                {!c && <Icon name="line-none" size={24} />}
              </span>
            </Choice>
          ))}
        </div>
      </Group>
      <Group title={L.pattern}>
        <div className="grid grid-cols-4 gap-0.5 p-2.5">
          {[null, ...PATTERNS].map((p) => (
            <Choice key={p} label={p ? PATTERN_NAMES[p] : L.noPattern} isOn={p === pattern} onClick={() => setPattern(p)} className="rounded-[1.25rem] p-1">
              <span
                data-color={color ?? "slate"}
                className="relative grid h-[4.5rem] place-items-center overflow-hidden rounded-2xl bg-[var(--cover)] text-[var(--mark)]"
              >
                {p ? (
                  <>
                    <Icon name={p} size={32} />
                    {CORNERS.map((corner) => (
                      <Icon key={corner} name={p} size={16} className={`absolute opacity-80 ${corner}`} />
                    ))}
                  </>
                ) : (
                  <span className="text-[var(--pf-soft)]">
                    <Icon name="line-none" size={28} />
                  </span>
                )}
              </span>
            </Choice>
          ))}
        </div>
      </Group>
    </Page>
  );
}

/** Something to choose, with a blue line around it when it is chosen */
const Choice = ({ label, isOn, className, onClick, children }: { label: string; isOn: boolean; className: string; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    aria-label={label}
    aria-pressed={isOn}
    onClick={onClick}
    className={`block border-2 ${isOn ? "border-[var(--pf-blue)]" : "border-transparent"} ${className}`}
  >
    {children}
  </button>
);
