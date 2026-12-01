"use client";

/**
 * lazyWalls — the Tata page's interactive pieces, fetched only when shown
 * (2026-12-02, for the home page's Tata tabs — TataTabs).
 *
 * The bands (SystemBand, MockupsBand …) are rendered on the server, on the
 * Tata page and now on the home page too, under the Tata slide's tabs (owner:
 * "lets shift that page back to main slide in form of tabs"). On the Tata
 * page their walls load with it, as ever. On the home page each band is
 * given `lazy`, and uses these stand-ins instead: the wall's own code — and
 * the copy it carries — comes down only when its tab is opened (or the slide
 * is on screen, `preloadTataWalls`), so the home page itself is no heavier
 * by them (owner, standing: "dont make site heavier").
 *
 * While a wall's code is on its way it stands as `data-tab-wait`, which the
 * tabs wait on before they dissolve to it.
 */

import dynamic from "next/dynamic";

const wait = () => <div data-tab-wait className="min-h-[40svh]" />;

export const LazyBrandDecks = dynamic(() => import("@/components/client/tata/BrandDecks").then((m) => m.BrandDecks), { loading: wait });
export const LazyHandbookCircle = dynamic(() => import("@/components/client/tata/HandbookCircle").then((m) => m.HandbookCircle), { loading: wait });
export const LazyFilmFlow = dynamic(() => import("@/components/client/tata/FilmFlow").then((m) => m.FilmFlow), { loading: wait });
export const LazyMockupWall = dynamic(() => import("@/components/client/tata/MockupWall").then((m) => m.MockupWall), { loading: wait });
export const LazyPrintWall = dynamic(() => import("@/components/client/tata/PrintWall").then((m) => m.PrintWall), { loading: wait });
export const LazyRealityWall = dynamic(() => import("@/components/client/tata/RealityWall").then((m) => m.RealityWall), { loading: wait });
export const LazyPhotoStory = dynamic(() => import("@/components/client/tata/PhotoStory").then((m) => m.PhotoStory), { loading: wait });
export const LazyScreenWall = dynamic(() => import("@/components/client/tata/ScreenWall").then((m) => m.ScreenWall), { loading: wait });
export const LazyToolsWall = dynamic(() => import("@/components/client/tata/ToolsWall").then((m) => m.ToolsWall), { loading: wait });
export const LazyCampusTheme = dynamic(() => import("@/components/client/tata/CampusTheme").then((m) => m.CampusTheme), { loading: wait });

let preloaded = false;
/** Fetches every wall's code now, so a tab has it before it is opened. */
export function preloadTataWalls() {
  if (preloaded) return;
  preloaded = true;
  void import("@/components/client/tata/CampusTheme");
  void import("@/components/client/tata/BrandDecks");
  void import("@/components/client/tata/HandbookCircle");
  void import("@/components/client/tata/FilmFlow");
  void import("@/components/client/tata/MockupWall");
  void import("@/components/client/tata/PrintWall");
  void import("@/components/client/tata/RealityWall");
  void import("@/components/client/tata/PhotoStory");
  void import("@/components/client/tata/ScreenWall");
  void import("@/components/client/tata/ToolsWall");
}
