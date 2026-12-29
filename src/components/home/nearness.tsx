"use client";

/**
 * nearness — when a picture that is NOT on the first screen may download
 * (speed fix 4, 2026-10-13).
 *
 * Every room is built when the page opens (hidden, waiting in the depth), and
 * the browser fetched all their pictures at once — the Arts & Crafts tiles,
 * the Projects boards, the logos — alongside the first screen. Now a room's
 * pictures wait until the camera is one step from it (or flying to it), or
 * until the page has settled, when the rest come down in the background. So
 * they are in before any room flies in; nothing on screen changes. On a
 * phone (`onPhone`, 2026-12-01) there is no background round: a room's
 * pictures come only as the visitor heads for it.
 *
 * Pictures that should wait use RoomImage instead of next/image. Anything
 * outside a NearContext (every other page) loads exactly as it always did.
 */

import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import Image, { type ImageProps } from "next/image";
// The WebP beside a PNG the home page shows, drawn at the size it shows it
// (owner, 2026-12-01: "do 3 and 4" — the third speed step;
// scripts/prepare-lean-pngs.mjs): 47 PNGs, 2.5 MB → 0.3 MB. ⚠ Home-page
// sizes: the client pages keep the PNG.
import { leanSrc } from "@/constants/leanPngs";

/** True where pictures may load. The default — no provider — is true. */
export const NearContext = createContext(true);

// ── Phones (owner, 2026-12-01: "do 1 and 2" — the first two speed steps). A
//    phone gets the brain's frames at phone size (BrainSequence, BrainDock),
//    and a room's pictures only as the visitor heads for it — never every
//    room's in the background once the page has settled (Flythrough). Phones
//    were downloading 10.5 MB in the first 15 seconds, most of it unseen.
//    ⚠ TOLD BY THE DEVICE, NOT THE LAYOUT: a phone held sideways is given a
//    laptop's width (landscapeFit), so a width query would miss it. The test is
//    landscapeFit's own — the screen's short side 520 px or less, on a touch
//    screen — or Save-Data switched on, on anything.

/** A phone, or a visitor saving data. Never true on the server. */
export function onPhone(): boolean {
  if (typeof window === "undefined") return false;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  return saveData || (Math.min(screen.width, screen.height) <= 520 && window.matchMedia("(pointer: coarse)").matches);
}
/** `onPhone`'s test as a media query (Save-Data aside), for a choice that must
 *  be made before the page's code runs — the photo's preload in the <head>
 *  (HeroStage) — and the picture that has to agree with it (PortraitOrb).
 *  device-width/height are the screen's, as `screen.width/height` are. The
 *  second is its exact complement: one or the other always holds. */
export const PHONE_MEDIA = "(pointer: coarse) and (max-device-width: 520px), (pointer: coarse) and (max-device-height: 520px)";
export const NOT_PHONE_MEDIA = "(pointer: fine), (pointer: none), (min-device-width: 521px) and (min-device-height: 521px)";
const noSubscribe = () => () => {};
const serverFalse = () => false;
/** `onPhone` for render: false on the server and while hydrating, then the
 *  device's own answer (it does not change while the page is open). */
export const useOnPhone = () => useSyncExternalStore(noSubscribe, onPhone, serverFalse);

/** A transparent pixel: what a waiting picture shows (it is hidden anyway). */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/** True where a room's pictures come down in the background round (a laptop,
 *  the page settled — Flythrough): they load at once, not lazily. ⚠ Since
 *  2026-12-01 a room more than a step away is not rendered (Flythrough's
 *  content-visibility), and a lazy picture in a room not rendered waits —
 *  which would have ended the laptop's background round for them. */
export const EagerContext = createContext(false);

/** True once the visitor has come within a step of a room, or is flying to it.
 *  A laptop's background round brings every room's pictures (NearContext) from
 *  the first slide on; the long films — the Tata turn's 49 frames, the caged
 *  bird's film, 5.2 MB of the 17.5 — wait for this instead (2026-12-29, owner:
 *  "fast loading"). Outside the slides it is true. */
export const ReachContext = createContext(true);

/** next/image, holding its download until its room is near — and drawing a
 *  PNG's lean WebP where it has one (`leanSrc`). */
export function RoomImage({ src, alt, ...rest }: ImageProps) {
  const near = useContext(NearContext);
  const eager = useContext(EagerContext) && !rest.priority && rest.loading === undefined;
  return <Image {...rest} alt={alt} src={near ? leanSrc(src) : BLANK} {...(eager ? { loading: "eager" as const } : {})} />;
}

// ── The page's own milestones.

//   loaded   the window's load event — the page's own downloads are done;
//   up       …and on the home page, the photo is on screen too — both halves
//            in (PortraitOrb) and its fade-in finished (HeroStage): the
//            first screen is up, and the background downloads
//            may start. Until then they would compete with it — and the
//            photo only appears once the page's code has run, after load;
//   settled  the brain's frames are in (BrainSequence), or long overdue: the
//            rest of the rooms' pictures may come.

let loaded = false;
let photoShown = false;
const photoParts = new Set<string>();
let up = false;
let settled = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((f) => f());

/** If the photo never reports (it always should), the first screen counts as
 *  up this long after the load. */
const UP_FALLBACK_MS = 5000;
/** If the brain's frames are slow, the rooms do not wait on them past this. */
const SETTLE_FALLBACK_MS = 10000;

const checkUp = () => {
  if (up || !loaded || !photoShown) return;
  up = true;
  notify();
  window.setTimeout(markBrainFramesIn, SETTLE_FALLBACK_MS);
};

/** The photo is on screen: called with "loaded" when both halves are in
 *  (PortraitOrb), with "settled" when its fade-in has finished (HeroStage) —
 *  both, and it is. With no part, it is outright (the fallback). */
export function markPhotoShown(part?: "loaded" | "settled") {
  if (photoShown) return;
  if (part) {
    photoParts.add(part);
    if (photoParts.size < 2) return;
  }
  photoShown = true;
  checkUp();
}

/** The brain's frames are all in (BrainSequence): the rooms' turn. */
export function markBrainFramesIn() {
  if (settled) return;
  settled = true;
  notify();
}

if (typeof window !== "undefined") {
  const onLoad = () => {
    loaded = true;
    notify();
    checkUp();
    window.setTimeout(() => markPhotoShown(), UP_FALLBACK_MS);
  };
  if (document.readyState === "complete") onLoad();
  else window.addEventListener("load", onLoad, { once: true });
}

/** Calls `cb` once the first screen is up (now, if it is). Returns a stop. */
export function whenFirstScreenUp(cb: () => void): () => void {
  if (up) {
    cb();
    return () => {};
  }
  const f = () => {
    if (!up) return;
    listeners.delete(f);
    cb();
  };
  listeners.add(f);
  return () => listeners.delete(f);
}

function useMilestone(read: () => boolean) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const f = () => setV(read());
    f();
    listeners.add(f);
    return () => {
      listeners.delete(f);
    };
  }, [read]);
  return v;
}

const readLoaded = () => loaded;
const readUp = () => up;
const readSettled = () => settled;

/** The page has loaded: its own downloads are done (any page). */
export const usePageLoaded = () => useMilestone(readLoaded);
/** The home page's first screen is up — loaded, and the photo showing. */
export const useFirstScreenUp = () => useMilestone(readUp);
/** …and the brain's frames are in (or long overdue): everything else may come. */
export const usePageSettled = () => useMilestone(readSettled);
