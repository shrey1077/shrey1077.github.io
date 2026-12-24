"use client";

/**
 * useFestive — whether the season's dressing is up (constants/festive). False
 * on the server and while hydrating, as useHydrated: the date is only known on
 * the visitor's side.
 */

import { useSyncExternalStore } from "react";
import { FESTIVE_ON, FESTIVE_UNTIL } from "@/constants/festive";

const noSubscribe = () => () => {};
const onClient = () => FESTIVE_ON && Date.now() < FESTIVE_UNTIL;
const onServer = () => false;

export const useFestive = () => useSyncExternalStore(noSubscribe, onClient, onServer);
