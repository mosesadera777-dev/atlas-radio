"use client";

import { useSyncExternalStore } from "react";

// One shared one-second clock for every countdown and local time on the page.
const listeners = new Set<() => void>();
let now = 0;
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

const idle = () => () => {};
const zero = () => 0;

/**
 * The current time in milliseconds, updated every `step`. It is 0 on the
 * server and during hydration, so render a placeholder for 0.
 */
export function useNow(active = true, step = 1000): number {
  return useSyncExternalStore(active ? subscribe : idle, () => now - (now % step), zero);
}

export const MINUTE = 60_000;
