"use client";

/**
 * Snow — a minimal snowfall over the home page (owner, 2026-12-24), until
 * 7 January (constants/festive).
 *
 * In the site's own squares: small ones, and a few flakes drawn on a pixel
 * grid. One ice blue, mid-toned, because the slides under it are white, black
 * and navy by turns — white snow would be lost on most of them.
 *
 * Fixed to the screen, over the slides and under the band along the foot and
 * every dialog; it takes no clicks. No snow where motion is turned down, and
 * half as much on a phone.
 *
 * ⚠ ONE CANVAS, not an element per flake: thirty moving elements are thirty
 * layers for the browser to stack on every frame, and on a slow phone (a
 * processor slowed four times) they took a slide's move from 40 to 35 frames
 * a second. Only the flakes' own spots are wiped and drawn again.
 */

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useFestive } from "@/hooks/useFestive";
import { Z_INDEX } from "@/constants/design";

const COUNT = 30;
const COUNT_PHONE = 15;
const PHONE_W = 768;
const INK = "#8fb1d6";
/** The flakes, a character a cell: the drawn ones, large and middling, and a
 *  plain square. `cell` is a cell's size, px. */
const SHAPES = [
  {
    cell: 2,
    rows: [
      "....#....",
      "...###...",
      ".#..#..#.",
      "...###...",
      "#########",
      "...###...",
      ".#..#..#.",
      "...###...",
      "....#....",
    ],
  },
  { cell: 2, rows: ["..#..", ".###.", "#####", ".###.", "..#.."] },
  { cell: 4, rows: ["#"] },
];

/** A steady scatter, 0 … 1: the same snow every time, no two flakes in step. */
const scatter = (i: number, salt: number) => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const flakes = (count: number) =>
  Array.from({ length: count }, (_, i) => {
    // Three in thirteen are drawn flakes, the rest squares.
    const shape = i % 13 === 0 ? 0 : i % 13 === 5 || i % 13 === 9 ? 1 : 2;
    const near = shape === 0 ? 1 : shape === 1 ? 0.7 : scatter(i, 1) * 0.6;
    return {
      shape,
      // Spread across in even lanes, each flake off its lane's middle.
      x: (((i * 11) % count) + 0.15 + scatter(i, 3) * 0.7) / count,
      y: scatter(i, 5),
      // Nearer flakes fall faster: 15 s down the screen, the far ones 28.
      fall: 28 - near * 11 - scatter(i, 2) * 2,
      sway: 8 + near * 18,
      swing: 4 + scatter(i, 4) * 4,
      turn: scatter(i, 6) * Math.PI * 2,
      alpha: 0.55 + near * 0.35,
    };
  });

export function Snow() {
  const festive = useFestive();
  return festive ? <Fall /> : null;
}

function Fall() {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || reduceMotion) return;
    let w = 0;
    let h = 0;
    let k = 1;
    let list = flakes(COUNT);
    let sprites: HTMLCanvasElement[] = [];
    /** Where each flake was drawn last, to wipe: x, y, side, in the canvas's px. */
    let drawn: [number, number, number][] = [];

    const measure = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      k = Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)));
      canvas.width = w * k;
      canvas.height = h * k;
      drawn = [];
      list = flakes(w < PHONE_W ? COUNT_PHONE : COUNT);
      sprites = SHAPES.map(({ cell, rows }) => {
        const s = document.createElement("canvas");
        s.width = s.height = rows.length * cell * k;
        const c = s.getContext("2d");
        if (c) {
          c.fillStyle = INK;
          rows.forEach((row, j) => {
            for (let i = 0; i < row.length; i++) if (row[i] === "#") c.fillRect(i * cell * k, j * cell * k, cell * k, cell * k);
          });
        }
        return s;
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(canvas);

    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const t = now / 1000;
      for (const [x, y, side] of drawn) ctx.clearRect(x, y, side, side);
      drawn = list.map((f) => {
        const s = sprites[f.shape];
        // From just above the screen to just under it, and round again.
        const y = ((f.y + t / f.fall) % 1) * (h * k + s.height) - s.height;
        const x = f.x * w * k + Math.sin(f.turn + (t * Math.PI) / f.swing) * f.sway * k - s.width / 2;
        const at: [number, number, number] = [Math.round(x), Math.round(y), s.width];
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(s, at[0], at[1]);
        return at;
      });
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [reduceMotion]);

  return <canvas ref={ref} aria-hidden data-snow className="snow" style={{ zIndex: Z_INDEX.band - 1 }} />;
}
