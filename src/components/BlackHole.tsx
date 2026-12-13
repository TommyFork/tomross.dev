"use client";

import {
  drawRingText,
  type Frame,
  isNearSide,
  type Layout,
  type OrbitBand,
  particlePosition,
  type PlanePoint,
  type ScreenWarp,
  toScreen,
  useOrbitCanvas,
} from "@/components/orbitCanvas";
import { useBostonTime } from "@/components/useBostonClock";
import { RADIANS_PER_DEGREE } from "@/lib/astronomy";
import { BOSTON_COORDINATES_LABEL } from "@/lib/boston";

// The accretion disk in layout units: densest and brightest at its inner edge, thinning and cooling outward.
const DISK_BANDS: readonly OrbitBand[] = [
  { from: 1.18, to: 1.5, share: 0.38, brightness: 1 },
  { from: 1.5, to: 1.9, share: 0.36, brightness: 0.7 },
  { from: 1.9, to: 2.35, share: 0.26, brightness: 0.42 },
];
// The disk's inner edge sits at about twice the shadow's radius, as it does around a real black hole.
const SHADOW_RADIUS = 0.6;
const PHOTON_RING_RADIUS = SHADOW_RADIUS * 1.04;
// Light from the far side of the disk bends around the hole; this is the Einstein radius of that lens.
const EINSTEIN_RADIUS = 0.95;
// Gas moving toward the viewer looks brighter (relativistic beaming); this is how strongly.
const BEAMING = 0.55;
// Disk color by temperature, from the hot inner edge to the cooler outer rim.
const HOT_RGB = [255, 244, 224] as const;
const WARM_RGB = [233, 178, 108] as const;
const COOL_RGB = [150, 92, 52] as const;
const COLOR_STEPS = 12;

const DISK_INNER = DISK_BANDS[0].from;
const DISK_OUTER = DISK_BANDS[DISK_BANDS.length - 1].to;

function mixRgb(from: readonly number[], to: readonly number[], amount: number) {
  return `rgb(${from.map((channel, index) => Math.round(channel + (to[index] - channel) * amount)).join(" ")})`;
}

const DISK_COLORS = Array.from({ length: COLOR_STEPS }, (_, step) => {
  const heat = step / (COLOR_STEPS - 1);
  return heat < 0.5 ? mixRgb(HOT_RGB, WARM_RGB, heat * 2) : mixRgb(WARM_RGB, COOL_RGB, (heat - 0.5) * 2);
});

function diskColor(radius: number) {
  const heat = Math.min(1, Math.max(0, (radius - DISK_INNER) / (DISK_OUTER - DISK_INNER)));
  return DISK_COLORS[Math.round(heat * (COLOR_STEPS - 1))];
}

/** Point-mass lensing, r → (r + √(r² + 4θ²)) / 2, applied to light from behind the hole so the far disk arcs over it. */
function lensFor(layout: Layout): ScreenWarp {
  return (screen, angle) => {
    const behind = Math.max(0, -Math.sin(angle));
    const einstein = EINSTEIN_RADIUS * layout.bodyRadius * Math.sqrt(behind);
    const dx = screen.x - layout.centerX;
    const dy = screen.y - layout.centerY;
    const distance = Math.hypot(dx, dy) || 1;
    const lensed = (distance + Math.sqrt(distance ** 2 + 4 * einstein ** 2)) / 2;
    return { x: layout.centerX + (dx * lensed) / distance, y: layout.centerY + (dy * lensed) / distance };
  };
}

/** Brighter on the side of the disk swinging toward the viewer. */
function beamingAt(angle: number) {
  return (1 + BEAMING * Math.cos(angle)) ** 2 / (1 + BEAMING) ** 2;
}

function drawDisk(context: CanvasRenderingContext2D, { particles, layout }: Frame, nearSide: boolean, warp: ScreenWarp) {
  const dpr = window.devicePixelRatio;
  const size = Math.max(1.2, layout.bodyRadius / 120) * dpr;
  context.globalCompositeOperation = "lighter";
  for (const particle of particles) {
    if (isNearSide(particle.angle) !== nearSide) continue;
    const position: PlanePoint = particlePosition(particle);
    const screen = warp(toScreen(position, layout), particle.angle);
    context.fillStyle = diskColor(particle.radius);
    context.globalAlpha = particle.brightness * beamingAt(particle.angle) * 0.8;
    context.fillRect(screen.x * dpr, screen.y * dpr, size, size);
  }
  context.globalAlpha = 1;
  context.globalCompositeOperation = "source-over";
}

/** The shadow, where no light escapes, edged by the thin photon ring of light that has looped the hole. */
function drawShadow(context: CanvasRenderingContext2D, layout: Layout) {
  const dpr = window.devicePixelRatio;
  const centerX = layout.centerX * dpr;
  const centerY = layout.centerY * dpr;
  const radius = SHADOW_RADIUS * layout.bodyRadius * dpr;
  const glow = context.createRadialGradient(centerX, centerY, radius * 0.95, centerX, centerY, radius * 1.6);
  glow.addColorStop(0, "rgb(233 178 108 / 0.22)");
  glow.addColorStop(1, "rgb(233 178 108 / 0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(centerX, centerY, radius * 1.6, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#000";
  context.beginPath();
  context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgb(255 236 206 / 0.85)";
  context.lineWidth = Math.max(1, radius / 140);
  context.shadowColor = "rgb(255 220 170 / 0.9)";
  context.shadowBlur = radius / 14;
  context.beginPath();
  context.arc(centerX, centerY, (PHOTON_RING_RADIUS / SHADOW_RADIUS) * radius, 0, Math.PI * 2);
  context.stroke();
  context.shadowBlur = 0;
}

function drawBlackHole(context: CanvasRenderingContext2D, frame: Frame) {
  const lens = lensFor(frame.layout);
  drawRingText(context, frame, { nearSide: false, color: "#efe3cf", warp: lens });
  drawDisk(context, frame, false, lens);
  drawShadow(context, frame.layout);
  drawDisk(context, frame, true, (screen) => screen);
  drawRingText(context, frame, { nearSide: true, color: "#efe3cf" });
}

const BLACK_HOLE = {
  // Kept whole and centered, since the lensed arc and both sides of the disk are the point.
  wideFraming: { ofWidth: 0.86, ofHeight: 2.1, max: 1100, centerFromRight: 0.5 },
  bands: DISK_BANDS,
  particleCount: 7000,
  viewElevation: 11 * RADIANS_PER_DEGREE,
  outerOrbitMs: 60_000,
  drawFrame: drawBlackHole,
};

/** A black hole whose accretion disk bends over its shadow; the pointer stirs the disk like a passing moon. */
export default function BlackHole() {
  const time = useBostonTime();
  const canvasRef = useOrbitCanvas(`Tommy Ross · ${BOSTON_COORDINATES_LABEL} · ${time} · `, BLACK_HOLE);
  return <canvas ref={canvasRef} className="orbit-canvas fade-in" aria-hidden="true" />;
}
