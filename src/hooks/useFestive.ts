"use client";

/**
 * useFestive — whether the season's dressing is up (constants/festive). False
 * on the server and while hydrating, as useHydrated: the date is only known on
 * the visitor's side. A page left open past the hour drops it on the hour.
 */

import { useSyncExternalStore } from "react";
import { FESTIVE_ON, FESTIVE_UNTIL } from "@/constants/festive";

const atTheEnd = (changed: () => void) => {
  const left = FESTIVE_UNTIL - Date.now();
  // (A timer holds no more than some 24 days.)
  if (!FESTIVE_ON || left <= 0 || left > 2 ** 31 - 1) return () => {};
  const t = setTimeout(changed, left + 50);
  return () => clearTimeout(t);
};
const onClient = () => FESTIVE_ON && Date.now() < FESTIVE_UNTIL;
const onServer = () => false;

export const useFestive = () => useSyncExternalStore(atTheEnd, onClient, onServer);
