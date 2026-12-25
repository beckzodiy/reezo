// Settings of the Mini App that belong to the phone and not to the account.

import { useSyncExternalStore } from "react";

export interface DeviceSettings {
  /** "auto" follows Telegram */
  theme: "auto" | "light" | "dark";
  /** Effects and the sounds of Bo'ta. The English texts are heard anyway, because they belong to the lessons */
  sound: boolean;
  vibration: boolean;
}

/** The script in app/tg/layout.tsx reads it too, before anything is painted */
const SETTINGS_KEY = "qooduq-settings";

const DEFAULTS: DeviceSettings = { theme: "auto", sound: true, vibration: true };
const listeners = new Set<() => void>();
let settings: DeviceSettings | undefined;

export function getDeviceSettings(): DeviceSettings {
  if (settings) return settings;
  if (typeof window === "undefined") return DEFAULTS;
  try {
    settings = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}") } as DeviceSettings;
  } catch {
    settings = DEFAULTS; // the browser does not let us store anything
  }
  return settings;
}

export function changeDeviceSettings(changes: Partial<DeviceSettings>) {
  settings = { ...getDeviceSettings(), ...changes };
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Then it lasts until the Mini App is closed
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useDeviceSettings = () => useSyncExternalStore(subscribe, getDeviceSettings, () => DEFAULTS);
