"use client";

/**
 * AllProjectsSlide — the left side's last room: every project, as a wall of
 * marks (owner, 2026-10-16: "Move UID and Vivid pro tech to All Projects
 * Slide (where UID is right now, and include all projects here, some were
 * removed earlier as well). include a logo grid for displaying projects").
 *
 * Each tile is a project's mark (or its name set in type, where it has none)
 * and does what that project can:
 *   · the slides' projects fly to their slide (Luzid and Kartpipe to ABS's);
 *   · Vivid ProTech and Post Grad. UID — slides until now — open their pages;
 *   · the independent commissions open their preview over the page
 *     (ProjectPreview, as on /all-works);
 *   · the chess site opens;
 *   · the marks the owner drew (the logofolio, constants/logofolio — the wall
 *     of them came off the home page earlier) go to the project they belong
 *     to, where one is on the site, and otherwise simply stand.
 * The wall is sized to its room — as many columns as give the largest tiles —
 * so it fits whole at any size, with no scroll. "View All Works" opens the
 * page that lists the commissions at length.
 */

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RoomImage as Image } from "@/components/home/nearness";
import { PixelButton } from "@/components/home/PixelButton";
import { ProjectPreview, type StudyPlate } from "@/components/home/ProjectPreview";
import { ABS_BRANDS, ALL_PROJECTS_ID, LOGIC_SHOWCASE, PAGE_PROJECTS, type Showcase } from "@/constants/showcase";
import type { ProjectStudy } from "@/constants/projectStudies";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { typeVoiceClass } from "@/constants/typography";
import { SlideMessage } from "@/components/home/SlideMessage";

/** An independent commission, with its plates (read on the server). */
export interface WallStudy {
  id: string;
  name: string;
  kind: string;
  logo?: string;
  study: ProjectStudy;
  plates: StudyPlate[];
}
/** A mark the owner drew (readLogofolio). */
export interface WallMark {
  slug: string;
  name: string;
  url: string;
}
export interface Wall {
  studies: WallStudy[];
  marks: WallMark[];
}

type Action = { go: string } | { href: string } | { study: WallStudy } | null;
interface Tile {
  key: string;
  name: string;
  logo?: string;
  action: Action;
}

const META = `${typeVoiceClass("logic", "meta")} text-[0.62rem] tracking-[0.22em] tall-screen:text-[0.75rem] tall-screen:tracking-[0.1em] phone-side:text-[0.78rem] phone-side:tracking-[0.12em] text-neutral-500`;
/** ABS's badge on a clear ground (the strip's sits on white). */
const ABS_LOGO = "/content/clients/abs/abs-logo.png";
/** Where the marks the owner drew belong, where it is on the site. Shown
 *  elsewhere already (on a slide's own tile, or a commission's): left out. */
const MARK_HOME: Record<string, Action> = {
  "iis-ahmedabad": { go: "tata-iis" },
  "iis-mumbai": { go: "tata-iis" },
  mycoveda: { go: "azoth-biotech" },
  mycoactive: { go: "azoth-biotech" },
  kavaka: { go: "azoth-biotech" },
  naturalist: { go: "azoth-biotech" },
  mushroomworks: { go: "azoth-biotech" },
  "puran-studios": { href: "/clients/uid" },
};
const SHOWN_ELSEWHERE = new Set(["tata-iis", "azoth-biotech", "abs", "luzid", "first-divine", "komono", "mycoveda-symbol"]);
/** The chess site — a static site of its own (constants/clients). */
const CHESS: Tile = { key: "chess", name: "Three Steps Ahead", logo: "/chess/images/logo.png", action: { href: "/chess/index.html" } };

/** Marks lifted off the work where none shipped as a file (owner,
 *  2026-10-16: "use original logos wherever possible and use helvetica bold
 *  if not available"; scripts/prepare-freelance-logos.mjs,
 *  prepare-kartpipe-logo.mjs). Sotai and Maler Oswald have none: their names
 *  are set in Helvetica Bold. */
const LIFTED: Record<string, string> = {
  leder: "/content/clients/freelance/logos/leder.png",
  tsus: "/content/clients/freelance/logos/tsus.png",
  maxbox: "/content/clients/freelance/logos/maxbox.png",
  kartpipe: "/content/clients/abs/kartpipe-logo-black.png",
};

/** The tiles' shape, width ÷ height. */
const TILE = 4 / 3;

function tilesOf(wall: Wall): Tile[] {
  const slide = (it: Showcase, go = it.id): Tile => ({
    key: it.id,
    name: it.short,
    logo: it.id === "abs" ? ABS_LOGO : (LIFTED[it.id] ?? it.mark),
    action: { go },
  });
  return [
    ...LOGIC_SHOWCASE.filter((it) => it.id !== ALL_PROJECTS_ID).map((it) => slide(it)),
    ...ABS_BRANDS.map((it) => slide(it, "abs")),
    ...PAGE_PROJECTS.map((it) => ({ key: it.id, name: it.short, logo: it.mark, action: { href: it.report.href ?? "/" } })),
    ...wall.studies.map((s) => ({ key: s.id, name: s.name, logo: s.logo ?? LIFTED[s.id], action: { study: s } })),
    CHESS,
    ...wall.marks.filter((m) => !SHOWN_ELSEWHERE.has(m.slug)).map((m) => ({ key: `mark-${m.slug}`, name: m.name, logo: m.url, action: MARK_HOME[m.slug] ?? null })),
  ];
}

/** How many columns give the largest tiles in a W × H room, and how large. */
function fit(n: number, w: number, h: number, gap: number) {
  let best = { cols: 1, size: 0 };
  for (let cols = 2; cols <= 12; cols++) {
    const rows = Math.ceil(n / cols);
    const tw = (w - gap * (cols - 1)) / cols;
    const th = (h - gap * (rows - 1)) / rows;
    const size = Math.min(tw, th * TILE); // the tile's width
    if (size > best.size) best = { cols, size };
  }
  return best;
}

/** A phone or tablet held upright (2026-12-25; owner: "optimize for each screen so that
 *  the image is max size possible, and text always readable"): the tiles take
 *  the whole width — three across, or four where three would be too low —
 *  rather than keep their 4:3, so the marks and their names are larger. */
function fitPhone(n: number, w: number, h: number, gap: number) {
  const at = (cols: number) => {
    const rows = Math.ceil(n / cols);
    return { cols, size: (w - gap * (cols - 1)) / cols, tileH: (h - gap * (rows - 1)) / rows };
  };
  const three = at(3);
  return w < 520 && three.tileH >= 50 ? three : at(4);
}

export function AllProjectsSlide({ item, wall }: { item: Showcase; wall: Wall }) {
  const tiles = useMemo(() => tilesOf(wall), [wall]);
  const roomRef = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ w: 0, h: 0 });
  const [open, setOpen] = useState<WallStudy | null>(null);
  const [ever, setEver] = useState(false);
  if (open && !ever) setEver(true);

  useLayoutEffect(() => {
    const el = roomRef.current;
    if (!el) return;
    const read = () => setRoom({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // While a commission is open, the page's wheel and keys are its own.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.dataset.modal = "project";
    return () => {
      if (root.dataset.modal === "project") delete root.dataset.modal;
    };
  }, [open]);

  const gap = room.w < 520 ? 6 : 10;
  const phone = room.w > 0 && room.w < 992 && room.h > room.w;
  const box = phone ? fitPhone(tiles.length, room.w, room.h, gap) : null;
  const best = box ?? fit(tiles.length, room.w, room.h, gap);
  const cols = best.cols;
  const tileH = box ? box.tileH : best.size / TILE;
  // As wide as fills the room, so the wall ends on the slide's margins: 4:3
  // tiles stopped short of them where the height ran out first.
  const size = best.size && Math.max(best.size, (room.w - gap * (cols - 1)) / cols);
  const sideways = useMediaQuery("(orientation: landscape) and (pointer: coarse) and (max-height: 44rem)");
  // Names in plain 12px, and in two lines where they need them.
  const plain = !!box || sideways;
  const named = box ? box.cols === 3 || tileH > 64 : tileH > 64;
  // On a computer the name takes the lines it needs, and the mark the rest.
  const flow = named && !plain;

  const act = (a: Action) => {
    if (!a) return;
    if ("go" in a) window.dispatchEvent(new CustomEvent("flythrough:go", { detail: { id: a.go } }));
    else if ("study" in a) setOpen(a.study);
  };

  return (
    <section aria-label={item.name} data-side="logic" className="absolute inset-0 overflow-hidden">
      <div className="slide-frame is-logic phone-top absolute inset-0 flex flex-col">
        <div className="menu-clear mb-3 flex shrink-0 items-end justify-between gap-4 phone-side:mb-2 phone-side:pr-[9rem] [@media(max-height:31.25rem)]:mb-2">
          <div className="phone-side:grid phone-side:grid-cols-[auto_auto] phone-side:items-baseline phone-side:gap-x-5 phone-side:[&>p:first-child]:col-span-2">
            <p className={`${META} [@media(max-height:31.25rem)]:hidden`}>Brand Designs · AI Design · Everything</p>
            <h2 className="face-logic mt-1 text-[clamp(1.4rem,3vw,2.6rem)] leading-none text-neutral-900 [@media(max-height:31.25rem)]:text-[1.15rem]">
              {item.name}
            </h2>
            <SlideMessage id="all-projects" className="mt-2 min-[380px]:phone-up:whitespace-nowrap" />
          </div>
          <p className={`${META} shrink-0 tabular-nums`}>{tiles.length} marks</p>
        </div>
        {/* The wall, sized to its room. */}
        <div ref={roomRef} className="relative min-h-0 flex-1">
          {size > 0 && (
            <ul
              className="absolute inset-0 grid content-center justify-center"
              style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, gridAutoRows: `${tileH}px`, gap }}
            >
              {tiles.map((t) => {
                // On an upright screen, a long name takes two lines.
                const long = plain && t.name.length > size / (sideways ? 6.9 : 6.4);
                const face = flow ? (
                  <span className="absolute inset-x-1.5 bottom-[8%] top-[13%] flex flex-col gap-[0.45rem]">
                    {t.logo ? (
                      <span className="relative mx-[9%] min-h-0 flex-1">
                        <Image src={t.logo} alt="" fill sizes={`${Math.round(size)}px`} className="object-contain" />
                      </span>
                    ) : (
                      <span className="font-helv grid min-h-0 flex-1 place-items-center text-center text-[0.92rem] font-bold leading-tight tracking-[-0.01em] text-neutral-900">{t.name}</span>
                    )}
                    <span className={`${META} line-clamp-2 shrink-0 text-balance text-center !leading-[1.35] !tracking-[0.12em] max-xl:!tracking-[0.03em]`}>{t.name}</span>
                  </span>
                ) : (
                  <>
                    {t.logo ? (
                      <span className={`absolute ${plain && named ? (long ? "inset-x-[8%] bottom-[2.05rem] top-[0.3rem]" : "inset-x-[8%] bottom-[1.4rem] top-[0.4rem]") : "inset-[12%]"}`}>
                        <Image src={t.logo} alt="" fill sizes={`${Math.round(size)}px`} className="object-contain" />
                      </span>
                    ) : (
                      <span className={`font-helv absolute inset-x-2 grid place-items-center text-center font-bold leading-tight tracking-[-0.01em] text-neutral-900 ${plain && named ? "bottom-[1.3rem] top-0 text-[0.86rem]" : "inset-y-1 text-[0.62rem]"}`}>
                        {t.name}
                      </span>
                    )}
                    {named && (
                      <span
                        className="absolute inset-x-1 bottom-[0.25rem] flex items-center justify-center text-center text-[0.75rem] phone-side:inset-x-0.5 phone-side:text-[0.66rem] leading-[1.15] text-neutral-600"
                      >
                        {t.name}
                      </span>
                    )}
                  </>
                );
                const tile =
                  "relative block h-full w-full overflow-hidden rounded-lg bg-white/85 ring-1 ring-neutral-900/10 outline-none backdrop-blur-[2px]";
                if (!t.action) {
                  return (
                    <li key={t.key} title={t.name}>
                      <span className={tile} aria-label={t.name} role="img">
                        {face}
                      </span>
                    </li>
                  );
                }
                const hover = "transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:ring-2 hover:ring-neutral-900 focus-visible:ring-2 focus-visible:ring-neutral-900";
                return (
                  <li key={t.key} title={t.name}>
                    {"href" in t.action ? (
                      <a href={t.action.href} className={`${tile} ${hover}`} aria-label={`${t.name} — open`}>
                        {face}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => act(t.action)}
                        className={`${tile} ${hover}`}
                        aria-label={"study" in t.action ? `${t.name} — preview` : `${t.name} — go to its slide`}
                        aria-haspopup={"study" in t.action ? "dialog" : undefined}
                      >
                        {face}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* The way in to the page that lists them at length. */}
      <div className="absolute bottom-[calc(7svh+0.75rem)] right-4 z-10 sm:right-8 lg:right-[5vw]">
        <PixelButton side="logic" href={item.report.href}>
          {item.report.label} <span aria-hidden>→</span>
        </PixelButton>
      </div>

      {/* A commission's preview, over the page — portalled, as the slide is
          inside the Flythrough's transformed stage. Mounted only once asked
          for: the page is built ahead of time, and a portal would not match
          it when it comes alive. */}
      {ever && createPortal(<ProjectPreview study={open?.study ?? null} plates={open?.plates ?? []} onClose={() => setOpen(null)} />, document.body)}
    </section>
  );
}
