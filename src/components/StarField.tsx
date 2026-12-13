"use client";

import { useEffect, useRef } from "react";
import { bostonSiderealDegrees, RADIANS_PER_DEGREE } from "@/lib/astronomy";
import { BOSTON } from "@/lib/boston";
import { BRIGHT_STARS, type BrightStar } from "@/lib/bright-stars";

type SkyPosition = { altitude: number; azimuth: number };

// The sky turns about a quarter degree a minute, so redrawing more often changes nothing visible.
const REDRAW_MS = 60_000;
const FAINTEST_MAGNITUDE = 4.5;
// The sky is drawn at one scale on every screen, so a phone shows a smaller patch at the same star density.
const HORIZON_RADIUS_PX = 1000;
// Stars low in the sky shine through more air, so they fade out toward the horizon.
const HORIZON_FADE_RADIANS = 14 * RADIANS_PER_DEGREE;
const BLUE_STAR_RGB = [196, 210, 255] as const;
const WHITE_STAR_RGB = [244, 238, 226] as const;
const RED_STAR_RGB = [255, 196, 150] as const;

/** Where a star stands in Boston's sky: altitude above the horizon and azimuth east of north, in radians. */
function bostonSkyPosition([rightAscension, declination]: BrightStar, siderealDegrees: number): SkyPosition {
  const hourAngle = (siderealDegrees - rightAscension) * RADIANS_PER_DEGREE;
  const dec = declination * RADIANS_PER_DEGREE;
  const lat = BOSTON.latitude * RADIANS_PER_DEGREE;
  const altitude = Math.asin(Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(hourAngle));
  const azimuth = Math.atan2(
    -Math.cos(dec) * Math.sin(hourAngle),
    Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.sin(lat) * Math.cos(hourAngle),
  );
  return { altitude, azimuth };
}

function mixRgb(from: readonly number[], to: readonly number[], amount: number) {
  return from.map((channel, index) => Math.round(channel + (to[index] - channel) * amount)).join(" ");
}

/** A hint of each star's real color from its B-V index: blue-white for hot stars, amber for cool ones. */
function starRgb(colorIndex: number) {
  if (colorIndex < 0.6) return mixRgb(BLUE_STAR_RGB, WHITE_STAR_RGB, Math.max(0, (colorIndex + 0.3) / 0.9));
  return mixRgb(WHITE_STAR_RGB, RED_STAR_RGB, Math.min(1, (colorIndex - 0.6) / 1));
}

function drawStar(context: CanvasRenderingContext2D, star: BrightStar, position: SkyPosition, horizonRadius: number) {
  const magnitude = star[2];
  // Looking straight up with north at the top, so east is on the left; the horizon is the edge of the circle.
  const distanceFromZenith = Math.tan((Math.PI / 2 - position.altitude) / 2) * horizonRadius;
  const x = context.canvas.width / 2 - distanceFromZenith * Math.sin(position.azimuth);
  const y = context.canvas.height / 2 - distanceFromZenith * Math.cos(position.azimuth);
  const brightness = FAINTEST_MAGNITUDE - magnitude;
  const horizonFade = Math.min(1, position.altitude / HORIZON_FADE_RADIANS);
  const opacity = Math.min(0.85, 0.2 + brightness * 0.12) * horizonFade;
  const radius = (0.4 + brightness * 0.3) * window.devicePixelRatio;

  context.fillStyle = `rgb(${starRgb(star[3])} / ${opacity})`;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

function drawBostonSky(canvas: HTMLCanvasElement, at: Date) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("StarField needs a 2D canvas context");
  canvas.width = canvas.clientWidth * window.devicePixelRatio;
  canvas.height = canvas.clientHeight * window.devicePixelRatio;
  const horizonRadius = HORIZON_RADIUS_PX * window.devicePixelRatio;
  const siderealDegrees = bostonSiderealDegrees(at);

  context.clearRect(0, 0, canvas.width, canvas.height);
  for (const star of BRIGHT_STARS) {
    const position = bostonSkyPosition(star, siderealDegrees);
    if (position.altitude <= 0) continue;
    drawStar(context, star, position, horizonRadius);
  }
}

/** The stars above Boston right now, as seen looking straight up. */
export default function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) throw new Error("StarField canvas ref must be attached");

    const draw = () => drawBostonSky(canvas, new Date());
    draw();
    const timer = setInterval(draw, REDRAW_MS);
    const resizeObserver = new ResizeObserver(draw);
    resizeObserver.observe(canvas);
    return () => {
      clearInterval(timer);
      resizeObserver.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="star-field fade-in" aria-hidden="true" />;
}
