// Unpacks the sheets of Bo'ta beside the page. On iPhones the page would stand still in the meantime.
// sheets.ts talks to it.

export interface Order {
  id: number;
  file: Blob;
}
/** "ready" comes first, and then an answer to every order. Null if the file can't be unpacked */
export type Answer = "ready" | { id: number; sheet: ImageBitmap | null };

// TypeScript takes this for a page, on which `postMessage` is another one
const page = self as unknown as Worker;

page.onmessage = async ({ data: { id, file } }: MessageEvent<Order>) => {
  const sheet = await createImageBitmap(file).catch(() => null);
  page.postMessage({ id, sheet } satisfies Answer, sheet ? [sheet] : []);
};

page.postMessage("ready" satisfies Answer);
