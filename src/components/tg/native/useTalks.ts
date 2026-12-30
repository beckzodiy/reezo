import { useCallback, useEffect, useRef, useState } from "react";
import type { TalkState } from "@/lib/talk";
import type { Send } from "../useApi";

const AGAIN_MS = 20_000;

/** Stays while the app is open, so that the page does not jump when somebody comes back to it */
let lastState: TalkState | null = null;

/**
 * The talks of the tab "Native". For whoever `mayTalk` they are loaded again now and then while the tab is seen, and `onNews` hears
 * whether something is new. Everybody else only wants to know whether there are speakers
 */
export function useTalks(load: Send, mayTalk: boolean, isCovered: boolean, onNews: (hasNews: boolean) => void) {
  const [state, setState] = useState(lastState);
  const latest = useRef(onNews);
  useEffect(() => {
    latest.current = onNews;
  });

  const keep = useCallback((next: TalkState) => {
    setState((lastState = next));
    latest.current(next.entries.some(({ talk }) => talk?.isNew));
  }, []);

  // Everything else on the page also works without it, so nobody is told if it fails, and it is tried again
  useEffect(() => {
    if (isCovered) return;
    const refresh = () => load<TalkState>("/api/talks").then(keep, () => {});
    void refresh();
    if (!mayTalk) return;
    const timer = setInterval(() => !document.hidden && void refresh(), AGAIN_MS);
    return () => clearInterval(timer);
  }, [mayTalk, isCovered, load, keep]);

  return { state, keep };
}
