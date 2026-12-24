"use client";

import { useState } from "react";
import { MAX_USERNAMES } from "@/lib/usernames";
import { useLoaded, useProfileApp } from "./context";
import Page from "./Page";
import { ActionRow, Chevron, Group, Icon, Lock, Row, Tile, Waiting } from "./parts";
import Question from "./Question";
import { P } from "./texts";

const U = P.usernames;
const price = (coins: number) => `${coins.toLocaleString("ru-RU")} QCOIN`;

/** The own usernames, and the ones that can be bought */
export default function UsernamesScreen() {
  const { isPremium, shop, loadShop, changeUsernames, open, say } = useProfileApp();
  const { failed, retry } = useLoaded(loadShop);
  const [asks, setAsks] = useState(false);
  const [isBusy, setBusy] = useState(false);
  if (!shop) {
    return (
      <Page title={U.title}>
        <Waiting failed={failed && P.failed} onRetry={retry} />
      </Page>
    );
  }

  const { mine, offers, prices } = shop;
  const free = mine.find((own) => own.kind === "free");
  const isFull = mine.length >= MAX_USERNAMES;
  const drop = async () => {
    setBusy(true);
    if (await changeUsernames({ action: "drop" })) say(U.dropped);
    setBusy(false);
    setAsks(false);
  };

  return (
    <Page title={U.title}>
      {mine.length > 0 && (
        <Group title={U.mine} note={mine.length > 1 ? U.mainNote : U.text}>
          <div role="radiogroup" aria-label={U.mine}>
            {mine.map(({ name, isMain }) => (
              <Row
                key={name}
                role="radio"
                aria-checked={isMain}
                lead={<Tile icon="at" />}
                label={`@${name}`}
                sub={isMain && mine.length > 1 ? U.main : undefined}
                onClick={() => !isMain && void changeUsernames({ action: "main", name })}
              >
                <span className="h-6 w-6 text-[var(--pf-blue)]">{isMain && <Icon name="check-circle" size={24} />}</span>
              </Row>
            ))}
          </div>
        </Group>
      )}
      {(free || !isFull) && (
        <Group note={mine.length > 0 ? undefined : U.text}>
          <ActionRow icon="at" label={free ? U.change : U.takeFree} onClick={() => open({ name: "username", for: "free" })} />
          {free && <ActionRow icon="trash" label={U.drop} onClick={() => setAsks(true)} className="!text-[var(--pf-red)]" />}
        </Group>
      )}
      {free && (
        <Group title={U.more} note={isFull ? U.full(MAX_USERNAMES) : U.moreNote(MAX_USERNAMES)}>
          {!isFull && (
            <Row lead={<Tile icon="at" color="green" />} label={U.nth[mine.length]} onClick={() => open(isPremium ? { name: "username", for: "extra" } : { name: "premium" })}>
              <span className="pf-value">{price(prices[mine.length - 1])}</span>
              {isPremium ? <Chevron /> : <Lock />}
            </Row>
          )}
        </Group>
      )}
      {offers.length > 0 && !isFull && (
        <Group title={U.offers} note={U.offersNote}>
          {offers.map((offer) => (
            <Row key={offer.name} lead={<Tile icon="tag" color="orange" />} label={`@${offer.name}`} onClick={() => open(isPremium ? { name: "username", for: offer } : { name: "premium" })}>
              <span className="pf-value">{price(offer.price)}</span>
              {isPremium ? <Chevron /> : <Lock />}
            </Row>
          ))}
        </Group>
      )}
      {asks && free && (
        <Question title={U.dropAsk(free.name)} text={U.dropText} yes={U.dropYes} isRisky isBusy={isBusy} onYes={drop} onClose={() => setAsks(false)} />
      )}
    </Page>
  );
}
