"use client";

import { useEffect, useRef, useState } from "react";
import { createPlayer, following } from "@/components/machinePlayer";
import { MACHINES } from "@/components/machines.glsl";
import { SIDE_BY_SIDE } from "@/components/ProjectHover";

/** Time from the start of one change to the start of the next, unless a click comes first. */
const CHANGE_SECONDS = 5;
/** Getting the next machine ready can take a moment, so it waits until well after a landing. */
const PREPARE_SECONDS = 0.6;
/** Machines run at 30 frames a second. Flying dots are cheap, so they get every frame. */
const FRAME_MS = 1000 / 30;
/** When frames take longer than this on average, dots get bigger so there is less to draw. */
const SLOW_MS = 70;
const MAX_COARSENING = 3;
/** Shown as a still image when reduced motion is on. */
const STILL = { machine: 1, time: 1 };

/**
 * Machines from past technological revolutions, running in the empty space beside the text. They
 * turn with the pointer. Every few seconds, or on click, the dots of one shift into the shape of the next.
 */
export default function Machines() {
  const box = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = box.current;
    if (!canvas || !container) return;

    const sideBySide = window.matchMedia(SIDE_BY_SIDE);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let player: ReturnType<typeof createPlayer> | undefined;
    let frame = 0;
    let last = 0;
    let lastPicture = 0;
    /** Seconds since the last change began, and since it landed. */
    let sinceChange = 0;
    let held = 0;
    let warmed = false;
    let skipping = false;
    let averageMs = FRAME_MS;
    let coarsening = 0;

    // The canvas is hidden while a project is open.
    const covered = () => document.querySelector("[data-active]") !== null;

    const changeTo = (index: number) => {
      if (!player) return;
      skipping = false;
      sinceChange = 0;
      held = 0;
      warmed = false;
      setShown(player.changeTo(index));
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (!player) return;
      const newPicture = now - lastPicture >= FRAME_MS - 4;
      if (player.flight === null && !newPicture) return;
      const elapsed = now - last;
      const seconds = Math.min(0.1, elapsed / 1000);
      last = now;
      if (newPicture) lastPicture = now;
      if (player.machine === null || covered()) return;

      sinceChange += seconds;
      if (player.flight === null) {
        averageMs += (Math.min(elapsed, 200) - averageMs) * 0.06;
        if (averageMs > SLOW_MS && coarsening < MAX_COARSENING) {
          averageMs = FRAME_MS;
          coarsening++;
          player.resize(container, coarsening);
        }

        held += seconds;
        const next = following(player.machine);
        const due = skipping || sinceChange >= CHANGE_SECONDS;
        if ((due || held > PREPARE_SECONDS) && player.prepare(next)) {
          if (due) {
            changeTo(next);
            return;
          }
          if (!warmed) player.warm(next);
          warmed = true;
        }
      }
      player.advance(seconds, newPicture);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (!sideBySide.matches) return;
      if (player === undefined) player = createPlayer(canvas);
      if (!player) return;
      player.resize(container, coarsening);
      if (reducedMotion.matches) {
        player.still(STILL.machine, STILL.time);
        setShown(STILL.machine);
        return;
      }
      if (player.machine === null) changeTo(Math.floor(Math.random() * MACHINES.length));
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (!player) return;
      const { left, top, width, height } = container.getBoundingClientRect();
      const clamp = (value: number) => Math.max(-1, Math.min(1, value));
      player.pointer.x = clamp(((event.clientX - left) / width) * 2 - 1);
      player.pointer.y = clamp(((event.clientY - top) / height) * 2 - 1);
    };

    const onClick = (event: MouseEvent) => {
      // Clicks late in a change count toward the next one, but a double click is one change.
      if (!player || player.machine === null) return;
      if (player.flight !== null && player.flight < 0.5) return;
      if (!sideBySide.matches || reducedMotion.matches || covered()) return;
      if (event.clientX > container.getBoundingClientRect().left) skipping = true;
    };

    start();
    window.addEventListener("resize", start);
    reducedMotion.addEventListener("change", start);
    document.addEventListener("pointermove", onMove);
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", start);
      reducedMotion.removeEventListener("change", start);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div ref={box} className="machines" aria-hidden>
      <canvas ref={canvasRef} />
      {shown !== null && (
        <p key={shown}>
          {MACHINES[shown].name}, {MACHINES[shown].year}
        </p>
      )}
    </div>
  );
}
