/**
 * The home page's PNGs that have a WebP beside them, drawn at the size the home
 * page shows them — written by scripts/prepare-lean-pngs.mjs (do not edit;
 * re-run it). RoomImage draws the WebP for any PNG listed here; the client
 * pages keep the PNG.
 */
export const LEAN_PNGS: ReadonlySet<string> = new Set([
  "/chess/images/logo.png",
  "/content/career/abs.png",
  "/content/career/newsmobile.png",
  "/content/clients/abs/abs-logo.png",
  "/content/clients/abs/brands/al-fakher.png",
  "/content/clients/abs/brands/beamer.png",
  "/content/clients/abs/brands/death-row-vapes.png",
  "/content/clients/abs/brands/diamond-shruumz.png",
  "/content/clients/abs/brands/elf-bar.png",
  "/content/clients/abs/brands/puffco.png",
  "/content/clients/abs/brands/stiiizy.png",
  "/content/clients/abs/brands/stundenglass.png",
  "/content/clients/abs/brands/tyson-2.png",
  "/content/clients/abs/kartpipe-logo-black.png",
  "/content/clients/azoth-biotech/brand/brands/white/kavaka.png",
  "/content/clients/azoth-biotech/brand/brands/white/mushroomworks-gear.png",
  "/content/clients/azoth-biotech/brand/brands/white/mycoactive.png",
  "/content/clients/azoth-biotech/brand/brands/white/naturalist.png",
  "/content/clients/azoth-biotech/brand/logo-azoth.png",
  "/content/clients/freelance/logos/leder.png",
  "/content/clients/freelance/logos/maxbox.png",
  "/content/clients/freelance/logos/tsus.png",
  "/content/clients/tata-iis/brand/iisa.png",
  "/content/clients/tata-iis/brand/iism.png",
  "/content/clients/uid/brand/uid-logo.png",
  "/content/clients/vivid/vivid-mark.png",
  "/content/clients/zabraku-media/clients/casa-playa-grey.png",
  "/content/clients/zabraku-media/clients/rkb-grey.png",
  "/content/clients/zabraku-media/zabraku-logo-dark.png",
  "/content/icons/chess.png",
  "/content/logofolio/betright365.png",
  "/content/logofolio/fabs.png",
  "/content/logofolio/first-divine.png",
  "/content/logofolio/iis-ahmedabad.png",
  "/content/logofolio/iis-mumbai.png",
  "/content/logofolio/kavaka.png",
  "/content/logofolio/komono.png",
  "/content/logofolio/luzid.png",
  "/content/logofolio/mushroomworks.png",
  "/content/logofolio/mycoactive.png",
  "/content/logofolio/mycoveda.png",
  "/content/logofolio/naturalist.png",
  "/content/logofolio/puran-studios.png",
  "/content/logofolio/tata-iis.png",
  "/content/tools/lemonpeel.png",
  "/content/tools/leonardo.png",
  "/content/tools/postshot.png",
]);

/** The WebP for a PNG listed above; anything else, as it is. */
export function leanSrc<T>(src: T): T {
  return typeof src === "string" && LEAN_PNGS.has(src) ? (src.replace(/\.png$/i, ".webp") as T) : src;
}
