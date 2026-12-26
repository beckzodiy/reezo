"use client";

import { useState } from "react";
import { toLink } from "@/lib/broadcast";
import { BOT_NAME } from "@/lib/story";
import { openTelegramLink } from "@/lib/telegramWebApp";
import type { ChannelReport, VideoSettings } from "@/lib/videos";
import { useLoaded, type Say } from "../tg/profile/context";
import { ActionRow, Group, Row, Tile, Waiting } from "../tg/profile/parts";
import Question from "../tg/profile/Question";
import { P } from "../tg/profile/texts";
import { Dots } from "../tg/ui";
import { toMessage, type Send } from "../tg/useApi";
import { FieldRow, Numbers } from "./parts";
import { A } from "./texts";

const V = A.videos;
const PATH = "/api/admin/videos";

/** The link to the private channel with video lessons, and whether the bot keeps it free of students without Premium */
export default function VideosPanel({ send, say }: { send: Send; say: Say }) {
  const [saved, setSaved] = useState<VideoSettings | null>(null);
  const [typed, setTyped] = useState("");
  const [isBusy, setBusy] = useState(false);
  const take = (state: VideoSettings) => {
    setSaved(state);
    setTyped(state.link ?? "");
  };
  const { failed, retry } = useLoaded(async () => take(await send<VideoSettings>(PATH)));
  if (!saved) return <Waiting failed={failed && P.failed} onRetry={retry} />;

  const link = typed.trim() && toLink(typed);
  const isWrong = link !== "" && !link?.startsWith("https://t.me/");
  const act = async (run: () => Promise<void>) => {
    setBusy(true);
    try {
      await run();
    } catch (error) {
      say(toMessage(error), true);
    }
    setBusy(false);
  };
  const save = () =>
    act(async () => {
      take(await send<VideoSettings>(PATH, "PUT", { link: typed }));
      say(V.saved);
    });
  const connect = () =>
    act(async () => {
      await send(PATH, "POST");
      say(V.asked);
      openTelegramLink(`https://t.me/${BOT_NAME.slice(1)}`);
    });
  const disconnect = () => act(async () => setSaved(await send<VideoSettings>(PATH, "DELETE")));
  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <Group note={V.note}>
          <FieldRow label={V.link}>
            <input
              type="text"
              inputMode="url"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              placeholder={V.linkHint}
              aria-invalid={isWrong}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              className="w-full bg-transparent py-1 outline-none"
            />
          </FieldRow>
          {saved.link && <ActionRow icon="airplane" label={V.open} onClick={() => openTelegramLink(saved.link!)} />}
        </Group>
        {isWrong && (
          <p role="alert" className="pf-note -mt-4 mb-6 !text-[color:var(--pf-red)]">
            {V.wrong}
          </p>
        )}
        <div className="mx-4 mb-7">
          <button type="submit" disabled={isBusy || isWrong || (link || null) === saved.link} className="pf-main">
            {isBusy ? <Dots /> : V.save}
          </button>
        </div>
      </form>
      <Channel channel={saved.channel} isBusy={isBusy} onConnect={connect} onDisconnect={disconnect} />
    </>
  );
}

function Channel({
  channel,
  isBusy,
  onConnect,
  onDisconnect,
}: {
  channel: ChannelReport | null;
  isBusy: boolean;
  onConnect: () => void;
  onDisconnect: () => Promise<void>;
}) {
  const [asks, setAsks] = useState(false);
  if (!channel) {
    return (
      <Group title={V.guard} note={V.connectNote}>
        <ActionRow icon="users" label={V.connect} disabled={isBusy} onClick={onConnect} />
      </Group>
    );
  }
  const { title, count, known, isReady, isLooking } = channel;
  return (
    <>
      <Group title={V.guard} note={V.guardNote}>
        <Row
          lead={<Tile icon={isReady ? "shield-star" : "bold-x"} color={isReady ? "green" : "red"} />}
          label={title}
          sub={isReady ? (isLooking ? V.looking : V.ready) : V.notReady}
        />
        <Numbers
          numbers={[
            [V.count, count ?? "–"],
            [V.known, known],
          ]}
        />
        <ActionRow icon="prohibit" label={V.disconnect} onClick={() => setAsks(true)} className="!text-[var(--pf-red)]" />
      </Group>
      {asks && (
        <Question
          title={V.disconnectAsk}
          text={V.disconnectText}
          yes={V.disconnectYes}
          isRisky
          isBusy={isBusy}
          onYes={() => void onDisconnect().then(() => setAsks(false))}
          onClose={() => setAsks(false)}
        />
      )}
    </>
  );
}
