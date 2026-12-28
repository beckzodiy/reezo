import { getCard } from "@/lib/cardStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** A picture that somebody shares, for Telegram. Its address is random and ends in .jpg */
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const data = await getCard(params.id.replace(/\.jpg$/, ""));
  if (!data) return new Response(null, { status: 404 });
  return new Response(data, {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" },
  });
}
