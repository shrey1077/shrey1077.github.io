/**
 * Homepage.
 *
 *   Flythrough   the hero (HeroStage — the brain, the two voices, the pins)
 *                and every room as one flight in depth: each scroll flies the
 *                camera through to the next full-screen slide — one per
 *                project on the left, one per body of work on the right, each
 *                in four quadrants (2026-10-15; constants/showcase.ts). A pin,
 *                a mark in the strip along the top or the sections menu flies
 *                straight to its slide in one step.
 *                Below `lg`, where the pins are hidden, the flythrough's own
 *                rail and scroll are the way in. (SectionNav, the compact
 *                board that used to sit here for those widths, was removed on
 *                2026-10-03 — after the run it only repeated the slides.)
 *   SiteFooter   (~10vh)  minimal contact footer
 *
 * The two-column Designer/Artist showcase that used to sit between the stage
 * and the footer is gone: it was a second, parallel route to the same eight
 * sections, and the pins have replaced it.
 *
 * Stays a Server Component so it can read the content folders (catalogue.ts is
 * node:fs-backed) for Arts & Crafts' pieces and the writings' covers. (The boards that
 * needed the logofolio, the publication covers and the study plates went on
 * 2026-10-15; those now live on their own pages.)
 */

import { HeroStage } from "@/components/home/HeroStage";
import { Flythrough } from "@/components/home/Flythrough";
import { HOME_TYPE } from "@/constants/faces";
import { SiteFooter } from "@/components/footer/SiteFooter";
import { PageGuide } from "@/components/home/PageGuide";
import { Snow } from "@/components/home/Snow";
import { LandscapeLaptop } from "@/components/home/LandscapeLaptop";
import { FIT_SCRIPT } from "@/components/home/landscapeFit";
import { TouchFollow } from "@/components/home/TouchFollow";
import fs from "node:fs";
import path from "node:path";
import { readCasePlates, readLogofolio, readPublicationPageSizes } from "@/content/catalogue";
import { artShows } from "@/constants/artCull";
import { PROJECT_STUDIES, STUDY_CONTENT_SLUG } from "@/constants/projectStudies";
import type { Wall } from "@/components/home/AllProjectsSlide";
import { SIX_WRITINGS } from "@/constants/showcase";
import type { ArtThumb } from "@/components/home/ArtSlide";
import type { Metadata } from "next";
import { SITE } from "@/constants/site";
import { SITE_DESCRIPTION, pageMeta } from "@/constants/seo";
import type { TataTabsData } from "@/components/home/Flythrough";
import { clientExperienceBySlug } from "@/constants/clientExperiences";
import { InstituteBand } from "@/components/client/tata/InstituteBand";
import { SystemBand } from "@/components/client/tata/SystemBand";
import { HandbookBand } from "@/components/client/tata/HandbookBand";
import { MockupsBand } from "@/components/client/tata/MockupsBand";
import { PrintBand } from "@/components/client/tata/PrintBand";
import { RealityBand } from "@/components/client/tata/RealityBand";
import { PhotoStoryBand } from "@/components/client/tata/PhotoStoryBand";
import { DigitalBand } from "@/components/client/tata/DigitalBand";
import type { TataWalls } from "@/components/client/tata/walls";
import {
  LazyBrandDecks,
  LazyCampusTheme,
  LazyFilmFlow,
  LazyHandbookCircle,
  LazyMockupWall,
  LazyPhotoStory,
  LazyPrintWall,
  LazyRealityWall,
  LazyScreenWall,
  LazyToolsWall,
} from "@/components/client/tata/lazyWalls";

/** The Tata bands' walls on the home page: stand-ins whose code comes only
 *  when a tab is opened (walls.ts, lazyWalls). */
const HOME_TATA_WALLS: TataWalls = {
  Theme: LazyCampusTheme,
  Decks: LazyBrandDecks,
  Circle: LazyHandbookCircle,
  Film: LazyFilmFlow,
  Mockups: LazyMockupWall,
  Print: LazyPrintWall,
  Reality: LazyRealityWall,
  Story: LazyPhotoStory,
  Screens: LazyScreenWall,
  Tools: LazyToolsWall,
};

/** The site's own title and preview (constants/seo), and its address. */
export const metadata: Metadata = pageMeta({ path: "/" });

/** Who the site is about, for search engines (schema.org Person). */
const PERSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE.name,
  jobTitle: SITE.role,
  url: SITE.website,
  image: `${SITE.website}/og/og-image.jpg`,
  description: SITE_DESCRIPTION,
  sameAs: [SITE.linkedin],
  // Where the owner is based — for a search near it (2026-11-03).
  address: { "@type": "PostalAddress", addressLocality: SITE.city, addressRegion: SITE.region, addressCountry: "IN" },
};

export default function Home() {
  // Arts & Crafts' slider: the slide-size copies of the pieces it plays, in
  // order, and their sizes (scripts/make-art-slides.mjs writes the list),
  // less what the owner took off (artCull).
  const artThumbs = (JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "public", "content", "art", "_slides.json"), "utf8"),
  ) as ArtThumb[]).filter((t) => artShows(t.collection, t.src));

  // The All Projects wall: the independent commissions with their plates
  // (as /all-works reads them), and the marks the owner drew. Vivid is on
  // the wall as a page of its own, so not as a commission.
  const wall: Wall = {
    studies: PROJECT_STUDIES.filter((s) => s.id !== "vivid").map((s) => ({
      id: s.id,
      name: s.name,
      kind: s.kind,
      logo: s.logo,
      study: s,
      plates: readCasePlates(STUDY_CONTENT_SLUG, s.folder),
    })),
    marks: readLogofolio().map((m) => ({ slug: m.slug, name: m.name, url: m.url })),
  };

  // The six writings' pages, in order, with their sizes — the slide's reader
  // shows them, its window shaped to the page in it (WritingsSlide; the first
  // page was all it took until 2026-10-16).
  const covers = Object.fromEntries(SIX_WRITINGS.map((slug) => [slug, readPublicationPageSizes(slug)]));

  // The Tata slide's tabs (owner, 2026-12-02: "each section (01-08) of the
  // full project page will come as a tab"): the Tata page's own bands, as
  // that page renders them, given walls whose code comes only when a tab is
  // opened (HOME_TATA_WALLS), and only the open tab is ever built.
  const tata: TataTabsData = {
    accent: clientExperienceBySlug("tata-iis")?.brandTheme?.accent ?? "#14279B",
    sections: [
      { id: "institute", num: "01", label: "Institute", node: <InstituteBand walls={HOME_TATA_WALLS} /> },
      { id: "brand", num: "02", label: "Brand", node: <SystemBand walls={HOME_TATA_WALLS} /> },
      { id: "handbook", num: "03", label: "Handbook", node: <HandbookBand walls={HOME_TATA_WALLS} /> },
      { id: "mockups", num: "04", label: "Mockups", node: <MockupsBand walls={HOME_TATA_WALLS} /> },
      { id: "print", num: "05", label: "Print", node: <PrintBand walls={HOME_TATA_WALLS} /> },
      { id: "reality", num: "06", label: "Reality", node: <RealityBand walls={HOME_TATA_WALLS} /> },
      { id: "camera", num: "07", label: "Camera", node: <PhotoStoryBand walls={HOME_TATA_WALLS} /> },
      { id: "digital", num: "08", label: "Digital", node: <DigitalBand walls={HOME_TATA_WALLS} /> },
    ],
  };

  return (
    <main
      className={`w-full bg-gallery ${HOME_TYPE}`}
    >
      {/* A phone held sideways: the laptop layout, scaled — set before the
          first paint (LandscapeLaptop). */}
      <script dangerouslySetInnerHTML={{ __html: FIT_SCRIPT }} />
      <LandscapeLaptop />
      {/* A finger dragged moves the pointer effects as a mouse does. */}
      <TouchFollow />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_LD) }} />
      <Flythrough artThumbs={artThumbs} covers={covers} wall={wall} tata={tata}>
        <HeroStage />
      </Flythrough>
      <SiteFooter />
      {/* A little snow, until 7 January (constants/festive). */}
      <Snow />
      {/* Phones and tablets: the page explained in handwriting, as it opens
          (2026-12-25; owner: "have a page explainer in beginning"). It took
          the place of the suggestion to turn the phone sideways (PortraitHint
          — owner: "remove initial tilt message"; kept, unused). */}
      <PageGuide />
    </main>
  );
}
