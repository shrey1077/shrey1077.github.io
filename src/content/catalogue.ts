/**
 * Content readers — the data-driven catalogue & photography system.
 *
 * ⚠ SERVER-ONLY. Uses `node:fs`; import it only from Server Components /
 * route-level code. (If it ever leaks into a client bundle the build fails
 * loudly on the `node:fs` import — by design.)
 *
 * THE CONTRACT (docs/CONTENT_GUIDE.md):
 * Content lives on the filesystem, not in code. Under
 * `public/content/clients/<slug>/`:
 *
 *   catalogue/<Category Name>/     → one catalogue category per folder
 *   photography/<Collection Name>/ → one photo collection per folder
 *   brand/                         → logo & guideline assets
 *
 * Folder name = display name. Dropping in a NEW FOLDER creates a new catalogue
 * card / collection with no code changes (live in dev; picked up at the next
 * build in production, since pages are statically generated). Files inside a
 * folder are its assets. Optional `_meta.json` per folder refines order &
 * description. Dotfiles, `.gitkeep`, and `_`-prefixed entries are ignored.
 *
 * These readers are the stable interface future presentation layers (the
 * immersive gallery) build on: swap the component, keep the data contract.
 */

import fs from "node:fs";
import path from "node:path";
import { artShows } from "@/constants/artCull";
import { onSite } from "@/constants/tataCull";
import { AUTHORED_MARKS } from "@/constants/logofolio";

const CONTENT_ROOT = path.join(process.cwd(), "public", "content", "clients");

/* -- Types (the stable data contract) ------------------------------------ */

export interface CatalogueCategory {
  /** URL-safe id derived from the folder name (used in the route). */
  id: string;
  /** Display name = the folder name, verbatim. */
  name: string;
  /** Optional blurb from `_meta.json`. */
  description?: string;
  /** Longer narrative from `_meta.json` — the work explained (category page). */
  story?: string;
  /** Number of asset files inside (recursive). */
  assetCount: number;
  /** Public URL of the first image found, if any (future card covers). */
  coverUrl?: string;
}

export type AssetKind = "image" | "video" | "document" | "other";

export interface ContentAsset {
  name: string;
  /** Public URL (served from /public). */
  url: string;
  kind: AssetKind;
  /** The small copy a grid shows in place of the file; the viewer opens `url`.
   *  Absent where there is none (scripts/make-catalogue-thumbs.mjs). */
  thumb?: string;
}

export interface PhotoCollection {
  id: string;
  name: string;
  description?: string;
  assetCount: number;
  /** Image assets, ready for a gallery component. */
  images: ContentAsset[];
}

interface FolderMeta {
  order?: number;
  description?: string;
  /** Longer narrative paragraph — the work explained (category pages). */
  story?: string;
  /** Filename of the image that fronts the category card. */
  cover?: string;
  /** Collection presentation voice (sections/ tree — types/experience.ts). */
  presentation?: string;
  /** filename → one-line caption. Key order doubles as curation order. */
  captions?: Record<string, string>;
  /** Filenames that are portrait-oriented (video-wall tiles). */
  portrait?: string[];
  /** Raises the seven-artifact ceiling for this category. Set it only where a
   *  body of work is a DOCUMENT rather than a curated selection — a deck's
   *  pages are a sequence, and keeping seven of them loses the thing itself. */
  maxVisible?: number;
  /** Lifts the ceiling entirely AND paginates on scroll: the category keeps
   *  every asset, this many are on screen, and the next batch arrives as the
   *  reader reaches the end. For documents that are long as well as whole. */
  revealStep?: number;
  /** false hides the per-image caption line, for collections shown as plain
   *  plates rather than annotated ones. Defaults to true. */
  showCaptions?: boolean;
}

/* -- Filesystem helpers -------------------------------------------------- */

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".svg"]);
const VIDEO_EXT = new Set([".mp4", ".webm", ".mov"]);
const DOCUMENT_EXT = new Set([".pdf", ".pptx", ".ppt", ".doc", ".docx", ".key"]);

function assetKind(fileName: string): AssetKind {
  const ext = path.extname(fileName).toLowerCase();
  if (IMAGE_EXT.has(ext)) return "image";
  if (VIDEO_EXT.has(ext)) return "video";
  if (DOCUMENT_EXT.has(ext)) return "document";
  return "other";
}

/** Hidden/system entries never count as content. */
function isContentEntry(name: string): boolean {
  return !name.startsWith(".") && !name.startsWith("_");
}

function listDirs(dir: string): string[] {
  try {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && isContentEntry(e.name))
      .map((e) => e.name);
  } catch {
    return []; // missing directory = simply no content yet
  }
}

function listFiles(dir: string): string[] {
  try {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile() && isContentEntry(e.name))
      .map((e) => e.name);
  } catch {
    return [];
  }
}

/** Recursive asset count (categories may organize assets into subfolders). */
function countFilesDeep(dir: string): number {
  let count = listFiles(dir).length;
  for (const sub of listDirs(dir)) count += countFilesDeep(path.join(dir, sub));
  return count;
}

/** A catalogue folder's own files, less any taken off the whole site. */
function listCatalogueFiles(slug: string, folder: string): string[] {
  return listFiles(clientDir(slug, "catalogue", folder)).filter((f) =>
    onSite(publicUrl("content", "clients", slug, "catalogue", folder, f)),
  );
}

/** How many pieces a category holds, less any taken off the whole site. */
function countCatalogueFiles(slug: string, folder: string): number {
  const dir = clientDir(slug, "catalogue", folder);
  return countFilesDeep(dir) - (listFiles(dir).length - listCatalogueFiles(slug, folder).length);
}

function readMeta(dir: string): FolderMeta {
  try {
    const raw = fs.readFileSync(path.join(dir, "_meta.json"), "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed as FolderMeta;
  } catch {
    // no meta / malformed meta → defaults; folders must never break the page
  }
  return {};
}

/** Folder name → URL-safe route id ("Brand Guidelines" → "brand-guidelines"). */
export function folderToId(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Public URL for a file under /public, with each segment encoded. */
function publicUrl(...segments: string[]): string {
  return "/" + segments.map(encodeURIComponent).join("/");
}

function clientDir(slug: string, ...rest: string[]): string {
  return path.join(CONTENT_ROOT, slug, ...rest);
}

/** Whether a small copy is on disk, and lighter than its original. */
function isLighter(copy: string, original: string): boolean {
  try {
    return fs.statSync(copy).size < fs.statSync(original).size;
  } catch {
    return false; // no copy: the grid shows the file itself
  }
}

/* -- Readers ------------------------------------------------------------- */

/** All catalogue categories for a client, ordered by meta then name. */
export function readCatalogue(slug: string): CatalogueCategory[] {
  const root = clientDir(slug, "catalogue");
  return listDirs(root)
    .map((folder) => {
      const dir = path.join(root, folder);
      const meta = readMeta(dir);
      const files = listCatalogueFiles(slug, folder);
      // Card cover: the meta's pick when it exists on disk, else first image.
      const cover =
        (meta.cover && files.includes(meta.cover) && meta.cover) ||
        files.find((f) => assetKind(f) === "image");
      return {
        id: folderToId(folder),
        name: folder,
        description: meta.description,
        assetCount: countCatalogueFiles(slug, folder),
        coverUrl: cover
          ? publicUrl("content", "clients", slug, "catalogue", folder, cover)
          : undefined,
        order: meta.order ?? Number.MAX_SAFE_INTEGER,
      };
    })
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
    .map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      assetCount: c.assetCount,
      coverUrl: c.coverUrl,
    }));
}

export interface ArtCollection {
  /** Folder name, verbatim — the collection's title. */
  name: string;
  images: string[];
  /** A smaller copy of the first image, for the collection's tile: `_cover`
   *  (scripts/make-catalogue-thumbs.mjs), else the slide's (`_slide`). */
  cover?: string;
}

/** The Art room, one collection per folder under `public/content/art`
 *  (Painting, Craft, …), less what the owner took off (artCull). Empty until
 *  those folders have images. */
export function readArtCollections(): ArtCollection[] {
  const root = path.join(process.cwd(), "public", "content", "art");
  return listDirs(root)
    .map((folder) => {
      const dir = path.join(root, folder);
      const files = listFiles(dir)
        .filter((f) => assetKind(f) === "image" && artShows(folder, f))
        .sort();
      const small = files[0] && `${path.parse(files[0]).name}.webp`;
      const from = small && ["_cover", "_slide"].find((d) => isLighter(path.join(dir, d, small), path.join(dir, files[0])));
      return {
        name: folder,
        images: files.map((f) => publicUrl("content", "art", folder, f)),
        ...(small && from ? { cover: publicUrl("content", "art", folder, from, small) } : {}),
      };
    })
    .filter((c) => c.images.length > 0);
}

/** Board marks, trimmed to their ink and sized to match one another.
 *
 *  Keyed by the mark's ORIGINAL url, so nothing that references a logo has to
 *  change: `clients.ts` and the logofolio manifest keep pointing at the files
 *  they always did, and the board swaps in the trimmed art and the matched
 *  scale in one place. Generated by scripts/prepare_logo_marks.py; an empty
 *  result simply means the board falls back to the untrimmed files. */
export interface MarkPlate {
  url: string;
  scale: number;
  /** Intrinsic size of the TRIMMED art. The Logofolio wall re-solves its own
   *  sizing from this, because it seats marks in a square-ish cell where a
   *  different dimension binds than in the board's wide box. */
  w: number;
  h: number;
}

export function readMarkPlates(): Record<string, MarkPlate> {
  const file = path.join(process.cwd(), "public", "content", "marks", "_marks.json");
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!parsed || typeof parsed !== "object") return {};
    const out: Record<string, MarkPlate> = {};
    for (const [key, v] of Object.entries(parsed as Record<string, MarkPlate>)) {
      if (
        v &&
        typeof v.url === "string" &&
        typeof v.scale === "number" &&
        typeof v.w === "number" &&
        typeof v.h === "number"
      ) {
        out[key] = v;
      }
    }
    return out;
  } catch {
    return {};
  }
}

/** One case-study category's plates — curated order and intrinsic dimensions
 *  from the prepare script's `_plates.json`, falling back to whatever webp is
 *  on disk. Lifted out of CaseStudyExperience on 2026-08-20 so the homepage's
 *  Projects preview can read the same plates the client pages do. `thumb` is
 *  the coverflow card's copy, in `_thumbs` (scripts/make-catalogue-thumbs.mjs). */
export function readCasePlates(
  slug: string,
  folder: string,
): { url: string; w: number; h: number; name: string; thumb?: string }[] {
  const dir = clientDir(slug, "work", folder);
  const base = `/content/clients/${slug}/work/${folder}`;
  const small = (file: string) => {
    const copy = `_thumbs/${path.parse(file).name}.webp`;
    return isLighter(path.join(dir, copy), path.join(dir, file)) ? { thumb: `${base}/${copy}` } : {};
  };
  try {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(dir, "_plates.json"), "utf8"),
    ) as { src: string; w: number; h: number; name?: string }[];
    return manifest
      .filter((p) => fs.existsSync(path.join(dir, p.src)))
      .map((p) => ({ url: `${base}/${p.src}`, w: p.w, h: p.h, name: p.name ?? p.src, ...small(p.src) }));
  } catch {
    try {
      return fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".webp"))
        .sort()
        .map((f) => ({ url: `${base}/${f}`, w: 1400, h: 933, name: f, ...small(f) }));
    } catch {
      return [];
    }
  }
}

/** One publication's rendered pages, in order, from
 *  `public/content/publications/<slug>`. Empty for the text-only entries and
 *  for anything the pipeline has not rendered — callers read an empty result as
 *  "not a page-turner", never as an error. */
export function readPublicationPages(slug: string): string[] {
  const dir = path.join(process.cwd(), "public", "content", "publications", slug);
  return listFiles(dir)
    .filter((f) => assetKind(f) === "image")
    .sort()
    .map((f) => publicUrl("content", "publications", slug, f));
}

/** A rendered page and its size in pixels (0 × 0 if its header could not be
 *  read — callers fall back to a usual page shape). */
export interface PublicationPage {
  src: string;
  w: number;
  h: number;
}

/** A WebP's or PNG's size, from its header alone — the pages are WebP; no
 *  image library needed at build time. */
function imageSize(file: string): { w: number; h: number } {
  try {
    const fd = fs.openSync(file, "r");
    const b = Buffer.alloc(32);
    fs.readSync(fd, b, 0, 32, 0);
    fs.closeSync(fd);
    if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
      const chunk = b.toString("ascii", 12, 16);
      if (chunk === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
      if (chunk === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
      if (chunk === "VP8L") return { w: 1 + (b[21] | ((b[22] & 0x3f) << 8)), h: 1 + ((b[22] >> 6) | (b[23] << 2) | ((b[24] & 0x0f) << 10)) };
    }
    if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  } catch {
    // unreadable — the caller's usual shape stands in
  }
  return { w: 0, h: 0 };
}

/** One publication's pages, as readPublicationPages gives them, each with its
 *  size — for a reader whose window takes the shape of the page in it. */
export function readPublicationPageSizes(slug: string): PublicationPage[] {
  const dir = path.join(process.cwd(), "public", "content", "publications", slug);
  return listFiles(dir)
    .filter((f) => assetKind(f) === "image")
    .sort()
    .map((f) => ({ src: publicUrl("content", "publications", slug, f), ...imageSize(path.join(dir, f)) }));
}

export interface LogoMark {
  slug: string;
  name: string;
  /** "light" marks are white artwork and need a dark ground behind them. */
  tone: "light" | "dark";
  url: string;
}

/** The Logofolio wall — every mark, normalised to one ink area by
 *  `scripts/prepare-logofolio.mjs`. Empty until that script has run. */
export function readLogofolio(): LogoMark[] {
  const dir = path.join(process.cwd(), "public", "content", "logofolio");
  let manifest: { slug: string; name: string; tone: string }[] = [];
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(path.join(dir, "_manifest.json"), "utf8"));
    if (Array.isArray(parsed)) manifest = parsed as typeof manifest;
  } catch {
    // no manifest yet — an entry can still resolve through its own `url`
  }
  const byslug = new Map(manifest.map((m) => [m.slug, m]));

  // ⚠ AUTHORED_MARKS both FILTERS and ORDERS. The wall shows only marks the
  // owner drew, in the order they named them — never just whatever the folder
  // happens to hold. A named mark whose file is missing is skipped silently, so
  // the list can name work before its artwork lands.
  return AUTHORED_MARKS.flatMap((want) => {
    const entry = byslug.get(want.slug);
    if (want.url) {
      const onDisk = path.join(process.cwd(), "public", ...want.url.split("/").filter(Boolean));
      if (!fs.existsSync(onDisk)) return [];
      return [{
        slug: want.slug,
        name: want.name ?? entry?.name ?? want.slug,
        tone: (entry?.tone === "light" ? "light" : "dark") as "light" | "dark",
        url: want.url,
      }];
    }
    if (!entry || !fs.existsSync(path.join(dir, `${want.slug}.png`))) return [];
    return [{
      slug: entry.slug,
      name: want.name ?? entry.name,
      tone: (entry.tone === "light" ? "light" : "dark") as "light" | "dark",
      url: publicUrl("content", "logofolio", `${entry.slug}.png`),
    }];
  });
}

/** One category (by route id) with its direct assets. Null if unknown. */
export function readCatalogueCategory(
  slug: string,
  categoryId: string,
): {
  category: CatalogueCategory;
  assets: CollectionAsset[];
  curated: boolean;
  maxVisible?: number;
  revealStep?: number;
  showCaptions?: boolean;
} | null {
  const root = clientDir(slug, "catalogue");
  const folder = listDirs(root).find((f) => folderToId(f) === categoryId);
  if (!folder) return null;

  const dir = path.join(root, folder);
  const meta = readMeta(dir);
  const captionOrder = Object.keys(meta.captions ?? {});
  const curationIndex = (file: string) => {
    const i = captionOrder.indexOf(file);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  // A picture's small copy: in `_thumbs` beside it, or — Tata IIS, whose page
  // has them already (prepare-tata-thumbs.mjs) — in `thumbs/<category id>`.
  const small = (file: string) => {
    if (assetKind(file) !== "image") return {};
    const copy = `${path.parse(file).name}.webp`;
    if (isLighter(path.join(dir, "_thumbs", copy), path.join(dir, file)))
      return { thumb: publicUrl("content", "clients", slug, "catalogue", folder, "_thumbs", copy) };
    if (isLighter(clientDir(slug, "thumbs", categoryId, copy), path.join(dir, file)))
      return { thumb: publicUrl("content", "clients", slug, "thumbs", categoryId, copy) };
    return {};
  };
  const assets: CollectionAsset[] = listCatalogueFiles(slug, folder)
    .sort((a, b) => curationIndex(a) - curationIndex(b) || a.localeCompare(b))
    .map((file) => ({
      name: path.parse(file).name,
      url: publicUrl("content", "clients", slug, "catalogue", folder, file),
      kind: assetKind(file),
      caption: meta.captions?.[file],
      portrait: meta.portrait?.includes(file) || undefined,
      ...small(file),
    }));

  return {
    maxVisible: meta.maxVisible,
    revealStep: meta.revealStep,
    showCaptions: meta.showCaptions,
    /** True when the meta names a caption order — i.e. the sequence is a
     *  deliberate choice rather than whatever the filesystem returned. */
    curated: Object.keys(meta.captions ?? {}).length > 0,
    category: {
      id: categoryId,
      name: folder,
      description: meta.description,
      story: meta.story,
      assetCount: countCatalogueFiles(slug, folder),
      coverUrl: assets.find((a) => a.kind === "image")?.url,
    },
    assets,
  };
}

/** All photography collections for a client, with their images. */
export function readPhotography(slug: string): PhotoCollection[] {
  const root = clientDir(slug, "photography");
  return listDirs(root)
    .map((folder) => {
      const dir = path.join(root, folder);
      const meta = readMeta(dir);
      const images = listFiles(dir)
        .filter((f) => assetKind(f) === "image")
        .map((file) => ({
          name: file,
          url: publicUrl("content", "clients", slug, "photography", folder, file),
          kind: "image" as const,
        }));
      return {
        id: folderToId(folder),
        name: folder,
        description: meta.description,
        assetCount: countFilesDeep(dir),
        images,
        order: meta.order ?? Number.MAX_SAFE_INTEGER,
      };
    })
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
    .map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      assetCount: c.assetCount,
      images: c.images,
    }));
}

/* -- Folder-driven sections (Tata IIS build) ----------------------------- */

import type {
  CollectionAsset,
  CollectionPresentation,
  FolderSection,
} from "@/types/experience";

/** "01 The Brand at Scale" → "The Brand at Scale" (prefix orders folders). */
function stripOrderPrefix(name: string): string {
  return name.replace(/^\d+\s+/, "");
}

const PRESENTATIONS = new Set<CollectionPresentation>([
  "strip", "grid", "publication", "showcase", "pairs", "row", "video-wall",
]);

function asPresentation(value: string | undefined): CollectionPresentation {
  return PRESENTATIONS.has(value as CollectionPresentation)
    ? (value as CollectionPresentation)
    : "grid";
}

/**
 * All folder-driven sections for a client, from
 * `public/content/clients/<slug>/sections/<Section>/<Collection>/…`.
 *
 * Section and collection metas follow the same `_meta.json` contract as the
 * catalogue; collections add `presentation`, `captions` (whose key order is
 * the curation order) and `portrait`. Empty/missing tree → [] (the composing
 * page then falls back to the catalogue plan).
 */
export function readSections(slug: string): FolderSection[] {
  const root = clientDir(slug, "sections");
  return listDirs(root)
    .map((section) => {
      const sectionDir = path.join(root, section);
      const sectionMeta = readMeta(sectionDir);
      const collections = listDirs(sectionDir)
        .map((folder) => {
          const dir = path.join(sectionDir, folder);
          const meta = readMeta(dir);
          const captionOrder = Object.keys(meta.captions ?? {});
          const curationIndex = (file: string) => {
            const i = captionOrder.indexOf(file);
            return i === -1 ? Number.MAX_SAFE_INTEGER : i;
          };
          const assets: CollectionAsset[] = listFiles(dir)
            .sort(
              (a, b) => curationIndex(a) - curationIndex(b) || a.localeCompare(b),
            )
            .map((file) => ({
              name: path.parse(file).name,
              url: publicUrl("content", "clients", slug, "sections", section, folder, file),
              kind: assetKind(file),
              caption: meta.captions?.[file],
              portrait: meta.portrait?.includes(file) || undefined,
            }));
          return {
            id: folderToId(folder),
            name: stripOrderPrefix(folder),
            description: meta.description,
            presentation: asPresentation(meta.presentation),
            assets,
            order: meta.order ?? Number.MAX_SAFE_INTEGER,
          };
        })
        .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
        .map((c) => ({
          id: c.id,
          name: c.name,
          description: c.description,
          presentation: c.presentation,
          assets: c.assets,
        }));
      return {
        id: folderToId(section),
        name: section,
        description: sectionMeta.description,
        collections,
        order: sectionMeta.order ?? Number.MAX_SAFE_INTEGER,
      };
    })
    .filter((s) => s.collections.length > 0)
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
    .map((s) => ({
      id: s.id,
      name: s.name,
      description: s.description,
      collections: s.collections,
    }));
}
