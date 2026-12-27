"use client";

import { useEffect, useRef } from "react";
import { SIDE_BY_SIDE } from "@/components/ProjectHover";

/** Cells are at least this many pixels, and larger on big screens. */
const MIN_CELL = 5;
/** Cells simulated past each edge, so patterns leave the screen instead of hitting a wall. */
const MARGIN = 24;
/** Seven cells that keep growing for 5,206 generations. */
const ACORN = [
  [1, 0],
  [3, 1],
  [0, 2],
  [1, 2],
  [4, 2],
  [5, 2],
  [6, 2],
];
const LIFESPAN = 5206;
const STEPS_PER_SECOND = 12;
/** Generation drawn as a still image when reduced motion is on. */
const STILL = 900;

/** Conway's Game of Life with fading trails, in the empty space beside the text. */
export default function Life() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const sideBySide = window.matchMedia(SIDE_BY_SIDE);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let size = MIN_CELL;
    let columns = 0;
    let rows = 0;
    let cells = new Uint8Array();
    let next = new Uint8Array();
    let trails = new Float32Array();
    let generation = 0;
    let elapsed = 0;
    let due = 0;
    let last = 0;
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;

    const wake = (column: number, row: number) => {
      if (column > 0 && row > 0 && column < columns - 1 && row < rows - 1) {
        cells[row * columns + column] = 1;
      }
    };

    const plant = (x: number, y: number) => {
      const column = Math.round(columns * x) - 3;
      const row = Math.round(rows * y) - 1;
      ACORN.forEach(([dx, dy]) => wake(column + dx, row + dy));
    };

    const step = () => {
      for (let row = 1; row < rows - 1; row++) {
        for (let i = row * columns + 1; i < (row + 1) * columns - 1; i++) {
          const neighbors =
            cells[i - columns - 1] +
            cells[i - columns] +
            cells[i - columns + 1] +
            cells[i - 1] +
            cells[i + 1] +
            cells[i + columns - 1] +
            cells[i + columns] +
            cells[i + columns + 1];
          next[i] = neighbors === 3 || (neighbors === 2 && cells[i]) ? 1 : 0;
          trails[i] = next[i] ? Math.min(1, trails[i] + 0.12) : trails[i] * 0.994;
        }
      }
      [cells, next] = [next, cells];
      generation++;
      if (generation % LIFESPAN === 0) {
        plant(0.3 + Math.random() * 0.4, 0.3 + Math.random() * 0.4);
      }
    };

    const draw = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (let row = MARGIN; row < rows - MARGIN; row++) {
        for (let column = MARGIN; column < columns - MARGIN; column++) {
          const i = row * columns + column;
          const alpha = cells[i] ? 0.75 : trails[i] * 0.3;
          if (alpha < 0.012) continue;
          context.globalAlpha = alpha;
          context.fillRect((column - MARGIN) * size, (row - MARGIN) * size, size - 1, size - 1);
        }
      }
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const seconds = Math.min(0.1, (now - last) / 1000);
      last = now;
      // The canvas is hidden while a project is open.
      if (document.querySelector("[data-active]")) return;
      elapsed += seconds;
      // Grows quickly at first, then settles.
      due += seconds * (STEPS_PER_SECOND + 230 * Math.exp(-elapsed / 3));
      if (due < 1) return;
      for (; due >= 1; due--) step();
      draw();
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (!sideBySide.matches) return;
      const { width, height } = canvas.getBoundingClientRect();
      size = Math.max(MIN_CELL, Math.floor(Math.min(width / 180, height / 150)));
      const scale = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.scale(scale, scale);
      context.fillStyle = "#eeede8";
      columns = Math.ceil(width / size) + MARGIN * 2;
      rows = Math.ceil(height / size) + MARGIN * 2;
      cells = new Uint8Array(columns * rows);
      next = new Uint8Array(columns * rows);
      trails = new Float32Array(columns * rows);
      generation = elapsed = due = 0;
      pointer = null;
      plant(0.5, 0.5);
      if (reducedMotion.matches) {
        while (generation < STILL) step();
        draw();
      } else {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    /** The pointer leaves a scatter of live cells behind it. */
    const onMove = (event: PointerEvent) => {
      if (!sideBySide.matches || reducedMotion.matches) return;
      const box = canvas.getBoundingClientRect();
      const to = { x: (event.clientX - box.left) / size, y: (event.clientY - box.top) / size };
      const from = pointer ?? to;
      pointer = to;
      if (to.x < 0 || document.querySelector("[data-active]")) return;
      const distance = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y));
      for (let i = 1; i <= distance; i++) {
        const x = from.x + ((to.x - from.x) * i) / distance + (Math.random() - 0.5) * 4;
        const y = from.y + ((to.y - from.y) * i) / distance + (Math.random() - 0.5) * 4;
        wake(Math.floor(x) + MARGIN, Math.floor(y) + MARGIN);
      }
    };

    start();
    window.addEventListener("resize", start);
    reducedMotion.addEventListener("change", start);
    document.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", start);
      reducedMotion.removeEventListener("change", start);
      document.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} className="life" aria-hidden />;
}
