import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin";
import { toLink } from "@/lib/broadcast";
import { toChat } from "@/lib/botApi";
import { askForChannel, disconnectChannel, getChannelReport } from "@/lib/channelStore";
import { writeTo } from "@/lib/reach";
import { readBody, refuse } from "@/lib/respond";
import type { VideoSettings } from "@/lib/videos";
import { getVideoChannel, setVideoChannel } from "@/lib/videoStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

async function answer() {
  const [link, channel] = await Promise.all([getVideoChannel(), getChannelReport()]);
  return NextResponse.json({ link, channel } satisfies VideoSettings);
}

/** The channel with video lessons: its link, and whether the bot watches over it */
export const GET = () => withAdmin(answer);

/** Body: { link }. An empty text takes it away */
export const PUT = (request: Request) =>
  withAdmin(async () => {
    const { link: typed } = await readBody(request);
    if (typeof typed !== "string") return refuse("Noto'g'ri so'rov", 400);
    // The Mini App can open only what is in Telegram
    const link = typed.trim() && toLink(typed);
    if (link !== "" && !link?.startsWith("https://t.me/")) return refuse("Havola https://t.me/ bilan boshlanishi kerak", 400);
    await setVideoChannel(link || null);
    return answer();
  });

/** Sends the admin a message in which they choose the channel */
export const POST = () =>
  withAdmin(async ({ id }) => {
    if (!id.startsWith("tg-")) return refuse("Buni Telegramdagi ilovada, o'z hisobingizdan qiling", 400);
    if (await writeTo(id, () => askForChannel(toChat(id)))) return refuse("Avval botni oching va /start bosing", 409);
    return NextResponse.json({ ok: true });
  });

/** The bot does not watch over the channel any more */
export const DELETE = () =>
  withAdmin(async () => {
    await disconnectChannel();
    return answer();
  });
