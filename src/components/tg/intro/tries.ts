// An introduction comes by itself when the app opens. If the 3D garden is too much for a phone and the app crashes in
// the middle of it, the same would happen again and again. So the next try shows pictures instead.

const KEY = "qooduq-intro-3d";
const REMEMBER_MS = 15 * 60 * 1000;

/** Whether the student wants the phone to load as little as possible */
export const savesData = () => !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

/** Whether the 3D garden may be tried */
export function canTry(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || savesData()) return false;
  try {
    return Date.now() - Number(localStorage.getItem(KEY)) > REMEMBER_MS;
  } catch {
    return true; // the browser does not let us store anything
  }
}

/** Is remembered until `endTry` */
export function startTry() {
  try {
    localStorage.setItem(KEY, String(Date.now()));
  } catch {
    // Then it is tried every time
  }
}

export function endTry() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing was stored
  }
}
