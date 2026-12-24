import { getPhoto } from "@/lib/profileStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** An uploaded profile picture. Its address is random, and a new picture gets a new one. */
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const data = await getPhoto(params.id);
  if (!data) return new Response(null, { status: 404 });
  return new Response(data, {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=604800",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
