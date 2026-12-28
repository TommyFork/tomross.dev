"use client";

import { useEffect, useRef, useState } from "react";
import { createPlayer, following } from "@/components/machinePlayer";
import { createRenderer } from "@/components/machineRenderer";
import { MACHINES } from "@/components/machines.glsl";

const FRAME_MS = 1000 / 30;
const SPEEDS = [0.25, 0.5, 1, 2];
/** Same as on the homepage. */
const CHANGE_SECONDS = 5;
const THUMB_DOTS = 108;
/** Thumbnails drawn per frame. They take turns, so the big view stays smooth. */
const THUMBS_PER_FRAME = 4;
/** How far a drag across the whole view turns a machine. 1 is as far as the homepage allows. */
const DRAG_TURN = 5;

const preceding = (index: number) => (index + MACHINES.length - 1) % MACHINES.length;

/** Every background machine at once, with one shown large to turn, slow down and change. */
export default function MachineBench() {
  const stage = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const thumbs = useRef<(HTMLCanvasElement | null)[]>([]);
  const turn = useRef({ x: 0, y: 0 });
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [cycling, setCycling] = useState(false);
  const [supported, setSupported] = useState(true);
  /** What the drawing loop should be doing, kept up to date below. */
  const wanted = useRef({ selected, paused, speed, cycling });

  useEffect(() => {
    wanted.current = { selected, paused, speed, cycling };
  }, [selected, paused, speed, cycling]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = stage.current;
    if (!canvas || !container) return;
    const player = createPlayer(canvas);
    // All thumbnails share one renderer, because browsers limit how many a page can have.
    const source = document.createElement("canvas");
    const small = createRenderer(source);
    let frame = 0;
    let last = performance.now();
    let lastPicture = 0;
    let time = 0;
    let turnOfThumb = 0;
    let sinceChange = 0;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    small?.resize(THUMB_DOTS, THUMB_DOTS, 2);
    for (const thumb of thumbs.current) {
      if (thumb) thumb.width = thumb.height = THUMB_DOTS * 2;
    }
    const resize = () => player?.resize(container);

    const drawThumbs = () => {
      if (!small) return;
      for (let i = 0; i < THUMBS_PER_FRAME; i++) {
        turnOfThumb = following(turnOfThumb);
        const context = thumbs.current[turnOfThumb]?.getContext("2d");
        small.prepare(turnOfThumb);
        // One new machine compiles at a time, so the page never locks up.
        if (!small.ready(turnOfThumb)) return;
        if (!context) continue;
        small.draw(turnOfThumb, { time, x: 0, y: 0 });
        context.clearRect(0, 0, source.width, source.height);
        context.drawImage(source, 0, 0);
      }
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (!player) return;
      const newPicture = now - lastPicture >= FRAME_MS - 4;
      if (player.flight === null && !newPicture) return;
      const { selected, paused, speed, cycling } = wanted.current;
      const seconds = paused ? 0 : Math.min(0.1, (now - last) / 1000) * speed;
      last = now;
      if (newPicture) lastPicture = now;
      time += seconds;
      sinceChange = cycling ? sinceChange + seconds : 0;
      Object.assign(player.pointer, turn.current);

      if (player.machine !== selected && player.prepare(selected)) {
        if (paused) {
          player.show(selected);
        } else if (player.flight === null) {
          sinceChange = 0;
          // Ends up elsewhere only if this device can't draw the one that was asked for.
          const shown = player.changeTo(selected);
          if (shown !== selected) setSelected(shown);
        }
      } else if (sinceChange >= CHANGE_SECONDS && player.flight === null) {
        sinceChange = 0;
        setSelected(following(selected));
      }
      player.advance(seconds, newPicture);
      if (newPicture) drawThumbs();
    };

    resize();
    frame = requestAnimationFrame((now) => {
      if (!player) setSupported(false);
      if (reducedMotion) setPaused(true);
      tick(now);
    });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "ArrowRight") setSelected(following);
      else if (event.key === "ArrowLeft") setSelected(preceding);
      else if (event.key === " " && !(event.target as Element).closest("button")) {
        event.preventDefault();
        setPaused((on) => !on);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const drag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.buttons) return;
    const { width } = event.currentTarget.getBoundingClientRect();
    turn.current.x += (event.movementX / width) * DRAG_TURN;
    turn.current.y += (event.movementY / width) * DRAG_TURN;
  };

  return (
    <main
      className="bench"
      onClick={(event) => {
        // After a mouse click, space should pause instead of pressing the same button again.
        if (event.detail > 0) (document.activeElement as HTMLElement | null)?.blur();
      }}
    >
      <section>
        <div
          ref={stage}
          className="bench-stage"
          onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
          onPointerMove={drag}
          onDoubleClick={() => {
            turn.current = { x: 0, y: 0 };
          }}
        >
          <canvas ref={canvasRef} aria-hidden />
          {!supported && <p>This browser can&rsquo;t show the machines, because WebGL is off.</p>}
        </div>
        <div className="bench-bar">
          <h1>
            {MACHINES[selected].name}, {MACHINES[selected].year}
            <span>
              {selected + 1} of {MACHINES.length}
            </span>
          </h1>
          <div className="bench-controls">
            <button type="button" onClick={() => setSelected(preceding)}>
              Previous
            </button>
            <button type="button" onClick={() => setSelected(following)}>
              Next
            </button>
            <button type="button" onClick={() => setPaused(!paused)}>
              {paused ? "Play" : "Pause"}
            </button>
            <button type="button" aria-pressed={cycling} onClick={() => setCycling(!cycling)}>
              Cycle
            </button>
            <span role="group" aria-label="Speed">
              {SPEEDS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={speed === option}
                  onClick={() => setSpeed(option)}
                >
                  {option}&times;
                </button>
              ))}
            </span>
          </div>
          <p>Drag to turn, double-click to reset. Arrow keys switch, space pauses.</p>
        </div>
      </section>
      <ol>
        {MACHINES.map(({ name, year }, i) => (
          <li key={name}>
            <button type="button" aria-pressed={i === selected} onClick={() => setSelected(i)}>
              <canvas
                ref={(element) => {
                  thumbs.current[i] = element;
                }}
                aria-hidden
              />
              {name}
              <span>{year}</span>
            </button>
          </li>
        ))}
      </ol>
    </main>
  );
}
