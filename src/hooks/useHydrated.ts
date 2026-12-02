"use client";

/**
 * useHydrated — false on the server and while the page hydrates, true from
 * the render after (2026-12-02).
 *
 * For a choice the server cannot make — reduced motion, above all. The server
 * renders as if motion is on; framer-motion's useReducedMotion answers `true`
 * on the very first client render, so anything that swaps an ELEMENT or TEXT
 * on it (a still for a film, a block of lines for a typing window) no longer
 * matches what the server sent: React throws a hydration error (#418) and
 * rebuilds the whole page on the client. Gate that choice — `still &&
 * hydrated` — and hydration sees the server's markup; the swap follows a
 * moment later. Attributes and motion settings need no gate.
 *
 * Built like nearness's useOnPhone: useSyncExternalStore with a server
 * snapshot of false.
 */

import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};
const onClient = () => true;
const onServer = () => false;

export const useHydrated = () => useSyncExternalStore(noSubscribe, onClient, onServer);
