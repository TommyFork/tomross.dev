"use client";

import { useEffect, useRef } from "react";

export type OrbitBand = { from: number; to: number; share: number; brightness: number };
export type Particle = { radius: number; angle: number; brightness: number; push: number; pushSpeed: number };
export type PlanePoint = { x: number; y: number };
/** Where the system sits on the canvas: its center in CSS pixels, its body radius in pixels, and the view angle. */
export type Layout = { centerX: number; centerY: number; bodyRadius: number; viewElevation: number };
export type Frame = { particles: Particle[]; layout: Layout; turn: number; phrase: string; fontFamily: string };
/** Moves a screen point, in CSS pixels, to where it should be drawn; used to bend light around a black hole. */
export type ScreenWarp = (screen: PlanePoint, angle: number) => PlanePoint;

type Shepherd = PlanePoint | null;
/** How the system is sized and placed on wide screens: its box as a share of the sky, and where its center sits. */
type WideFraming = { ofWidth: number; ofHeight: number; max: number; centerFromRight: number };
type OrbitSystem = {
  wideFraming: WideFraming;
  bands: readonly OrbitBand[];
  particleCount: number;
  viewElevation: number;
  // Particles obey Kepler: the outermost band laps once in this time, and inner ones run faster.
  outerOrbitMs: number;
  drawFrame: (context: CanvasRenderingContext2D, frame: Frame) => void;
};

const ROLL = -12 * (Math.PI / 180);
// The pointer acts as a small moon: particles within this reach, in body radii, are nudged out of its way.
const SHEPHERD_REACH = 0.2;
const SHEPHERD_STRENGTH = 0.0035;
const SPRING_BACK = 0.012;
const DAMPING = 0.94;
// Ring text is laid out in hundredths of a body radius, since browsers render tiny canvas font sizes poorly.
const TEXT_UNITS_PER_RADIUS = 100;
const RING_TEXT_RADIUS = 245;
const RING_TEXT_SIZE = 34;
const TEXT_ORBIT_MS = 240_000;
const WIDE_SCREEN = "(min-width: 1024px)";
const NARROW_BOX = { ofWidth: 1, ofHeight: 1.8, max: 768 };
const BODY_SHARE_OF_BOX = 0.19;

const unwarped: ScreenWarp = (screen) => screen;

function createParticles(bands: readonly OrbitBand[], count: number): Particle[] {
  return Array.from({ length: count }, () => {
    let pick = Math.random();
    const band = bands.find((candidate) => (pick -= candidate.share) < 0) ?? bands[bands.length - 1];
    return {
      radius: band.from + Math.random() * (band.to - band.from),
      angle: Math.random() * Math.PI * 2,
      brightness: band.brightness * (0.55 + Math.random() * 0.45),
      push: 0,
      pushSpeed: 0,
    };
  }).sort((a, b) => a.radius - b.radius);
}

function measureLayout(width: number, height: number, { wideFraming, viewElevation }: OrbitSystem): Layout {
  if (window.matchMedia(WIDE_SCREEN).matches) {
    const box = Math.min(width * wideFraming.ofWidth, height * wideFraming.ofHeight, wideFraming.max);
    const centerX = width - Math.max(box * wideFraming.centerFromRight, width / 2);
    return { centerX, centerY: height / 2, bodyRadius: box * BODY_SHARE_OF_BOX, viewElevation };
  }
  const box = Math.min(width * NARROW_BOX.ofWidth, height * NARROW_BOX.ofHeight, NARROW_BOX.max);
  return { centerX: width / 2, centerY: height / 2, bodyRadius: box * BODY_SHARE_OF_BOX, viewElevation };
}

/** Projects a point on the orbital plane, in body radii from the center, onto the screen in CSS pixels. */
export function toScreen(point: PlanePoint, layout: Layout): PlanePoint {
  const flatX = point.x * layout.bodyRadius;
  const tippedY = point.y * layout.bodyRadius * Math.sin(layout.viewElevation);
  return {
    x: layout.centerX + flatX * Math.cos(ROLL) - tippedY * Math.sin(ROLL),
    y: layout.centerY + flatX * Math.sin(ROLL) + tippedY * Math.cos(ROLL),
  };
}

/** The orbital-plane point under a screen position, in body radii. */
function toPlane(screen: PlanePoint, layout: Layout): PlanePoint {
  const dx = screen.x - layout.centerX;
  const dy = screen.y - layout.centerY;
  const flatX = dx * Math.cos(ROLL) + dy * Math.sin(ROLL);
  const tippedY = -dx * Math.sin(ROLL) + dy * Math.cos(ROLL);
  return { x: flatX / layout.bodyRadius, y: tippedY / Math.sin(layout.viewElevation) / layout.bodyRadius };
}

export function particlePosition(particle: Particle): PlanePoint {
  const radius = particle.radius + particle.push;
  return { x: radius * Math.cos(particle.angle), y: radius * Math.sin(particle.angle) };
}

/** Particles with positive sine are on the near side of the plane, passing in front of the body. */
export function isNearSide(angle: number) {
  return Math.sin(angle) > 0;
}

/** Advances one particle along its orbit and lets the shepherd pointer push it aside, springing back after. */
function moveParticle(particle: Particle, elapsedMs: number, shepherd: Shepherd, orbit: { outerEdge: number; outerOrbitMs: number }) {
  const lapsPerMs = 1 / (orbit.outerOrbitMs * Math.pow(particle.radius / orbit.outerEdge, 1.5));
  particle.angle += lapsPerMs * elapsedMs * Math.PI * 2;
  if (shepherd) {
    const position = particlePosition(particle);
    const distance = Math.hypot(position.x - shepherd.x, position.y - shepherd.y);
    if (distance < SHEPHERD_REACH) {
      const away = Math.sign(particle.radius - Math.hypot(shepherd.x, shepherd.y)) || 1;
      particle.pushSpeed += away * SHEPHERD_STRENGTH * (1 - distance / SHEPHERD_REACH);
    }
  }
  particle.pushSpeed = (particle.pushSpeed - particle.push * SPRING_BACK) * DAMPING;
  particle.push += particle.pushSpeed;
}

/** Lays the phrase around the ring with even spacing so it closes the circle exactly. */
function letterAngles(context: CanvasRenderingContext2D, phrase: string) {
  const letters = [...phrase];
  const widths = letters.map((letter) => context.measureText(letter).width);
  const circumference = RING_TEXT_RADIUS * Math.PI * 2;
  const gap = (circumference - widths.reduce((sum, width) => sum + width, 0)) / letters.length;
  let travelled = 0;
  return letters.map((letter, index) => {
    const angle = (travelled + widths[index] / 2) / RING_TEXT_RADIUS;
    travelled += widths[index] + gap;
    return { letter, angle };
  });
}

/** Draws the ring text flat on the orbital plane, only the half on the requested side, each letter moved by `warp`. */
export function drawRingText(
  context: CanvasRenderingContext2D,
  { phrase, turn, layout, fontFamily }: Frame,
  { nearSide, color, warp = unwarped }: { nearSide: boolean; color: string; warp?: ScreenWarp },
) {
  const dpr = window.devicePixelRatio;
  const scale = (layout.bodyRadius * dpr) / TEXT_UNITS_PER_RADIUS;
  const tilt = Math.sin(layout.viewElevation);
  context.save();
  context.font = `450 ${RING_TEXT_SIZE}px ${fontFamily}`;
  context.textAlign = "center";
  context.fillStyle = color;
  for (const { letter, angle } of letterAngles(context, phrase.toUpperCase())) {
    const placed = angle + turn;
    if (isNearSide(placed) !== nearSide) continue;
    const radius = RING_TEXT_RADIUS / TEXT_UNITS_PER_RADIUS;
    const at = warp(toScreen({ x: radius * Math.cos(placed), y: radius * Math.sin(placed) }, layout), placed);
    context.setTransform(scale * Math.cos(ROLL), scale * Math.sin(ROLL), -scale * tilt * Math.sin(ROLL), scale * tilt * Math.cos(ROLL), at.x * dpr, at.y * dpr);
    context.rotate(placed + Math.PI / 2);
    context.fillText(letter, 0, 0);
  }
  context.restore();
}

/** Runs an orbiting particle system on a canvas: sizing, the animation loop, and the shepherd pointer. */
export function useOrbitCanvas(phrase: string, system: OrbitSystem) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phraseRef = useRef(phrase);
  const systemRef = useRef(system);

  useEffect(() => {
    phraseRef.current = phrase;
  }, [phrase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) throw new Error("useOrbitCanvas needs a canvas with a 2D context");

    const system = systemRef.current;
    const { bands, particleCount, outerOrbitMs, drawFrame } = system;
    const orbit = { outerEdge: Math.max(...bands.map((band) => band.to)), outerOrbitMs };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const particles = createParticles(bands, particleCount);
    const fontFamily = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo");
    let layout = measureLayout(canvas.clientWidth, canvas.clientHeight, system);
    let shepherd: Shepherd = null;
    let lastFrameAt = performance.now();
    let frame = 0;

    const resize = () => {
      canvas.width = canvas.clientWidth * window.devicePixelRatio;
      canvas.height = canvas.clientHeight * window.devicePixelRatio;
      layout = measureLayout(canvas.clientWidth, canvas.clientHeight, system);
    };
    const draw = (frameAt: number) => {
      const elapsedMs = reducedMotion ? 0 : Math.min(frameAt - lastFrameAt, 50);
      lastFrameAt = frameAt;
      particles.forEach((particle) => moveParticle(particle, elapsedMs, shepherd, orbit));
      const turn = reducedMotion ? 0 : (frameAt / TEXT_ORBIT_MS) * Math.PI * 2;
      context.clearRect(0, 0, canvas.width, canvas.height);
      drawFrame(context, { particles, layout, turn, phrase: phraseRef.current, fontFamily });
      frame = requestAnimationFrame(draw);
    };
    const follow = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      shepherd = toPlane({ x: event.clientX - box.left, y: event.clientY - box.top }, layout);
    };
    const release = () => {
      shepherd = null;
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();
    frame = requestAnimationFrame(draw);
    canvas.addEventListener("pointermove", follow);
    canvas.addEventListener("pointerleave", release);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", follow);
      canvas.removeEventListener("pointerleave", release);
    };
  }, []);

  return canvasRef;
}
