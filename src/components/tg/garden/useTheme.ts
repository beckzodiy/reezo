import { useSyncExternalStore } from "react";
import type { Look } from "./scene/sky";

const app = () => document.querySelector<HTMLElement>(".tg-app");

function subscribe(listener: () => void) {
  const observer = new MutationObserver(listener);
  const element = app();
  if (element) observer.observe(element, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** Light or dark, as Telegram is now */
export const useTheme = (): Look =>
  useSyncExternalStore(
    subscribe,
    () => (app()?.dataset.theme === "dark" ? "dark" : "light"),
    () => "light"
  );
