/**
 * walls — the Tata page's interactive pieces, handed to its bands (2026-12-02).
 *
 * The bands (InstituteBand, SystemBand, MockupsBand …) no longer import their
 * walls; they are given them. The Tata page gives them these, loaded with the
 * page as ever (TATA_WALLS). The home page, which shows the same bands under
 * the Tata slide's tabs, gives them stand-ins whose code comes only when a tab
 * is opened (lazyWalls; app/page.tsx). ⚠ Were a band to import a wall itself,
 * that wall's code — and the copy it carries — would be in the HOME page's
 * first download whether or not a tab was ever opened: a page takes in the
 * code of every interactive piece its server parts import (measured, the
 * same day: 34 KB gzipped).
 */

import type { ComponentProps, ComponentType } from "react";
import { BrandDecks } from "@/components/client/tata/BrandDecks";
import { CampusTheme } from "@/components/client/tata/CampusTheme";
import { FilmFlow } from "@/components/client/tata/FilmFlow";
import { HandbookCircle } from "@/components/client/tata/HandbookCircle";
import { MockupWall } from "@/components/client/tata/MockupWall";
import { PhotoStory } from "@/components/client/tata/PhotoStory";
import { PrintWall } from "@/components/client/tata/PrintWall";
import { RealityWall } from "@/components/client/tata/RealityWall";
import { ScreenWall } from "@/components/client/tata/ScreenWall";
import { ToolsWall } from "@/components/client/tata/ToolsWall";

export interface TataWalls {
  Theme: ComponentType<ComponentProps<typeof CampusTheme>>;
  Decks: ComponentType<ComponentProps<typeof BrandDecks>>;
  Circle: ComponentType;
  Film: ComponentType;
  Mockups: ComponentType<ComponentProps<typeof MockupWall>>;
  Print: ComponentType<ComponentProps<typeof PrintWall>>;
  Reality: ComponentType<ComponentProps<typeof RealityWall>>;
  Story: ComponentType<ComponentProps<typeof PhotoStory>>;
  Screens: ComponentType<ComponentProps<typeof ScreenWall>>;
  Tools: ComponentType<ComponentProps<typeof ToolsWall>>;
}

/** The Tata page's own: every wall, loaded with the page. */
export const TATA_WALLS: TataWalls = {
  Theme: CampusTheme,
  Decks: BrandDecks,
  Circle: HandbookCircle,
  Film: FilmFlow,
  Mockups: MockupWall,
  Print: PrintWall,
  Reality: RealityWall,
  Story: PhotoStory,
  Screens: ScreenWall,
  Tools: ToolsWall,
};
