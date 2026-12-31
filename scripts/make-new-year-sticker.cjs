/**
 * make-new-year-sticker — the home page's New Year sticker (NewYearSticker;
 * owner, 2026-12-31), as one SVG: the words drawn as outlines in Caveat Brush
 * (SIL Open Font License), so the page fetches no font for it. White and
 * rainbow on the band's black, cut out along the lettering with a white edge,
 * and a pixel firework in the site's squares.
 *
 *   npm run build && node scripts/make-new-year-sticker.cjs 2027
 *
 * Reads the face out of the last build (out/_next/static/media).
 */
const fs = require("fs");
const path = require("path");
const fontkit = require("next/dist/compiled/@next/font/dist/fontkit");
const create = fontkit.create ?? fontkit.default?.create ?? fontkit.default ?? fontkit;

const YEAR = process.argv[2] ?? "2027";
const MEDIA = "out/_next/static/media";
const OUT = `public/content/festive/new-year-${YEAR}.svg`;

let face;
for (const f of fs.readdirSync(MEDIA).filter((n) => n.endsWith(".woff2"))) {
  try {
    const x = create(fs.readFileSync(path.join(MEDIA, f)));
    if (/Caveat ?Brush/i.test(x.familyName) && x.hasGlyphForCodePoint(72) && x.hasGlyphForCodePoint(121)) { face = x; break; }
  } catch {}
}
if (!face) throw new Error("Caveat Brush isn't in the build");

const LETTER = { moveTo: "M", lineTo: "L", quadraticCurveTo: "Q", bezierCurveTo: "C", closePath: "Z" };
/** A word as a path, `w` wide with its ink's top left at x0,y0. */
function word(text, w, x0, y0) {
  const run = face.layout(text);
  let x = 0;
  const box = [Infinity, Infinity, -Infinity];
  const parts = [];
  run.glyphs.forEach((g, i) => {
    const X = x + (run.positions[i].xOffset || 0);
    if (g.path.commands.length) {
      const b = g.path.bbox;
      box[0] = Math.min(box[0], X + b.minX);
      box[1] = Math.min(box[1], -b.maxY);
      box[2] = Math.max(box[2], X + b.maxX);
    }
    for (const c of g.path.commands) parts.push([c.command, c.args.map((a, j) => (j % 2 ? -a : a + X))]);
    x += run.positions[i].xAdvance;
  });
  const k = w / (box[2] - box[0]);
  return parts.map(([c, a]) => LETTER[c] + a.map((v, j) => Math.round((v - box[j % 2]) * k + (j % 2 ? y0 : x0))).join(" ")).join("");
}

const happy = word("Happy", 380, 70, 60);
const newYear = word("New Year", 520, 40, 212);
const year = word(YEAR, 300, 150, 348);
/** The firework: squares on a 14-unit grid. */
const C = 14;
const px = [[3, 0, "#f5c518"], [3, 1, "#f5c518"], [3, 5, "#ff2e8b"], [3, 6, "#ff2e8b"], [0, 3, "#19c3c3"], [1, 3, "#19c3c3"], [5, 3, "#ff8a00"], [6, 3, "#ff8a00"], [1, 1, "#7fd03a"], [5, 1, "#ff5a3c"], [1, 5, "#6f8dff"], [5, 5, "#c07bff"], [3, 3, "#ffffff"]];
const at = (i, j) => `M${474 + i * C} ${92 + j * C}h${C - 2}v${C - 2}h-${C - 2}z`;
const all = happy + newYear + year + px.map(([i, j]) => at(i, j)).join("");
// …and what the words leave open between the lines, filled in.
const fill = "M100 190h430v60h-430z";
const layer = (color, wide) => `<use href="#a" fill="${color}" stroke="${color}" stroke-width="${wide}" stroke-linejoin="round"/>`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -10 650 560" width="650" height="560"><defs><path id="a" d="${all}"/><linearGradient id="r" gradientUnits="userSpaceOnUse" x1="40" x2="560" y1="0" y2="0"><stop stop-color="#ff2e8b"/><stop offset=".22" stop-color="#ff8a00"/><stop offset=".42" stop-color="#f5c518"/><stop offset=".6" stop-color="#7fd03a"/><stop offset=".8" stop-color="#19c3c3"/><stop offset="1" stop-color="#6f8dff"/></linearGradient></defs><g transform="rotate(-6 300 270)">${layer("#d4d4d4", 92)}${layer("#fff", 86)}${layer("#111", 58)}<path d="${fill}" fill="#111"/><path d="${happy}${year}" fill="#fff"/><path d="${newYear}" fill="url(#r)"/>${px.map(([i, j, c]) => `<path d="${at(i, j)}" fill="${c}"/>`).join("")}</g></svg>
`);
console.log(OUT, Math.round(fs.statSync(OUT).size / 1024), "KB");
