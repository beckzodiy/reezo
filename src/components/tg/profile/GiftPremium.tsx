"use client";

import { useState } from "react";
import Avatar from "@/components/Avatar";
import { GIFT_PLACES, STUDENT_GIFTS } from "@/lib/premium";
import type { Giver, PublicProfile } from "@/lib/profile";
import { useBackButton } from "@/lib/telegramWebApp";
import { pay, waitForPayment } from "../pay";
import Sheet from "../Sheet";
import { Dots } from "../ui";
import { toMessage } from "../useApi";
import { useProfileApp } from "./context";
import { Chevron, Group, Icon, LinkRow, Row } from "./parts";
import { P } from "./texts";

const G = P.gift;

/** Those who have given Premium to a student. Everybody sees them for as long as the gift lasts. */
export function Givers({ givers }: { givers: Giver[] }) {
  const { open } = useProfileApp();
  return (
    <Group title={G.givers}>
      {givers.map(({ publicId, name, photoUrl, days }) => (
        <Row
          key={publicId}
          lead={<Avatar name={name} photoUrl={photoUrl} className="pf-face" />}
          label={name}
          sub={G.given(days)}
          onClick={() => open({ name: "student", publicId })}
        >
          <span className="text-[color:var(--tg-gold-text)]">
            <Icon name="gift" size={22} />
          </span>
          <Chevron />
        </Row>
      ))}
    </Group>
  );
}

interface GiftProps {
  /** Who gets it */
  publicId: string;
  name: string;
  /** Those who have given something before */
  givers: Giver[];
  /** Gets the profile with the new giver */
  onGiven: (profile: PublicProfile) => void;
}

/** Leads to the gift, on the profile of one of the best students */
export function GiftPremium(props: GiftProps) {
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <Group>
        <LinkRow icon="gift" color="gold" label={G.title} sub={G.sub(GIFT_PLACES)} onClick={() => setOpen(true)} />
      </Group>
      {isOpen && <GiftSheet {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function GiftSheet({ publicId, name, givers, onGiven, onClose }: GiftProps & { onClose: () => void }) {
  const { me, load, say } = useProfileApp();
  const [gift, setGift] = useState<(typeof STUDENT_GIFTS)[number]>(STUDENT_GIFTS[0]);
  const [isBusy, setBusy] = useState(false);
  useBackButton(onClose);

  const give = async () => {
    const path = `/api/students/${publicId}`;
    const findMine = (all: Giver[]) => all.find((giver) => giver.publicId === me.publicId)?.shownUntil;
    setBusy(true);
    try {
      if (!(await pay(() => load(path, "POST", { days: gift.days })))) return setBusy(false);
      const hasArrived = await waitForPayment(async () => {
        const { profile } = await load<{ profile: PublicProfile }>(path);
        // There can be an earlier gift
        if (findMine(profile.givers) === findMine(givers)) return false;
        onGiven(profile);
        return true;
      });
      say(hasArrived ? G.done(name) : G.slow);
      onClose();
    } catch (error) {
      say(toMessage(error), true);
      setBusy(false);
    }
  };

  return (
    <Sheet label={G.heading(name)} onClose={onClose}>
      <h2 className="font-heading text-xl font-bold [overflow-wrap:anywhere]">{G.heading(name)}</h2>
      <p className="mt-1.5 text-[var(--pf-soft)]">{G.text}</p>
      <div role="radiogroup" aria-label={G.length} className="-mx-1 mt-3 overflow-hidden rounded-2xl bg-[var(--pf-page)]">
        {STUDENT_GIFTS.map((option) => (
          <Row
            key={option.days}
            role="radio"
            aria-checked={gift === option}
            disabled={isBusy}
            label={G.option(option.days)}
            sub={G.shown(option.days)}
            onClick={() => setGift(option)}
          >
            <span className="font-semibold tabular-nums">{option.stars} ⭐</span>
            <span className="h-6 w-6 text-[var(--pf-blue)]">{gift === option && <Icon name="check-circle" size={24} />}</span>
          </Row>
        ))}
      </div>
      <button type="button" onClick={give} disabled={isBusy} className="pf-main mt-4">
        {isBusy ? <Dots /> : G.give(gift.stars)}
      </button>
      <button type="button" onClick={onClose} className="mt-1 h-12 w-full rounded-full font-semibold text-[var(--pf-blue)]">
        {P.cancel}
      </button>
      <p className="tg-hint mt-1 text-center text-xs">{G.rules}</p>
    </Sheet>
  );
}
