// Records the answers of Speaking and sends them to the server, one after another. The talks with native speakers use it too.

import type { Send } from "../useApi";

/** What both iPhones and Android phones can play comes first, because the examiner may have another phone */
const TYPES = ["audio/mp4;codecs=mp4a.40.2", "audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
/** Enough for a voice, and small enough for a slow connection */
const BITS_PER_SECOND = 32_000;
/** Letters of base64 in one request. A multiple of 4, so that every piece can be read alone */
const PIECE = 1_400_000;
const RETRY_MS = 3000;

/** Throws "refused" or "missing" */
export async function openMicrophone(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") throw new Error("missing");
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch (error) {
    throw new Error(error instanceof DOMException && error.name === "NotAllowedError" ? "refused" : "missing");
  }
}

/** Records until `stop` is called. `done` gives the recording, which is empty if the microphone has failed */
export function record(stream: MediaStream): { stop: () => void; done: Promise<Blob> } {
  const parts: Blob[] = [];
  try {
    const mimeType = TYPES.find((type) => MediaRecorder.isTypeSupported(type));
    const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: BITS_PER_SECOND });
    const done = new Promise<Blob>((resolve) => {
      recorder.ondataavailable = ({ data }) => parts.push(data);
      recorder.onstop = () => resolve(new Blob(parts, { type: recorder.mimeType || mimeType }));
    });
    // In small parts, so that not everything is lost if something goes wrong
    recorder.start(1000);
    return { done, stop: () => void (recorder.state !== "inactive" && recorder.stop()) };
  } catch {
    let stop = () => {};
    const done = new Promise<Blob>((resolve) => (stop = () => resolve(new Blob([]))));
    return { done, stop };
  }
}

export const toBase64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

/** Sends an answer to `path`, again and again until it has arrived or nobody waits for it any more */
export async function sendVoice(send: Send, path: string, question: number, voice: Blob, isGone: () => boolean): Promise<void> {
  // Something has to arrive for every question, even if the microphone has failed
  const data = (voice.size ? await toBase64(voice) : "") || "AAAA";
  const type = encodeURIComponent((voice.type || "audio/webm").replace(/\s/g, ""));
  const count = Math.ceil(data.length / PIECE);
  for (let piece = 0; piece < count && !isGone(); ) {
    const body = new Blob([data.slice(piece * PIECE, (piece + 1) * PIECE)], { type: "text/plain" });
    try {
      await send(`${path}/${question}?type=${type}&piece=${piece}&last=${piece === count - 1 ? 1 : 0}`, "PUT", body);
      piece++;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
    }
  }
}
