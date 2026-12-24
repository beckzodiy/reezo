"use client";

import { useState } from "react";
import type { SpecialUsername } from "@/lib/usernameStore";
import { HIGHEST_PRICE, toUsername, USERNAME_LENGTH } from "@/lib/usernames";
import { useLoaded, type Say } from "../tg/profile/context";
import { Group, Row, Tile, Waiting } from "../tg/profile/parts";
import Question from "../tg/profile/Question";
import { P } from "../tg/profile/texts";
import { Dots } from "../tg/ui";
import { toMessage, type Send } from "../tg/useApi";
import { FieldRow, RemoveButton } from "./parts";
import { A } from "./texts";

const N = A.names;
const PATH = "/api/admin/usernames";
interface Settings {
  prices: number[];
  special: SpecialUsername[];
}

/** Only digits, so that every keyboard and every browser does the same */
const PriceField = ({ value, label, onChange }: { value: string; label: string; onChange: (value: string) => void }) => (
  <input
    type="text"
    inputMode="numeric"
    value={value}
    aria-label={label}
    placeholder="0"
    maxLength={String(HIGHEST_PRICE).length}
    onChange={(event) => onChange(event.target.value.replace(/\D/g, ""))}
    className="pf-field max-w-[7rem] text-right tabular-nums"
  />
);

/** What additional usernames cost, and the special names that are for sale */
export default function NamesPanel({ send, say }: { send: Send; say: Say }) {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [prices, setPrices] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [removed, setRemoved] = useState<string | null>(null);
  const [busy, setBusy] = useState<"prices" | "offer" | "remove" | null>(null);
  const { failed, retry } = useLoaded(async () => {
    const loaded = await send<Settings>(PATH);
    setSettings(loaded);
    setPrices(loaded.prices.map(String));
  });
  if (!settings) return <Waiting failed={failed && P.failed} onRetry={retry} />;

  const save = async (what: NonNullable<typeof busy>, request: () => Promise<Settings>, done?: string) => {
    setBusy(what);
    try {
      setSettings(await request());
      if (done) say(done);
      return true;
    } catch (error) {
      say(toMessage(error), true);
      return false;
    } finally {
      setBusy(null);
    }
  };

  const arePricesNew = prices.some((p, i) => Number(p) !== settings.prices[i]);
  return (
    <>
      <Group title={N.prices} note={N.pricesNote}>
        {prices.map((value, i) => (
          <label key={i} className="pf-row">
            <span className="pf-label">{N.nth[i]}</span>
            <PriceField value={value} label={N.nth[i]} onChange={(next) => setPrices(prices.map((p, k) => (k === i ? next : p)))} />
          </label>
        ))}
      </Group>
      {arePricesNew && (
        <div className="mx-4 -mt-2 mb-7">
          <button
            type="button"
            disabled={busy !== null || prices.some((p) => !Number(p))}
            onClick={() => save("prices", () => send<Settings>(PATH, "PUT", { prices: prices.map(Number) }), N.saved)}
            className="pf-main"
          >
            {busy === "prices" ? <Dots /> : N.save}
          </button>
        </div>
      )}

      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const offered = toUsername(name);
          if (!(await save("offer", () => send<Settings>(PATH, "POST", { name: offered, price: Number(price) }), N.offered(offered)))) return;
          setName("");
          setPrice("");
        }}
      >
        <Group title={N.special} note={N.specialNote}>
          <FieldRow label={N.name}>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value.replace(/\s/g, "").replace(/^@+/, ""))}
              maxLength={USERNAME_LENGTH.max}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              className="w-full bg-transparent py-1 outline-none"
            />
          </FieldRow>
          <label className="pf-row">
            <span className="pf-label">{N.price}, QCOIN</span>
            <PriceField value={price} label={N.price} onChange={setPrice} />
          </label>
        </Group>
        <div className="mx-4 -mt-2 mb-7">
          <button type="submit" disabled={busy !== null || !name || !Number(price)} className="pf-main">
            {busy === "offer" ? <Dots /> : N.offer}
          </button>
        </div>
      </form>

      {settings.special.length > 0 && (
        <Group>
          {settings.special.map((special) => (
            <Row
              key={special.name}
              lead={<Tile icon="tag" color={special.owner ? "grey" : "orange"} />}
              label={`@${special.name}`}
              sub={special.owner ? N.soldTo(special.owner) : N.onSale}
            >
              <span className="pf-value">{special.price.toLocaleString("ru-RU")}</span>
              {/* A sold one is taken away from the student on the page of the account */}
              {!special.owner && <RemoveButton label={N.remove(special.name)} onClick={() => setRemoved(special.name)} />}
            </Row>
          ))}
        </Group>
      )}
      {removed && (
        <Question
          title={N.removeAsk(removed)}
          yes={N.removeYes}
          isRisky
          isBusy={busy === "remove"}
          onYes={async () => {
            await save("remove", () => send<Settings>(`${PATH}/${removed}`, "DELETE"));
            setRemoved(null);
          }}
          onClose={() => setRemoved(null)}
        />
      )}
    </>
  );
}
