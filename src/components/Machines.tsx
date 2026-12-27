"use client";

import { useEffect, useRef, useState } from "react";
import { createRenderer } from "@/components/machineRenderer";
import { MACHINES } from "@/components/machines.glsl";
import { SIDE_BY_SIDE } from "@/components/ProjectHover";

const HOLD_SECONDS = 8;
const FLIGHT_SECONDS = 2.6;
/** Machines run at 30 frames a second. Flying dots are cheap, so they get every frame. */
const FRAME_MS = 1000 / 30;
/** Size of one dot in CSS pixels. Bigger windows get bigger dots, so the work stays the same. */
const MIN_DOT = 3;
const DOTS_ACROSS = 300;
/** When frames take longer than this on average, dots get bigger so there is less to draw. */
const SLOW_MS = 70;
const MAX_COARSENING = 3;
/** Shown as a still image when reduced motion is on. */
const STILL = { machine: 1, time: 1 };

/**
 * Machines from past technological revolutions, running in the empty space beside the text. They
 * turn with the pointer. Every few seconds, or on click, the dots of one fly off to build the next.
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
    let renderer: ReturnType<typeof createRenderer> | undefined;
    let frame = 0;
    let last = 0;
    let time = 0;
    let machine: number | null = null;
    /** Seconds since take-off, or null while a machine is running. */
    let flight: number | null = null;
    let held = 0;
    let averageMs = FRAME_MS;
    let coarsening = 0;
    const pointer = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };

    // The canvas is hidden while a project is open.
    const covered = () => document.querySelector("[data-active]") !== null;

    const following = (index: number) => (index + 1) % MACHINES.length;

    const changeTo = (index: number) => {
      if (!renderer) return;
      let next = index;
      for (let i = 0; i < MACHINES.length && !renderer.works(next); i++) next = following(next);
      // Dots land where the next machine will be by then, so it carries on without a jump.
      const landing = { time: time + FLIGHT_SECONDS, ...eased };
      renderer.takeOff(machine, { time, ...eased }, next, landing);
      machine = next;
      flight = 0;
      setShown(next);
    };

    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      const ideal = Math.round(Math.min(width, height) / DOTS_ACROSS);
      const dot = Math.max(MIN_DOT, ideal) + coarsening;
      canvas.width = Math.floor(width / dot);
      canvas.height = Math.floor(height / dot);
      canvas.style.width = `${canvas.width * dot}px`;
      canvas.style.height = `${canvas.height * dot}px`;
      // Dots in flight belong to the old grid.
      if (flight !== null) land();
    };

    const land = () => {
      flight = null;
      held = 0;
      if (machine !== null) renderer?.prepare(following(machine));
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = now - last;
      if (flight === null && elapsed < FRAME_MS - 4) return;
      const seconds = Math.min(0.1, elapsed / 1000);
      last = now;
      if (!renderer || machine === null || covered()) return;
      time += seconds;

      if (flight !== null) {
        flight += seconds;
        if (flight < FLIGHT_SECONDS) {
          renderer.fly(flight / FLIGHT_SECONDS);
          return;
        }
        land();
      }

      averageMs += (Math.min(elapsed, 200) - averageMs) * 0.06;
      if (averageMs > SLOW_MS && coarsening < MAX_COARSENING) {
        averageMs = FRAME_MS;
        coarsening++;
        resize();
      }
      held += seconds;
      eased.x += (pointer.x - eased.x) * 0.08;
      eased.y += (pointer.y - eased.y) * 0.08;
      if (held > HOLD_SECONDS) {
        changeTo(following(machine));
        renderer.fly(0);
      } else {
        renderer.draw(machine, { time, ...eased });
      }
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (!sideBySide.matches) return;
      if (renderer === undefined) renderer = createRenderer(canvas);
      if (!renderer) return;
      resize();
      if (reducedMotion.matches) {
        machine = STILL.machine;
        renderer.draw(machine, { time: STILL.time, x: 0, y: 0 });
        setShown(machine);
        return;
      }
      if (machine === null) changeTo(Math.floor(Math.random() * MACHINES.length));
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      const { left, top, width, height } = container.getBoundingClientRect();
      const clamp = (value: number) => Math.max(-1, Math.min(1, value));
      pointer.x = clamp(((event.clientX - left) / width) * 2 - 1);
      pointer.y = clamp(((event.clientY - top) / height) * 2 - 1);
    };

    const onClick = (event: MouseEvent) => {
      if (!renderer || machine === null || flight !== null) return;
      if (!sideBySide.matches || reducedMotion.matches || covered()) return;
      if (event.clientX > container.getBoundingClientRect().left) changeTo(following(machine));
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
