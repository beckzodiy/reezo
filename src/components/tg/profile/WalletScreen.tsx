"use client";

import type { CoinEvent } from "@/lib/coins";
import { FREE_SPECIES, HARVEST, type Species } from "@/lib/garden";
import { ITEM_TEXTS } from "../collection/texts";
import { SPECIES_TEXTS } from "../garden/texts";
import { C } from "../class/texts";
import { D } from "../duel/texts";
import { S } from "../home/texts";
import { useLoaded, useProfileApp } from "./context";
import Page from "./Page";
import { ActionRow, Group, Row, Tile, Waiting } from "./parts";
import { formatMoment, P } from "./texts";

const W = P.wallet;
const STEP_ICONS = ["book-open", "drop", "basket"];

/** The QCOIN balance, how to get more, and where every coin came from or went */
export default function WalletScreen() {
  const { game, load, navigate } = useProfileApp();
  const { data, failed, retry } = useLoaded(() => load<{ events: CoinEvent[] }>("/api/coins"));
  return (
    <Page title={W.title}>
      <div className="flex flex-col items-center pb-7 pt-2.5">
        <span className="grid h-[5.25rem] w-[5.25rem] place-items-center rounded-full border-[6px] border-[var(--pf-blue)] text-[2.625rem] font-bold leading-none tracking-normal text-[var(--pf-blue)]">
          Q
        </span>
        <p className="mt-3.5 text-[2.5rem] font-semibold leading-[2.875rem] tracking-[-0.02em]">{game.coins.toLocaleString("ru-RU")}</p>
        <p className="text-[var(--pf-soft)]">QCOIN</p>
      </div>
      <Group title={W.how} note={W.prices(HARVEST[FREE_SPECIES].price, HARVEST.cherry.price)}>
        {W.steps.map(({ title, text }, i) => (
          <Row key={title} lead={<Tile icon={STEP_ICONS[i]} color="main" />} label={title} sub={text} />
        ))}
        <ActionRow icon="tree" label={W.toTree} onClick={() => navigate("tree")} />
      </Group>
      {!data ? (
        <Waiting failed={failed && P.failed} onRetry={retry} />
      ) : data.events.length === 0 ? (
        <Group title={W.history} note={W.noHistory} />
      ) : (
        <Group title={W.history}>
          {data.events.map((event, i) => (
            <Row key={i} {...describe(event)} sub={formatMoment(event.createdAt)}>
              <span className={`font-medium ${event.amount > 0 ? "text-[var(--pf-green)]" : ""}`}>
                {event.amount > 0 ? `+${event.amount}` : `−${-event.amount}`}
              </span>
            </Row>
          ))}
        </Group>
      )}
    </Page>
  );
}

function describe({ kind, detail, amount }: CoinEvent) {
  switch (kind) {
    case "harvest":
      return { lead: <Tile icon="basket" color="green" />, label: W.harvest(SPECIES_TEXTS[detail as Species].name) };
    case "purchase":
      return { lead: <Tile icon="shop" color="gold" />, label: W.purchase(ITEM_TEXTS[detail]?.name ?? detail) };
    case "username":
      return { lead: <Tile icon="at" color="blue" />, label: (amount < 0 ? W.username : W.usernameBack)(detail) };
    case "duel":
      return { lead: <Tile icon="trophy" color="gold" />, label: D.title };
    case "gift":
      return { lead: <Tile icon="gift" color="clay" />, label: W.gift };
    case "invite":
      return { lead: <Tile icon="users" color="blue" />, label: detail === "friend" ? W.friend : W.welcome };
    case "class":
      return { lead: <Tile icon="flag" color="gold" />, label: `${C.title}: ${detail}` };
    case "shield":
      return { lead: <Tile icon="shield-check" color="blue" />, label: S.shield };
  }
}
