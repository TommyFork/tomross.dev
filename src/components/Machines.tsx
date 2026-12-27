"use client";

import { useEffect, useRef, useState } from "react";
import { FRAGMENT_SHADER } from "@/components/machines.glsl";
import { SIDE_BY_SIDE } from "@/components/ProjectHover";

const MACHINES = [
  { name: "Steam engine", year: 1788 },
  { name: "Light bulb", year: 1879 },
  { name: "Microprocessor", year: 1971 },
];
/** Index the shader draws as empty space, so the first machine appears out of nothing. */
const NOTHING = MACHINES.length;

const HOLD_SECONDS = 9;
const DISSOLVE_SECONDS = 1.6;
const FRAME_MS = 1000 / 30;
/** Size of one dot in CSS pixels. Bigger windows get bigger dots, so the work stays the same. */
const MIN_DOT = 3;
const DOTS_ACROSS = 300;
/** When frames take longer than this on average, dots get bigger so there is less to draw. */
const SLOW_MS = 70;
const MAX_COARSENING = 3;

const VERTEX_SHADER = "attribute vec2 corner; void main() { gl_Position = vec4(corner, 0, 1); }";

/** Compiles the shader. Returns null where WebGL is missing or known to be slow. */
function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
  const program = gl?.createProgram();
  if (!gl || !program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    resolution: uniform("resolution"),
    time: uniform("time"),
    pointer: uniform("pointer"),
    from: uniform("from"),
    to: uniform("to"),
    progress: uniform("progress"),
  };

  return (scene: { time: number; x: number; y: number; from: number; to: number; progress: number }) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
    gl.uniform1f(uniforms.time, scene.time);
    gl.uniform2f(uniforms.pointer, scene.x, scene.y);
    gl.uniform1f(uniforms.from, scene.from);
    gl.uniform1f(uniforms.to, scene.to);
    gl.uniform1f(uniforms.progress, scene.progress);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/**
 * Machines from past technological revolutions, running in the empty space beside the text. They
 * turn with the pointer, and clicking the space skips to the next one.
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
    let render: ReturnType<typeof createRenderer> | undefined;
    let frame = 0;
    let last = 0;
    let time = 0;
    let sinceChange = 0;
    let averageMs = FRAME_MS;
    let coarsening = 0;
    let from = NOTHING;
    let to = 0;
    const pointer = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };

    // The canvas is hidden while a project is open.
    const covered = () => document.querySelector("[data-active]") !== null;

    const advance = () => {
      from = to;
      to = (to + 1) % MACHINES.length;
      sinceChange = 0;
      setShown(to);
    };

    const draw = () => {
      const progress = Math.min(1, sinceChange / DISSOLVE_SECONDS);
      render?.({ time, ...eased, from, to, progress });
    };

    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      const ideal = Math.round(Math.min(width, height) / DOTS_ACROSS);
      const dot = Math.max(MIN_DOT, ideal) + coarsening;
      canvas.width = Math.floor(width / dot);
      canvas.height = Math.floor(height / dot);
      canvas.style.width = `${canvas.width * dot}px`;
      canvas.style.height = `${canvas.height * dot}px`;
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = now - last;
      if (elapsed < FRAME_MS - 4) return;
      const seconds = Math.min(0.1, elapsed / 1000);
      last = now;
      if (covered()) return;
      averageMs += (Math.min(elapsed, 200) - averageMs) * 0.06;
      if (averageMs > SLOW_MS && coarsening < MAX_COARSENING) {
        averageMs = FRAME_MS;
        coarsening++;
        resize();
      }
      time += seconds;
      sinceChange += seconds;
      if (sinceChange > HOLD_SECONDS + DISSOLVE_SECONDS) advance();
      eased.x += (pointer.x - eased.x) * 0.08;
      eased.y += (pointer.y - eased.y) * 0.08;
      draw();
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (!sideBySide.matches) return;
      if (render === undefined) render = createRenderer(canvas);
      if (!render) return;
      resize();
      setShown(to);
      if (reducedMotion.matches) {
        time = 1;
        sinceChange = DISSOLVE_SECONDS;
        draw();
      } else {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const onMove = (event: PointerEvent) => {
      const { left, top, width, height } = container.getBoundingClientRect();
      const clamp = (value: number) => Math.max(-1, Math.min(1, value));
      pointer.x = clamp(((event.clientX - left) / width) * 2 - 1);
      pointer.y = clamp(((event.clientY - top) / height) * 2 - 1);
    };

    const onClick = (event: MouseEvent) => {
      if (!render || !sideBySide.matches || reducedMotion.matches || covered()) return;
      const busy = sinceChange < DISSOLVE_SECONDS;
      if (!busy && event.clientX > container.getBoundingClientRect().left) advance();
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
