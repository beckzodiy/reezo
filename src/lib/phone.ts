// How strong the phone is, and whether it should load little. Weak ones get less to do.

/** Whether the student wants the phone to load as little as possible */
export const savesData = () => !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

/** 0: weak phone, 1: usual phone, 2: strong phone */
export type Level = 0 | 1 | 2;

/** Telegram for Android tells how strong the phone is; elsewhere the memory and the processor do */
export function guessLevel(): Level {
  const agent = navigator.userAgent;
  const told = /Telegram-Android.*;\s*(LOW|AVERAGE|HIGH)\)/.exec(agent)?.[1];
  if (told) return told === "LOW" ? 0 : told === "AVERAGE" ? 1 : 2;
  if (/iPhone|iPad|Macintosh/.test(agent)) return 2;
  const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;
  if (memory <= 2 || cores <= 4) return 0;
  return memory >= 6 && cores >= 8 && !/Android/.test(agent) ? 2 : 1;
}
