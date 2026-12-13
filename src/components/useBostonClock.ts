"use client";

import { useSyncExternalStore } from "react";

const TICK_MS = 1000;
const TIME_PLACEHOLDER = "--:--:-- -- ---";

const bostonTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
  timeZoneName: "short",
});

let now: Date | null = null;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    now = new Date();
    timer = setInterval(() => {
      now = new Date();
      listeners.forEach((notify) => notify());
    }, TICK_MS);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    clearInterval(timer);
    timer = undefined;
  };
}

/** The current time, ticking every second; null during server render and hydration. */
function useNow() {
  return useSyncExternalStore(subscribe, () => now, () => null);
}

/** Boston's current time, ticking every second, with a same-width placeholder before hydration. */
export function useBostonTime() {
  const current = useNow();
  return current ? bostonTime.format(current) : TIME_PLACEHOLDER;
}
