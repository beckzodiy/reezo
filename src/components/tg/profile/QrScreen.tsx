"use client";

import Avatar from "@/components/Avatar";
import { openTelegramLink } from "@/lib/telegramWebApp";
import { useLoaded, useProfileApp } from "./context";
import Page from "./Page";
import { Badge, Waiting } from "./parts";
import { drawQr } from "./qr";
import { P } from "./texts";

const Q = P.qr;

/** A code that opens the own profile in the Mini App of somebody else */
export default function QrScreen() {
  const { me, isPremium, load } = useProfileApp();
  const { data, failed, retry } = useLoaded(async () => {
    const { link } = await load<{ link: string }>("/api/profile/link");
    return { link, ...(await drawQr(link)) };
  });
  const share = () =>
    openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(data!.link)}&text=${encodeURIComponent(Q.message)}`);

  return (
    <Page
      title={Q.title}
      footer={
        <button type="button" onClick={share} disabled={!data} className="pf-main">
          {Q.share}
        </button>
      }
    >
      {/* Always dark on white, because not every camera can read it the other way round */}
      <div className="relative mx-auto mt-16 flex w-[min(18.125rem,46vh)] flex-col items-center rounded-[2rem] bg-white px-7 pb-6 pt-[3.875rem] text-[#0b0c0f] shadow-[0_10px_40px_rgba(15,25,45,0.12)] [--pf-blue:#006ddd]">
        <span className="absolute -top-12 rounded-full bg-white p-1.5">
          <Avatar name={me.name} photoUrl={me.photoUrl} className="h-[5.375rem] w-[5.375rem] text-4xl" />
        </span>
        {data ? (
          <svg
            role="img"
            aria-label={Q.title}
            viewBox={`0 0 ${data.size} ${data.size}`}
            shapeRendering="crispEdges"
            fill="currentColor"
            className="tg-pop aspect-square w-full"
          >
            <path d={data.path} />
          </svg>
        ) : (
          <div className="grid aspect-square w-full place-items-center">
            <Waiting failed={failed && Q.failed} onRetry={retry} />
          </div>
        )}
        <p className="mt-4 flex max-w-full items-center gap-1.5 text-[1.375rem] font-semibold leading-7">
          <span className="truncate">{me.name}</span>
          {isPremium && <Badge id={me.badge} size={22} />}
        </p>
      </div>
      <p className="mx-12 mt-6 text-center text-[var(--pf-soft)]">{Q.text}</p>
    </Page>
  );
}
