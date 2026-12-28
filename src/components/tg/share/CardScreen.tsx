"use client";

import { useEffect, useRef, useState } from "react";
import { writeCardStory, CARD_TEXT, type Card, type SentCard } from "@/lib/cards";
import { splitName } from "@/lib/profile";
import { STORY_LINK_NAME } from "@/lib/story";
import { getWebApp, openTelegramLink, supports } from "@/lib/telegramWebApp";
import { useLoaded, useProfileApp } from "../profile/context";
import Page from "../profile/Page";
import { Waiting } from "../profile/parts";
import { Dots, Segmented } from "../ui";
import { toMessage } from "../useApi";
import { drawCard } from "./drawCard";
import { K } from "./texts";

/** Good enough for a phone, and only about 250 KB */
const QUALITY = 0.86;

/** As the server takes it and as a picture on the page: a JPEG as Base64 */
const toBase64 = (address: string) => address.slice(address.indexOf(",") + 1);

/** A picture with a result, to post as a story or to send to somebody. With several `cards` the student chooses one */
export default function CardScreen({ cards }: { cards: Card[] }) {
  const { me, load, say } = useProfileApp();
  const [chosen, setChosen] = useState(0);
  const [busy, setBusy] = useState<"story" | "chat" | null>(null);
  /** Its address holds all of it. Empty until it is drawn */
  const [picture, setPicture] = useState("");
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const { data, failed: hasNoLink, retry } = useLoaded(() => load<{ link: string }>("/api/cards"));
  const link = data?.link;
  const card = cards[chosen];
  const name = splitName(me.name).first;

  useEffect(() => {
    if (!link) return;
    let isGone = false;
    setPicture("");
    setFailed(false);
    drawCard(card, name, link).then(
      (canvas) => !isGone && setPicture(canvas.toDataURL("image/jpeg", QUALITY)),
      (error) => {
        console.error("Card error:", error);
        if (!isGone) setFailed(true);
      }
    );
    return () => {
      isGone = true;
    };
  }, [card, name, link, tries]);

  /** The last picture that was uploaded for a story, which can be posted again. A message can be sent only once */
  const posted = useRef<{ picture: string; url: string } | null>(null);
  const upload = (isForChat: boolean) => load<SentCard>("/api/cards", "POST", { picture: toBase64(picture), isForChat });

  const app = getWebApp();
  const canPost = !!app && /^(ios|android)/.test(app.platform) && supports("7.8") !== null;
  const post = async () => {
    setBusy("story");
    try {
      if (posted.current?.picture !== picture) posted.current = { picture, url: (await upload(false)).url };
      app!.shareToStory(posted.current.url, {
        text: writeCardStory(link!),
        // Telegram lets only its Premium users post a link that opens with a tap
        ...(app!.initDataUnsafe.user?.is_premium && { widget_link: { url: link!, name: STORY_LINK_NAME } }),
      });
    } catch (error) {
      say(toMessage(error), true);
    }
    setBusy(null);
  };
  const send = async () => {
    setBusy("chat");
    const sendLink = () => openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(link!)}&text=${encodeURIComponent(CARD_TEXT)}`);
    try {
      const messages = supports("8.0");
      const messageId = messages?.shareMessage ? (await upload(true)).messageId : null;
      if (messageId) messages!.shareMessage!(messageId);
      else sendLink();
    } catch {
      sendLink();
    }
    setBusy(null);
  };

  return (
    <Page
      title={K.title}
      footer={
        <>
          {canPost ? (
            <button type="button" onClick={post} disabled={!picture || busy !== null} className="pf-main">
              {busy === "story" ? <Dots /> : K.story}
            </button>
          ) : (
            <p className="mb-2 text-center text-sm text-[var(--pf-soft)]">{K.onPhone}</p>
          )}
          <button
            type="button"
            onClick={send}
            disabled={!picture || busy !== null}
            className={canPost ? "mt-1 h-12 w-full rounded-full font-semibold text-[var(--pf-blue)]" : "pf-main"}
          >
            {busy === "chat" ? <Dots /> : K.chat}
          </button>
        </>
      }
    >
      {cards.length > 1 && (
        <div className="mb-4 px-4">
          <Segmented options={cards.map(({ kind }, id) => ({ id, label: kind === "streak" ? K.streak : K.level }))} value={chosen} onChange={setChosen} />
        </div>
      )}
      <div className="mx-auto grid aspect-[9/16] h-[min(30rem,58vh)] place-items-center overflow-hidden rounded-[1.75rem] bg-[var(--pf-panel)] shadow-[0_10px_40px_rgba(15,25,45,0.18)]">
        {picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={picture} alt={K.picture} className="tg-pop h-full w-full object-cover" />
        ) : (
          <Waiting failed={(hasNoLink || failed) && K.failed} onRetry={hasNoLink ? retry : () => setTries((count) => count + 1)} />
        )}
      </div>
      <p className="mx-8 mt-4 text-center text-sm text-[var(--pf-soft)]">{K.about}</p>
    </Page>
  );
}
