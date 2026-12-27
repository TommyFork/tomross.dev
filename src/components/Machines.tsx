"use client";

import { useEffect, useRef, useState } from "react";
import { createRenderer } from "@/components/machineRenderer";
import { MACHINES } from "@/components/machines.glsl";
import { SIDE_BY_SIDE } from "@/components/ProjectHover";

/** Time from the start of one change to the start of the next, unless a click comes first. */
const CHANGE_SECONDS = 5;
const FLIGHT_SECONDS = 1.7;
/**
 * Machines keep running through a change, so nothing ever stands still. As parts of the flight, the
 * last one fades into its dots by `LEFT`, and the next one fades in over its dots from `ARRIVING`.
 */
const LEFT = 0.12;
const ARRIVING = 0.78;
const ARRIVED = 0.95;
/** Getting the next machine ready can take a moment, so it waits until well after a landing. */
const PREPARE_SECONDS = 0.6;
/** Longest step a flight takes in one frame, so a slow frame never makes it jump. */
const MAX_FLIGHT_STEP = 1 / 30;
/** 0 before `from`, 1 after `to`, and in between on the way. */
const ramp = (from: number, to: number, value: number) =>
  Math.max(0, Math.min(1, (value - from) / (to - from)));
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
    let renderer: ReturnType<typeof createRenderer> | undefined;
    let frame = 0;
    let last = 0;
    let lastPicture = 0;
    let time = 0;
    /** The machine the current one is replacing, while its dots are leaving. */
    let previous: number | null = null;
    let landingPose = { time: 0, x: 0, y: 0 };
    let machine: number | null = null;
    /** Progress of the flight to the current machine, or null while it is running. */
    let flight: number | null = null;
    /** Seconds since the last change began, and since it landed. */
    let sinceChange = 0;
    let held = 0;
    let warmed = false;
    let skipping = false;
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
      // By the time the next machine shows, it will have turned to where the pointer is now.
      landingPose = { time: time + ((ARRIVING + ARRIVED) / 2) * FLIGHT_SECONDS, ...pointer };
      renderer.takeOff(machine, { time, ...eased }, next, landingPose);
      previous = machine;
      machine = next;
      flight = 0;
      skipping = false;
      sinceChange = 0;
      setShown(next);
    };

    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      const ideal = Math.round(Math.min(width, height) / DOTS_ACROSS);
      const scale = window.devicePixelRatio || 1;
      // A whole number of screen pixels, so every dot is sharp.
      const dot = Math.max(1, Math.round((Math.max(MIN_DOT, ideal) + coarsening) * scale));
      renderer?.resize(Math.floor((width * scale) / dot), Math.floor((height * scale) / dot), dot);
      canvas.style.width = `${canvas.width / scale}px`;
      canvas.style.height = `${canvas.height / scale}px`;
      // Dots in flight belong to the old grid.
      if (flight !== null) land();
    };

    const land = () => {
      flight = null;
      previous = null;
      held = 0;
      warmed = false;
    };

    const turnToPointer = () => {
      eased.x += (pointer.x - eased.x) * 0.08;
      eased.y += (pointer.y - eased.y) * 0.08;
    };

    const fly = (progress: number, newPicture: boolean) => {
      if (!renderer || machine === null) return;
      const leaving = previous !== null && progress < LEFT;
      const arriving = progress > ARRIVING;
      if (arriving && previous !== null) {
        // The next machine takes over, facing the way its dots do.
        previous = null;
        eased.x = landingPose.x;
        eased.y = landingPose.y;
        newPicture = true;
      }
      if (newPicture && (leaving || arriving)) {
        turnToPointer();
        renderer.paint(leaving && previous !== null ? previous : machine, { time, ...eased });
      }
      renderer.fly(
        progress,
        (previous === null && !arriving ? 1 : ramp(0, 0.05, progress)) - ramp(ARRIVED, 1, progress),
        leaving ? 1 - ramp(0, LEFT, progress) : ramp(ARRIVING, ARRIVED, progress),
      );
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const newPicture = now - lastPicture >= FRAME_MS - 4;
      if (flight === null && !newPicture) return;
      const elapsed = now - last;
      const seconds = Math.min(0.1, elapsed / 1000);
      last = now;
      if (newPicture) lastPicture = now;
      if (!renderer || machine === null || covered()) return;

      sinceChange += seconds;
      if (flight !== null) {
        const step = Math.min(seconds, MAX_FLIGHT_STEP);
        time += step;
        flight += step / FLIGHT_SECONDS;
        if (flight < 1) {
          fly(flight, newPicture);
          return;
        }
        land();
      } else {
        time += seconds;
        averageMs += (Math.min(elapsed, 200) - averageMs) * 0.06;
        if (averageMs > SLOW_MS && coarsening < MAX_COARSENING) {
          averageMs = FRAME_MS;
          coarsening++;
          resize();
        }
      }

      held += seconds;
      turnToPointer();
      const next = following(machine);
      const due = skipping || sinceChange >= CHANGE_SECONDS;
      if (due || held > PREPARE_SECONDS) {
        renderer.prepare(next);
        if (renderer.ready(next)) {
          if (due) {
            changeTo(next);
            fly(0, true);
            return;
          }
          // The first time a machine is drawn is slow too, so do it once out of sight.
          if (!warmed) renderer.paint(next, { time, ...eased });
          warmed = true;
        }
      }
      renderer.draw(machine, { time, ...eased });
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
      // Clicks late in a change count toward the next one, but a double click is one change.
      if (!renderer || machine === null || (flight !== null && flight < 0.5)) return;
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
