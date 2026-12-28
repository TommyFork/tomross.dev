import { createRenderer } from "@/components/machineRenderer";
import { MACHINES } from "@/components/machines.glsl";

const FLIGHT_SECONDS = 1.7;
/**
 * Machines keep running through a change, so nothing ever stands still. As parts of the flight, the
 * last one fades into its dots by `LEFT`, and the next one fades in over its dots from `ARRIVING`.
 */
const LEFT = 0.12;
const ARRIVING = 0.78;
const ARRIVED = 0.95;
/** Longest step a flight takes in one frame, so a slow frame never makes it jump. */
const MAX_FLIGHT_STEP = 1 / 30;
/** Size of one dot in CSS pixels. Bigger windows get bigger dots, so the work stays the same. */
const MIN_DOT = 3;
const DOTS_ACROSS = 300;

/** 0 before `from`, 1 after `to`, and in between on the way. */
const ramp = (from: number, to: number, value: number) =>
  Math.max(0, Math.min(1, (value - from) / (to - from)));

const RESIZE_DELAY_MS = 120;

/** Calls back once the window stops changing size, not at every step. Returns how to stop. */
export function onResized(callback: () => void) {
  let timer: number | undefined;
  const wait = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(callback, RESIZE_DELAY_MS);
  };
  window.addEventListener("resize", wait);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("resize", wait);
  };
}

/** The machine after this one, going back to the first after the last. */
export const following = (index: number) => (index + 1) % MACHINES.length;

/** Runs one machine at a time, and the change to the next. Returns null without WebGL. */
export function createPlayer(canvas: HTMLCanvasElement) {
  const created = createRenderer(canvas);
  if (!created) return null;
  const renderer = created;

  let time = 0;
  let machine: number | null = null;
  /** The machine the current one is replacing, while its dots are leaving. */
  let previous: number | null = null;
  let landingPose = { time: 0, x: 0, y: 0 };
  /** Progress of the flight to the current machine, or null while it is running. */
  let flight: number | null = null;
  /** Where the machine should turn to, and where it has turned so far. */
  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };

  const land = () => {
    flight = null;
    previous = null;
  };

  const turnToPointer = () => {
    eased.x += (pointer.x - eased.x) * 0.08;
    eased.y += (pointer.y - eased.y) * 0.08;
  };

  const fly = (progress: number, newPicture: boolean) => {
    if (machine === null) return;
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

  return {
    pointer,

    get machine() {
      return machine;
    },

    get flight() {
      return flight;
    },

    /** Fits the canvas to its container. Coarsening makes every dot that many pixels bigger. */
    resize(container: HTMLElement, coarsening = 0) {
      const { width, height } = container.getBoundingClientRect();
      const ideal = Math.round(Math.min(width, height) / DOTS_ACROSS);
      const scale = window.devicePixelRatio || 1;
      // A whole number of screen pixels, so every dot is sharp.
      const dot = Math.max(1, Math.round((Math.max(MIN_DOT, ideal) + coarsening) * scale));
      renderer.resize(Math.floor((width * scale) / dot), Math.floor((height * scale) / dot), dot);
      canvas.style.width = `${canvas.width / scale}px`;
      canvas.style.height = `${canvas.height / scale}px`;
      // Dots in flight belong to the old grid.
      land();
    },

    /** Starts compiling a machine. Returns whether it can be used without a wait. */
    prepare(index: number) {
      renderer.prepare(index);
      return renderer.ready(index);
    },

    /** Draws a machine once out of sight, because the first time is slow. */
    warm(index: number) {
      renderer.paint(index, { time, ...eased });
    },

    /** Starts the change to a machine, or to the next one that works. Returns which it is. */
    changeTo(index: number) {
      let next = index;
      for (let i = 0; i < MACHINES.length && !renderer.works(next); i++) next = following(next);
      // By the time the next machine shows, it will have turned to where the pointer is now.
      landingPose = { time: time + ((ARRIVING + ARRIVED) / 2) * FLIGHT_SECONDS, ...pointer };
      renderer.takeOff(machine, { time, ...eased }, next, landingPose);
      previous = machine;
      machine = next;
      flight = 0;
      fly(0, true);
      return next;
    },

    /** Shows a machine right away, without a change. */
    show(index: number) {
      land();
      machine = index;
    },

    /** Moves time on and draws. Flying dots are cheap, so machines may get new pictures less often. */
    advance(seconds: number, newPicture = true) {
      if (machine === null) return;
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
      }
      turnToPointer();
      renderer.draw(machine, { time, ...eased });
    },

    /** Draws a machine at a set time, facing straight ahead. */
    still(index: number, at: number) {
      machine = index;
      renderer.draw(index, { time: at, x: 0, y: 0 });
    },
  };
}
