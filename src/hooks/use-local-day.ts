"use client";

import { useSyncExternalStore } from "react";

function localDay() {
  return new Date().setHours(0, 0, 0, 0);
}

function subscribe(update: () => void) {
  let timer: number;
  function refresh() {
    window.clearTimeout(timer);
    update();
    const midnight = new Date().setHours(24, 0, 0, 0);
    timer = window.setTimeout(refresh, Math.max(1, midnight - Date.now()));
  }
  refresh();
  window.addEventListener("focus", refresh);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("focus", refresh);
  };
}

export function useLocalDay() {
  return useSyncExternalStore(subscribe, localDay, () => null);
}
