/**
 * make-new-year-sticker — the home page's New Year sticker (NewYearSticker;
 * owner, 2026-12-31), as one SVG. In the site's own terms since the same day
 * (owner: "the sticker should match the website theme"; it was a brush script
 * on a black cut-out): the words in Digibra, the name's and the PORTFOLIO
 * mark's face, drawn as outlines so nothing waits for a font; the year in the
 * band's squares, black for the logic half and the rainbow for the
 * imagination half, as the band and the headline split; on the buttons' white
 * with their black line.
 *
 *   node scripts/make-new-year-sticker.cjs 2027
 *
 * ⚠ The year is drawn in squares, not in Digibra: its 7 reads as a 1.
 */
const fs = require("fs");
const path = require("path");
const fontkit = require("next/dist/compiled/@next/font/dist/fontkit");
const create = fontkit.create ?? fontkit.default?.create ?? fontkit.default ?? fontkit;

const YEAR = process.argv[2] ?? "2027";
const OUT = `public/content/festive/new-year-${YEAR}.svg`;
const face = create(fs.readFileSync("public/fonts/digibra.woff2"));

const LETTER = { moveTo: "M", lineTo: "L", quadraticCurveTo: "Q", bezierCurveTo: "C", closePath: "Z" };
/** A word as a path, `w` wide with its ink's top left at x0,y0; and its height. */
function word(text, w, x0, y0, track = 0) {
  const run = face.layout(text);
  let x = 0;
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  const parts = [];
  run.glyphs.forEach((g, i) => {
    const X = x + (run.positions[i].xOffset || 0);
    if (g.path.commands.length) {
      const b = g.path.bbox;
      box[0] = Math.min(box[0], X + b.minX);
      box[1] = Math.min(box[1], -b.maxY);
      box[2] = Math.max(box[2], X + b.maxX);
      box[3] = Math.max(box[3], -b.minY);
    }
    for (const c of g.path.commands) parts.push([c.command, c.args.map((a, j) => (j % 2 ? -a : a + X))]);
    x += run.positions[i].xAdvance + track * face.unitsPerEm;
  });
  const k = w / (box[2] - box[0]);
  return {
    d: parts.map(([c, a]) => LETTER[c] + a.map((v, j) => Math.round((v - box[j % 2]) * k + (j % 2 ? y0 : x0))).join(" ")).join(""),
    h: Math.round((box[3] - box[1]) * k),
  };
}

/** The digits, five squares by seven. */
const DIGIT = {
  0: "01110 11011 11011 11011 11011 11011 01110", 1: "00110 01110 00110 00110 00110 00110 01111",
  2: "11110 00011 00011 01110 11000 11000 11111", 3: "11110 00011 00011 01110 00011 00011 11110",
  4: "11011 11011 11011 11111 00011 00011 00011", 5: "11111 11000 11000 11110 00011 00011 11110",
  6: "01111 11000 11000 11110 11011 11011 01110", 7: "11111 00011 00011 00110 00110 01100 01100",
  8: "01110 11011 11011 01110 11011 11011 01110", 9: "01110 11011 11011 01111 00011 00011 11110",
};
const RAINBOW = ["#ff2e8b", "#ff8a00", "#f5c518", "#7fbf2e", "#00a6a6", "#3f6ad8", "#7a3fb0"];
/** The rainbow at t (0–1), its stops blended. */
const paint = (t) => {
  const p = Math.min(Math.max(t, 0), 1) * (RAINBOW.length - 1), i = Math.min(Math.floor(p), RAINBOW.length - 2);
  const ch = (h, n) => parseInt(h.slice(1 + n * 2, 3 + n * 2), 16);
  return "#" + [0, 1, 2].map((n) => Math.round(ch(RAINBOW[i], n) + (ch(RAINBOW[i + 1], n) - ch(RAINBOW[i], n)) * (p - i)).toString(16).padStart(2, "0")).join("");
};
const INK = "#111";
/** The logic half's squares: black, one in three a shade up, as on the band. */
const GREY = [INK, INK, "#3d3d3d"];

const X = 75, W = 500, CELL = W / 23;
const happy = word("HAPPY", W, X, 78);
const ny = word("NEW YEAR", W, X, 78 + happy.h + 34);
const top = 78 + happy.h + 34 + ny.h + 42;
let squares = "";
[...YEAR].forEach((d, n) =>
  DIGIT[d].split(" ").forEach((row, j) =>
    [...row].forEach((on, i) => {
      if (on !== "1") return;
      const col = n * 6 + i;
      const c = n < 2 ? GREY[(col * 7 + j * 5) % 3] : paint((col - 12) / 10);
      squares += `<path fill="${c}" d="M${+(X + col * CELL).toFixed(1)} ${+(top + j * CELL).toFixed(1)}h${+(CELL - 2.6).toFixed(1)}v${+(CELL - 2.6).toFixed(1)}h-${+(CELL - 2.6).toFixed(1)}z"/>`;
    }),
  ),
);
const H = Math.round(top + 7 * CELL + 38);
const card = (x, fill, more = "") => `<rect x="${20 + x}" y="${20 + x}" width="${610 - 2 * x}" height="${H - 2 * x}" rx="${74 - x}" fill="${fill}"${more}/>`;
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(
  OUT,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 650 ${H + 40}" width="650" height="${H + 40}">${card(0, "#fff")}${card(14, "#fff", ` stroke="${INK}" stroke-width="7"`)}<path d="${happy.d}${ny.d}" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${squares}</svg>\n`,
);
console.log(OUT, `650x${H + 40}`, Math.round(fs.statSync(OUT).size / 1024), "KB");
