/**
 * Machines, ray-marched and then dithered to single dots. Each one is its own small shader: `map`
 * is the distance to its surface, which records how bright the nearest metal is.
 */

interface Machine {
  name: string;
  year: number;
  /** Resting angle, in radians. */
  yaw: number;
  pitch: number;
  /** GLSL defining `map`, and `emit` for surfaces added as LIT. */
  source: string;
  /** Defines `glowAt`, the light given off by the air at a point. */
  glows?: boolean;
  /** Defines `glass`, a clear shell around the machine. */
  glass?: boolean;
}

const PRINTING_PRESS = `
const float TABLE = -0.6;

float map(vec3 p) {
  float d = 1e3;
  p = p * 1.1 - vec3(0.0, 0.1, 0.0);
  // The table slides under, the screw turns down, then both go back.
  float phase = fract(time / 5.0);
  float slide = 0.8 * (1.0 - smoothstep(0.05, 0.25, phase) + smoothstep(0.7, 0.9, phase));
  float down = smoothstep(0.28, 0.42, phase) - smoothstep(0.52, 0.66, phase);

  vec3 q = vec3(abs(p.x), p.yz);
  add(d, box(q - vec3(0.86, 0.02, 0.0), vec3(0.1, 1.2, 0.16)) - 0.01, 0.6);
  add(d, box(q - vec3(0.86, -1.22, 0.0), vec3(0.15, 0.06, 0.62)) - 0.01, 0.6);
  add(d, box(p - vec3(0.0, 1.12, 0.0), vec3(1.05, 0.12, 0.2)) - 0.015, 0.75);
  add(d, box(p - vec3(0.0, 0.62, 0.0), vec3(0.8, 0.1, 0.18)) - 0.01, 0.65);

  // Screw, bar and platen
  vec3 s = p - vec3(0.0, 0.18 - 0.16 * down, 0.0);
  s.xz = rotate(down * 1.7 - 0.5) * s.xz;
  float thread = 0.02 * sin(s.y * 62.0 + atan(s.z, s.x));
  add(d, cylinderY(s - vec3(0.0, 0.4, 0.0), 0.11 + thread, 0.5) * 0.6, 1.0);
  add(d, cylinderY(s, 0.17, 0.09) - 0.01, 0.9);
  add(d, capsule(s, vec3(0.0), vec3(0.1, 0.0, 1.15), 0.035), 1.0);
  add(d, box(p - vec3(0.0, -0.21 - 0.16 * down, 0.0), vec3(0.52, 0.07, 0.4)) - 0.01, 0.8);
  add(d, cylinderY(p - vec3(0.0, -0.05 - 0.16 * down, 0.0), 0.09, 0.12), 0.9);

  // Table and paper
  add(d, box(q - vec3(0.5, TABLE - 0.14, 0.25), vec3(0.04, 0.05, 1.05)), 0.6);
  add(d, box(vec3(q.x - 0.5, p.y + 0.99, abs(p.z - 0.25) - 0.95), vec3(0.04, 0.26, 0.04)), 0.6);
  vec3 t = p - vec3(0.0, TABLE, slide);
  add(d, box(t, vec3(0.62, 0.06, 0.46)) - 0.01, 0.55);
  bool ink = abs(t.x) < 0.36 && abs(t.z) < 0.29 && abs(t.x) > 0.04 && fract(t.z * 11.0) > 0.5;
  add(d, box(t - vec3(0.0, 0.08, 0.0), vec3(0.45, 0.012, 0.36)), ink ? 0.0 : 1.7);
  return d;
}
`;

const STEAM_ENGINE = `
float map(vec3 p) {
  float d = 1e3;
  float turn = -time * 1.5;
  float tilt = asin(0.27 * sin(turn) / 0.95);
  vec3 crank = vec3(0.95, -0.42, 0.0);
  vec3 pin = crank + 0.27 * vec3(cos(turn), sin(turn), 0.0);
  vec3 right = vec3(0.95 * cos(tilt), 0.88 + 0.95 * sin(tilt), 0.0);
  vec3 left = vec3(-right.x, 1.76 - right.y, 0.0);

  // Bed and columns
  add(d, box(p - vec3(0.1, -1.2, 0.0), vec3(1.6, 0.07, 0.5)) - 0.02, 0.45);
  vec3 q = vec3(p.xy, abs(p.z) - 0.27);
  add(d, capsule(q, vec3(-0.34, -1.15, 0.05), vec3(0.0, 0.88, -0.06), 0.045), 0.6);
  add(d, capsule(q, vec3(0.3, -1.15, 0.05), vec3(0.0, 0.88, -0.06), 0.045), 0.6);
  add(d, cylinderZ(p - vec3(0.0, 0.88, 0.0), 0.1, 0.32), 1.0);

  // Rocking beam, deeper in the middle
  vec3 b = p - vec3(0.0, 0.88, 0.0);
  b.xy = rotate(tilt) * b.xy;
  float depth = 0.17 - 0.1 * smoothstep(0.0, 1.0, abs(b.x));
  add(d, (box(b, vec3(1.0, depth, 0.05)) - 0.012) * 0.9, 0.8);
  add(d, box(vec3(b.x, abs(b.y) - depth, b.z), vec3(1.0, 0.018, 0.1)) * 0.9, 1.0);
  add(d, cylinderZ(p - right, 0.065, 0.14), 1.0);
  add(d, cylinderZ(p - left, 0.065, 0.14), 1.0);

  // Cylinder and piston rod
  vec3 c = p - vec3(-0.95, -0.62, 0.0);
  add(d, cylinderY(c, 0.27, 0.5), 0.7);
  add(d, cylinderY(vec3(c.x, abs(c.y) - 0.48, c.z), 0.335, 0.035) - 0.01, 1.0);
  add(d, cylinderY(vec3(c.x, abs(c.y) - 0.16, c.z), 0.285, 0.018), 1.0);
  add(d, capsule(p, left, vec3(-0.95, -0.2, 0.0), 0.03), 1.0);

  // Connecting rod and crank
  add(d, capsule(p, pin, right, 0.04), 1.0);
  add(d, capsule(p, crank, pin, 0.06), 0.9);
  add(d, cylinderZ(p - pin, 0.07, 0.1), 1.0);

  // Flywheel
  vec3 w = p - crank - vec3(0.0, 0.0, -0.3);
  add(d, cylinderZ(w - vec3(0.0, 0.0, 0.1), 0.055, 0.32), 1.0);
  float r = length(w.xy);
  vec2 rim = abs(vec2(r - 0.71, w.z)) - vec2(0.045, 0.07);
  add(d, length(max(rim, 0.0)) + min(max(rim.x, rim.y), 0.0) - 0.012, 1.6);
  add(d, cylinderZ(w, 0.12, 0.09), 0.9);
  w.xy = rotate(turn) * w.xy;
  float a = atan(w.y, w.x);
  float sector = 6.28318 / 8.0;
  a = mod(a + sector * 0.5, sector) - sector * 0.5;
  add(d, capsule(vec3(r * cos(a), r * sin(a), w.z), vec3(0.1, 0.0, 0.0), vec3(0.7, 0.0, 0.0), 0.028), 1.5);
  return d;
}
`;

const TELEGRAPH = `
/** 1 while the key is held down. It taps T, O, M in Morse code. */
float pressed() {
  float beat = mod(time / 0.13, 34.0);
  float held = 0.0;
  held += smoothstep(0.0, 0.5, beat) - smoothstep(3.0, 3.5, beat);
  held += smoothstep(6.0, 6.5, beat) - smoothstep(9.0, 9.5, beat);
  held += smoothstep(10.0, 10.5, beat) - smoothstep(13.0, 13.5, beat);
  held += smoothstep(14.0, 14.5, beat) - smoothstep(17.0, 17.5, beat);
  held += smoothstep(20.0, 20.5, beat) - smoothstep(23.0, 23.5, beat);
  held += smoothstep(24.0, 24.5, beat) - smoothstep(27.0, 27.5, beat);
  return held;
}

const vec3 CONTACT = vec3(0.52, -0.37, 0.0);

float map(vec3 p) {
  float d = 1e3;
  p.y -= 0.3;
  // Far away, the distance to a box around it all is enough.
  float outside = box(p - vec3(0.0, -0.43, 0.0), vec3(1.65, 0.65, 0.8));
  if (outside > 0.25) return outside;
  // Wooden base with a brass plate
  add(d, box(p - vec3(0.0, -0.86, 0.0), vec3(1.5, 0.08, 0.66)) - 0.02, 0.35);
  add(d, box(p - vec3(0.0, -0.99, 0.0), vec3(1.6, 0.05, 0.76)) - 0.02, 0.5);
  add(d, box(p - vec3(0.3, -0.74, 0.0), vec3(0.95, 0.025, 0.3)) - 0.01, 0.8);

  // Posts that hold the pivot
  vec3 q = vec3(p.xy, abs(p.z));
  add(d, box(q - vec3(0.0, -0.46, 0.3), vec3(0.09, 0.28, 0.05)) - 0.02, 0.9);
  add(d, cylinderZ(p - vec3(0.0, -0.22, 0.0), 0.05, 0.44), 1.1);
  add(d, cylinderZ(q - vec3(0.0, -0.22, 0.44), 0.1, 0.03) - 0.01, 1.2);

  // Lever, knob and the screw at the far end
  vec3 k = p - vec3(0.0, -0.22, 0.0);
  k.xy = rotate(0.02 - 0.1 * pressed()) * k.xy;
  float arch = 0.1 * cos(k.x * 1.5);
  add(d, (box(k - vec3(0.1, arch - 0.05, 0.0), vec3(1.05, 0.04, 0.075)) - 0.015) * 0.9, 1.0);
  add(d, cylinderY(k - vec3(1.08, 0.09, 0.0), 0.06, 0.12), 0.9);
  add(d, cylinderY(k - vec3(1.08, 0.22, 0.0), 0.27, 0.025) - 0.03, 0.55);
  add(d, cylinderY(k - vec3(1.08, 0.31, 0.0), 0.13, 0.03) - 0.03, 0.7);
  add(d, cylinderY(k - vec3(0.52, -0.05, 0.0), 0.045, 0.09), 1.2);

  // Contact, and the coils that click along
  add(d, cylinderY(p - vec3(0.52, -0.58, 0.0), 0.08, 0.16), 1.1);
  vec3 c = q - vec3(-0.95, -0.46, 0.24);
  float winding = 0.012 * sin(p.y * 90.0);
  add(d, cylinderY(c, 0.19 + winding, 0.24) * 0.7, 0.75);
  add(d, cylinderY(vec3(c.x, abs(c.y) - 0.27, c.z), 0.23, 0.025) - 0.008, 1.1);
  add(d, box(p - vec3(-0.95, -0.1 - 0.05 * pressed(), 0.0), vec3(0.09, 0.03, 0.48)) - 0.01, 1.2);

  // Terminals
  add(d, cylinderY(q - vec3(1.3, -0.68, 0.46), 0.075, 0.1), 1.0);
  add(d, cylinderY(q - vec3(1.3, -0.55, 0.46), 0.045, 0.05), 1.2);
  return d;
}

float glowAt(vec3 p) {
  vec3 q = p - CONTACT - vec3(0.0, 0.3, 0.0);
  float flicker = 0.75 + 0.25 * sin(time * 61.0);
  return pressed() * flicker * 0.05 / (0.012 + dot(q, q) * 2.2);
}
`;

const LIGHT_BULB = `
float filament(vec3 p) {
  vec3 q = p - vec3(0.0, 0.5, 0.0);
  float arch = length(vec2(length(q.xy) - 0.2, q.z));
  float legs = length(vec2(length(vec2(abs(q.x) - 0.2, max(-q.y - 0.52, 0.0))), q.z));
  return (q.y > 0.0 ? arch : legs) - 0.016;
}

float map(vec3 p) {
  float d = 1e3;
  add(d, filament(p), LIT);
  add(d, capsule(p, vec3(0.0, -0.6, 0.0), vec3(0.0, -0.2, 0.0), 0.075), 0.7);
  add(d, capsule(vec3(abs(p.x), p.yz), vec3(0.03, -0.25, 0.0), vec3(0.2, -0.02, 0.0), 0.018), 1.0);
  float thread = 0.022 * sin(p.y * 58.0 + atan(p.z, p.x));
  add(d, (cylinderY(p - vec3(0.0, -0.86, 0.0), 0.29 + thread, 0.24) - 0.01) * 0.6, 1.0);
  add(d, cylinderY(p - vec3(0.0, -1.14, 0.0), 0.2, 0.05) - 0.03, 0.35);
  add(d, cylinderY(p - vec3(0.0, -1.22, 0.0), 0.09, 0.03) - 0.02, 1.0);
  return d;
}

float glass(vec3 p) {
  float globe = length(p - vec3(0.0, 0.45, 0.0)) - 0.82;
  float neck = cylinderY(p - vec3(0.0, -0.35, 0.0), 0.24, 0.3) - 0.03;
  return smoothUnion(globe, neck, 0.5);
}

float emit(vec3 p) { return 1.2; }

float glowAt(vec3 p) {
  float f = max(filament(p), 0.0);
  return (0.92 + 0.08 * sin(time * 9.0) * sin(time * 3.7)) * 0.0075 / (0.012 + f * f);
}
`;

const GRAMOPHONE = `
float map(vec3 p) {
  float d = 1e3;
  p.x += 0.1;
  // Cabinet
  add(d, box(p - vec3(0.0, -0.98, 0.0), vec3(0.78, 0.2, 0.7)) - 0.015, 0.45);
  add(d, box(p - vec3(0.0, -1.22, 0.0), vec3(0.87, 0.045, 0.79)) - 0.015, 0.75);
  add(d, box(p - vec3(0.0, -0.77, 0.0), vec3(0.83, 0.025, 0.75)) - 0.01, 0.75);
  // Winding handle
  vec3 c = p - vec3(0.95, -0.98, 0.1);
  c.yz = rotate(time * 2.0) * c.yz;
  add(d, capsule(c, vec3(-0.2, 0.0, 0.0), vec3(0.06, 0.0, 0.0), 0.028), 1.0);
  add(d, capsule(c, vec3(0.06, 0.0, 0.0), vec3(0.06, 0.24, 0.0), 0.028), 1.0);
  add(d, capsule(c, vec3(0.06, 0.24, 0.0), vec3(0.24, 0.24, 0.0), 0.045), 1.0);

  // Record, whose surface catches the light as it turns
  vec3 r = p - vec3(-0.05, -0.68, 0.08);
  float radius = length(r.xz);
  float turn = atan(r.z, r.x) + time * 3.0;
  float groove = 0.13 + 0.5 * pow(abs(cos(turn)), 10.0) + 0.1 * step(0.5, fract(radius * 14.0));
  add(d, cylinderY(r, 0.62, 0.025), radius < 0.2 ? (radius < 0.03 ? 1.0 : LIT) : groove);

  // Horn: a flared, fluted shell pointing out at the viewer
  vec3 foot = vec3(0.5, -0.05, -0.62);
  vec3 axis = normalize(vec3(-0.42, 0.62, 0.72));
  vec3 h = p - foot;
  float along = dot(h, axis);
  vec3 side = h - axis * along;
  vec3 u = normalize(cross(axis, vec3(0.0, 1.0, 0.0)));
  float around = atan(dot(side, u), dot(side, cross(axis, u)));
  float k = clamp(along / 1.3, 0.0, 1.0);
  float flare = 0.05 + 0.16 * k + 0.5 * k * k * k * k;
  float flute = abs(sin(around * 5.0));
  flare *= 1.0 + 0.09 * k * k * flute;
  float shell = max(abs(length(side) - flare) - 0.014, max(-along, along - 1.3));
  add(d, shell * 0.5, 0.65 + 0.5 * flute);
  // Elbow and tone arm
  add(d, capsule(p, foot, vec3(0.56, -0.38, -0.6), 0.055), 1.0);
  add(d, capsule(p, vec3(0.56, -0.75, -0.6), vec3(0.56, -0.38, -0.6), 0.06), 0.8);
  add(d, capsule(p, vec3(0.56, -0.4, -0.6), vec3(0.3, -0.5, 0.18), 0.035), 1.0);
  add(d, capsule(p, vec3(0.3, -0.5, 0.18), vec3(0.28, -0.62, 0.22), 0.06), 1.0);
  return d;
}

float emit(vec3 p) { return 0.75; }
`;

const AIRPLANE = `
float map(vec3 p) {
  float d = 1e3;
  p.y -= 0.06 * sin(time * 1.3);
  p.xy = rotate(0.14 * sin(time * 0.8)) * p.xy;
  p.yz = rotate(0.07 * sin(time * 1.1 + 1.0)) * p.yz;

  // Two cambered wings joined by struts
  vec3 w = vec3(p.x, abs(p.y) - 0.3, p.z);
  float ribs = 0.75 + 0.45 * step(0.16, abs(fract(p.x * 5.0) - 0.5));
  float camber = 0.09 * (p.z * p.z);
  add(d, (box(vec3(w.x, abs(p.y + camber) - 0.3, w.z), vec3(1.68, 0.012, 0.29)) - 0.012) * 0.9, ribs);
  vec3 s = vec3(p.x - clamp(floor(p.x / 0.54 + 0.5), -3.0, 3.0) * 0.54, p.y, abs(p.z) - 0.23);
  add(d, box(s, vec3(0.016, 0.3, 0.016)), 1.0);

  // Elevator in front, rudder behind
  vec3 e = p - vec3(0.0, -0.08, 1.12);
  add(d, box(vec3(e.x, abs(e.y) - 0.13, e.z), vec3(0.55, 0.01, 0.13)) - 0.008, 1.0);
  add(d, box(vec3(abs(e.x) - 0.3, e.yz), vec3(0.014, 0.13, 0.014)), 1.0);
  vec3 r = p - vec3(0.0, 0.02, -1.05);
  add(d, box(vec3(abs(r.x) - 0.1, r.yz), vec3(0.01, 0.27, 0.13)) - 0.008, 1.0);
  vec3 b = vec3(abs(p.x), p.yz);
  add(d, capsule(b, vec3(0.3, -0.42, -0.35), vec3(0.3, -0.42, 0.75), 0.02), 1.0);
  add(d, capsule(b, vec3(0.3, -0.42, 0.75), vec3(0.3, -0.05, 1.12), 0.02), 1.0);
  add(d, capsule(b, vec3(0.3, 0.3, 0.25), vec3(0.3, 0.02, 1.12), 0.016), 0.8);
  add(d, capsule(b, vec3(0.3, 0.3, -0.25), vec3(0.1, 0.25, -1.05), 0.016), 0.8);
  add(d, capsule(b, vec3(0.3, -0.3, -0.25), vec3(0.1, -0.2, -1.05), 0.016), 0.8);
  add(d, box(b - vec3(0.3, -0.36, 0.0), vec3(0.016, 0.07, 0.016)), 1.0);

  // Engine, pilot and propellers
  add(d, box(p - vec3(0.2, -0.19, 0.02), vec3(0.11, 0.09, 0.17)) - 0.01, 0.9);
  add(d, capsule(p, vec3(-0.18, -0.2, -0.3), vec3(-0.18, -0.2, 0.2), 0.07), 0.6);
  add(d, length(p - vec3(-0.18, -0.13, 0.32)) - 0.075, 1.0);
  vec3 q = b - vec3(0.72, 0.0, -0.42);
  add(d, cylinderZ(q, 0.035, 0.12), 1.0);
  q.xy = rotate(time * 13.0) * q.xy;
  add(d, box(q, vec3(0.045, 0.4, 0.012)) - 0.008, 1.5);
  return d;
}
`;

const MODEL_T = `
float map(vec3 p) {
  float d = 1e3;
  p.y += 0.12;
  // Far away, the distance to a box around it all is enough.
  float outside = box(p - vec3(0.02, 0.08, 0.0), vec3(1.55, 1.05, 0.78));
  if (outside > 0.25) return outside;
  vec3 g = p;
  // The body rocks a little on its springs, over wheels that stay on the road.
  p.y -= 0.018 * sin(time * 9.0) + 0.012 * sin(time * 5.3);
  p.xy = rotate(0.012 * sin(time * 6.1)) * p.xy;
  vec3 q = vec3(p.xy, abs(p.z));

  // Hood, radiator and body
  add(d, box(p - vec3(0.78, -0.12, 0.0), vec3(0.3, 0.2, 0.27)) - 0.03, fract(p.x * 15.0) > 0.5 && p.y < 0.0 ? 0.25 : 0.5);
  add(d, box(p - vec3(1.13, -0.1, 0.0), vec3(0.035, 0.27, 0.29)) - 0.015, abs(p.z) < 0.23 && abs(p.y + 0.1) < 0.2 ? (fract(p.y * 12.0) > 0.4 ? 0.75 : 0.2) : 1.6);
  add(d, box(p - vec3(-0.35, -0.2, 0.0), vec3(0.83, 0.16, 0.42)) - 0.03, 0.42);
  add(d, box(p - vec3(-1.1, 0.02, 0.0), vec3(0.06, 0.32, 0.43)) - 0.03, 0.5);
  add(d, box(p - vec3(-0.78, 0.02, 0.0), vec3(0.24, 0.08, 0.38)) - 0.04, 0.7);
  add(d, box(p - vec3(-0.15, 0.1, 0.0), vec3(0.06, 0.24, 0.4)) - 0.03, 0.6);
  add(d, box(p - vec3(0.1, 0.0, 0.0), vec3(0.2, 0.06, 0.38)) - 0.03, 0.7);

  // Folding roof on thin posts, windshield and steering wheel
  add(d, (box(p - vec3(-0.32, 1.02 - 0.05 * p.x * p.x, 0.0), vec3(0.92, 0.03, 0.5)) - 0.03) * 0.9, 0.6);
  add(d, capsule(q, vec3(0.45, 0.05, 0.42), vec3(0.42, 1.0, 0.44), 0.022), 1.2);
  add(d, capsule(q, vec3(-0.15, 0.2, 0.44), vec3(-0.2, 1.0, 0.44), 0.018), 1.0);
  add(d, capsule(q, vec3(-1.1, 0.25, 0.44), vec3(-1.12, 0.96, 0.44), 0.022), 1.0);
  add(d, box(p - vec3(0.43, 0.56, 0.0), vec3(0.012, 0.018, 0.42)), 1.2);
  vec3 s = p - vec3(0.2, 0.42, 0.18);
  s.xy = rotate(-0.6) * s.xy;
  add(d, length(vec2(length(s.xz) - 0.15, s.y)) - 0.018, 1.2);
  add(d, capsule(p, vec3(0.2, 0.42, 0.18), vec3(0.45, 0.05, 0.18), 0.018), 0.9);

  // Lamps
  vec3 l = q - vec3(1.24, 0.02, 0.36);
  add(d, cylinderY(l.yxz, 0.115, 0.07) - 0.01, l.x > 0.06 ? LIT : 1.2);

  // Fenders and running boards
  vec3 f = vec3(abs(p.x - 0.05) - 0.92, p.y + 0.5, q.z - 0.6);
  float r = length(f.xy);
  float fender = max(abs(r - 0.53) - 0.018, max(abs(f.z) - 0.13, -f.y - 0.16));
  add(d, fender * 0.9, 0.75);
  add(d, box(q - vec3(0.05, -0.62, 0.6), vec3(0.5, 0.018, 0.13)) - 0.01, 0.8);

  // Spoked wheels
  vec3 w = vec3(abs(g.x - 0.05) - 0.92, g.y + 0.52, abs(g.z) - 0.6);
  float side = g.x > 0.05 ? 1.0 : -1.0;
  r = length(w.xy);
  add(d, length(vec2(r - 0.4, w.z)) - 0.05, 0.9);
  add(d, cylinderZ(w, 0.075, 0.07), 1.3);
  w.xy = rotate(side * time * 5.0) * w.xy;
  float sector = 6.28318 / 10.0;
  float a = mod(atan(w.y, w.x) + sector * 0.5, sector) - sector * 0.5;
  add(d, capsule(vec3(r * cos(a), r * sin(a), w.z), vec3(0.06, 0.0, 0.0), vec3(0.38, 0.0, 0.0), 0.02), 1.4);
  add(d, cylinderZ(vec3(abs(g.x - 0.05) - 0.92, g.y + 0.52, g.z), 0.03, 0.56), 0.6);
  return d;
}

float emit(vec3 p) { return 1.1; }

/** Light spilling forward from the lamps. */
float glowAt(vec3 p) {
  vec3 q = vec3(p.x - 1.33, p.y + 0.1, abs(p.z) - 0.36);
  if (q.x < 0.0) return 0.0;
  float width = 0.09 + 0.28 * q.x;
  return 2.6 * exp(-dot(q.yz, q.yz) / (width * width)) * smoothstep(0.6, 0.0, q.x);
}
`;

const SATELLITE = `
vec3 tumble(vec3 p) {
  p.xy = rotate(0.55 + 0.1 * sin(time * 0.5)) * p.xy;
  p.yz = rotate(time * 0.55) * p.yz;
  return p - vec3(0.72, 0.0, 0.0);
}

float map(vec3 p) {
  float d = 1e3;
  p = tumble(p);
  // Polished shell in two halves, bolted together
  float around = atan(p.z, p.y);
  add(d, length(p) - 0.62, 0.8);
  add(d, cylinderY(p.yxz, 0.655, 0.022) - 0.008, fract(around * 5.73) > 0.5 ? 1.5 : 0.35);
  add(d, cylinderY((p - vec3(0.6, 0.0, 0.0)).yxz, 0.16, 0.03) - 0.01, 1.2);

  // Four long antennas swept back
  vec3 q = vec3(p.x, abs(p.y), abs(p.z));
  add(d, capsule(q, vec3(0.12, 0.42, 0.42), vec3(-0.12, 0.48, 0.48), 0.07), 1.2);
  add(d, capsule(q, vec3(0.0, 0.45, 0.45), vec3(-2.05, 0.86, 0.86), 0.022), 1.6);
  return d;
}

/** Each beep spreads out as a thin shell. */
float glowAt(vec3 p) {
  float r = length(tumble(p));
  float beep = fract(time / 1.5);
  float shell = (r - 0.62 - 0.6 * beep) / 0.045;
  return 1.1 * exp(-shell * shell) * (1.0 - beep) * (1.0 - beep);
}
`;

const ROCKET = `
float map(vec3 p) {
  float d = 1e3;
  p.x -= 0.006 * sin(time * 31.0);
  float around = atan(p.z, p.x);
  // The black and white roll pattern
  float quarter = step(0.0, sin(around * 2.0));
  float first = p.y < -0.3 && p.y > -0.56 ? quarter : p.y < 0.02 ? 1.0 : 0.0;
  add(d, cylinderY(p - vec3(0.0, -0.32, 0.0), 0.27, 0.42), mix(0.1, 1.0, first));
  float second = p.y < 0.24 ? 1.0 - quarter : 1.0;
  add(d, cylinderY(p - vec3(0.0, 0.33, 0.0), 0.265, 0.21), mix(0.1, 1.0, second));
  float cone = 0.265 - 0.085 * smoothstep(0.54, 0.66, p.y);
  add(d, cylinderY(p - vec3(0.0, 0.6, 0.0), cone, 0.06) * 0.8, 0.12);
  add(d, cylinderY(p - vec3(0.0, 0.79, 0.0), 0.18, 0.13), 1.0);
  cone = 0.18 - 0.1 * smoothstep(0.92, 1.06, p.y);
  add(d, cylinderY(p - vec3(0.0, 0.99, 0.0), cone, 0.07) * 0.7, 0.85);
  cone = 0.08 - 0.06 * smoothstep(1.06, 1.17, p.y);
  add(d, cylinderY(p - vec3(0.0, 1.11, 0.0), cone, 0.06) * 0.8, 1.2);
  add(d, capsule(p, vec3(0.0, 1.15, 0.0), vec3(0.0, 1.36, 0.0), 0.014), 1.2);
  // Bands, fins and engines
  add(d, cylinderY(vec3(p.x, abs(p.y + 0.3) - 0.27, p.z), 0.278, 0.012), 0.5);
  vec3 q = vec3(abs(p.x), p.y, abs(p.z));
  if (q.z > q.x) q.xz = q.zx;
  add(d, max(box(q - vec3(0.33, -0.68, 0.0), vec3(0.14, 0.15, 0.012)), (q.x + q.y * 0.7 + 0.0) * 0.8), 1.1);
  add(d, cylinderY(q - vec3(0.13, -0.8, 0.13), 0.06 - 0.25 * (p.y + 0.8), 0.07) * 0.8, 0.9);
  return d;
}

float glowAt(vec3 p) {
  float below = -0.8 - p.y;
  if (below < 0.0) return 0.0;
  float flutter = 0.05 * sin(p.y * 15.0 + time * 26.0) + 0.03 * sin(p.y * 31.0 + time * 41.0);
  float width = 0.2 + 0.1 * below + flutter * below;
  float core = exp(-pow(length(p.xz) / width, 2.0) * 2.2);
  return core * 6.0 * smoothstep(0.95, 0.0, below);
}
`;

const MICROPROCESSOR = `
float map(vec3 p) {
  float d = 1e3;
  float notch = length(p.xz - vec2(-1.5, 0.0)) - 0.11;
  add(d, max(box(p, vec3(1.5, 0.12, 0.5)) - 0.015, -max(notch, -p.y)), 0.17);
  bool die = p.y > 0.155 && abs(p.x) < 0.42 && abs(p.z) < 0.32;
  add(d, box(p - vec3(0.0, 0.14, 0.0), vec3(0.5, 0.02, 0.4)) - 0.006, die ? LIT : 0.9);
  vec3 q = vec3(p.x, p.y, abs(p.z));
  q.x -= clamp(floor(q.x / 0.36) + 0.5, -3.5, 3.5) * 0.36;
  add(d, box(q - vec3(0.0, 0.0, 0.58), vec3(0.085, 0.02, 0.09)), 1.0);
  add(d, box(q - vec3(0.0, -0.13, 0.66), vec3(0.085, 0.15, 0.02)), 1.0);
  add(d, box(q - vec3(0.0, -0.42, 0.66), vec3(0.038, 0.2, 0.02)), 1.0);
  return d;
}

/** The circuit on the chip's die, with signals running along it. */
float circuit(vec2 p) {
  vec2 cell = floor(p * 30.0);
  vec2 f = fract(p * 30.0);
  float lane = step(0.5, hash(floor(cell / 3.0)));
  float along = lane > 0.5 ? cell.x : cell.y;
  float across = lane > 0.5 ? cell.y : cell.x;
  float line = step(0.3, lane > 0.5 ? f.y : f.x);
  float pulse = fract(along * 0.06 - time * (0.35 + 0.5 * hash(vec2(across, 3.0))) + hash(vec2(across, 7.0)));
  return line * (0.12 + 1.3 * smoothstep(0.65, 1.0, pulse));
}

float emit(vec3 p) { return circuit(p.xz); }
`;

const COMPUTER = `
const float FRONT = 0.42;

float map(vec3 p) {
  float d = 1e3;
  p.y += 0.02;
  // Case, with a recessed screen and a slot for the disk
  vec3 b = p - vec3(0.0, 0.18, -0.1);
  float body = box(b, vec3(0.62, 0.84, 0.5)) - 0.03;
  vec2 face = abs(p.xy - vec2(0.0, 0.42)) - vec2(0.47, 0.37);
  float well = max(max(face.x, face.y), FRONT - 0.07 - p.z);
  float slot = max(max(abs(p.x - 0.28) - 0.22, abs(p.y + 0.3) - 0.022), FRONT - 0.1 - p.z);
  float seam = max(abs(p.y + 0.5) - 0.012, FRONT - 0.01 - p.z);
  add(d, max(body, -min(min(well, slot), seam)), 0.62);
  add(d, box(p - vec3(0.0, 0.42, FRONT - 0.075), vec3(0.47, 0.37, 0.02)), LIT);
  add(d, box(p - vec3(-0.44, -0.3, FRONT + 0.02), vec3(0.06, 0.06, 0.01)), 1.2);

  // Keyboard
  vec3 k = p - vec3(-0.05, -0.93, 1.0);
  k.yz = rotate(-0.1) * k.yz;
  add(d, box(k, vec3(0.72, 0.05, 0.27)) - 0.015, 0.5);
  vec3 c = k;
  c.xz -= vec2(clamp(floor(k.x / 0.125) + 0.5, -4.5, 4.5) * 0.125, clamp(floor(k.z / 0.125 + 0.5), -1.0, 1.0) * 0.125);
  add(d, box(c - vec3(0.0, 0.075, 0.0), vec3(0.046, 0.02, 0.046)), 1.2);
  // Mouse and its cable
  add(d, box(p - vec3(1.02, -0.93, 0.95), vec3(0.1, 0.045, 0.16)) - 0.02, 0.8);
  add(d, box(p - vec3(1.02, -0.875, 0.88), vec3(0.07, 0.015, 0.05)) - 0.005, 1.4);
  add(d, capsule(p, vec3(1.02, -0.95, 0.8), vec3(0.75, -0.95, 0.3), 0.016), 0.9);
  add(d, capsule(p, vec3(0.75, -0.95, 0.3), vec3(0.5, -0.8, -0.1), 0.016), 0.9);
  return d;
}

/** Lines of code being typed. */
float emit(vec3 p) {
  vec2 s = vec2(p.x + 0.4, 0.74 - p.y);
  float row = floor(s.y / 0.085);
  float typed = mod(time * 11.0, 110.0);
  float indent = 0.09 * floor(3.0 * hash(vec2(row, 5.0)));
  float letters = 7.0 + floor(10.0 * hash(vec2(row, 1.0)));
  float column = floor((s.x - indent) / 0.038);
  float done = typed - row * 14.0;
  float line = step(0.3, fract(s.y / 0.085));
  if (row < 0.0 || row > 7.0 || column < 0.0 || s.x > 0.82) return 0.05;
  if (done > 0.0 && done < 14.0 && column == floor(min(done, letters))) return 1.1 * line;
  float word = step(0.22, hash(vec2(column, row + 9.0)));
  return max(0.05, line * word * step(column, min(done, letters) - 1.0));
}
`;

const SMARTPHONE = `
/** A slab with rounded corners, seen from the front. */
float slab(vec3 p, vec2 size, float corner, float depth) {
  vec2 q = abs(p.xy) - size + corner;
  float outline = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
  vec2 w = vec2(outline, abs(p.z) - depth);
  return length(max(w, 0.0)) + min(max(w.x, w.y), 0.0);
}

vec3 hold(vec3 p) {
  p.xz = rotate(0.35 * sin(time * 0.9)) * p.xz;
  p.xy = rotate(0.1) * p.xy;
  return p;
}

float map(vec3 p) {
  float d = 1e3;
  p = hold(p);
  add(d, slab(p, vec2(0.8, 1.5), 0.24, 0.09) - 0.02, 1.3);
  add(d, slab(p - vec3(0.0, 0.0, 0.07), vec2(0.765, 1.465), 0.21, 0.05), 0.1);
  add(d, box(p - vec3(0.0, 0.03, 0.115), vec3(0.68, 1.08, 0.012)), LIT);
  // Speaker, home button and volume keys
  add(d, slab(p - vec3(0.0, 1.29, 0.12), vec2(0.15, 0.025), 0.025, 0.012), 1.5);
  vec2 ring = vec2(length(p.xy - vec2(0.0, -1.27)) - 0.12, p.z - 0.12);
  add(d, length(ring) - 0.016, 1.4);
  add(d, box(vec3(p.x + 0.83, abs(p.y - 0.75) - 0.12, p.z), vec3(0.02, 0.08, 0.03)), 1.0);
  return d;
}

/** Pages of app icons, swiped every couple of seconds. */
float emit(vec3 p) {
  vec2 s = hold(p).xy - vec2(0.0, 0.03);
  // Signal and battery
  if (s.y > 0.9) return abs(abs(s.x) - 0.55) < 0.07 && abs(s.y - 0.98) < 0.025 ? 0.9 : 0.0;
  float swipe = time / 2.2;
  float page = floor(swipe) + smoothstep(0.72, 1.0, fract(swipe));
  bool dock = s.y < -0.68;
  if (!dock) s.x += page * 1.36;
  vec2 grid = vec2(0.34, 0.37);
  s.y += dock ? 0.88 : 0.05;
  vec2 cell = dock ? vec2(floor(s.x / grid.x), 9.0) : floor(vec2(s.x / grid.x, s.y / grid.y + 0.5));
  vec2 f = vec2(s.x - (cell.x + 0.5) * grid.x, dock ? s.y : s.y - cell.y * grid.y);
  if (dock ? abs(s.y) > 0.17 : abs(cell.y - 0.5) > 2.0) return 0.0;
  vec2 q = abs(f) - 0.075;
  float icon = length(max(q, 0.0)) - 0.05;
  if (icon > 0.0) return dock ? 0.14 : 0.03;
  // Each icon gets its own brightness and one of a few simple marks.
  float kind = hash(cell + 3.0);
  float base = 0.35 + 0.5 * hash(cell + 11.0);
  float mark = kind < 0.25 ? length(f) - 0.055
    : kind < 0.5 ? abs(length(f) - 0.055) - 0.016
    : kind < 0.75 ? max(abs(f.x) - 0.07, abs(abs(f.y) - 0.035) - 0.014)
    : max(abs(f.x) + abs(f.y) - 0.075, -f.y - 0.05);
  return mark < 0.0 ? (base > 0.6 ? 0.05 : 1.1) : base;
}
`;

const GPU_RACK = `
const float UNIT = 0.46;
const float SCALE = 1.14;

float map(vec3 p) {
  float d = 1e3;
  p *= SCALE;
  // Cabinet with an open front
  vec3 q = vec3(abs(p.x), p.yz);
  add(d, box(q - vec3(0.86, 0.0, 0.0), vec3(0.04, 1.5, 0.62)) - 0.01, 0.45);
  add(d, box(vec3(p.x, abs(p.y) - 1.5, p.z), vec3(0.9, 0.05, 0.62)) - 0.01, 0.6);
  add(d, box(q - vec3(0.86, 0.0, 0.64), vec3(0.05, 1.54, 0.03)) - 0.005, fract(p.y * 13.0) > 0.7 ? 0.1 : 1.1);
  add(d, box(vec3(q.x - 0.7, p.y + 1.62, abs(p.z) - 0.48), vec3(0.07, 0.07, 0.07)), 0.8);

  // Six servers, each with three fans behind the front panel and a row of lights
  float row = clamp(floor(p.y / UNIT) + 0.5, -2.5, 2.5);
  vec3 u = vec3(p.x, p.y - row * UNIT, p.z);
  add(d, box(u, vec3(0.79, 0.2, 0.54)) - 0.008, 0.3);
  float column = clamp(floor(u.x / 0.44 + 0.5), -1.0, 1.0);
  vec3 f = u - vec3(column * 0.44, 0.03, 0.56);
  float r = length(f.xy);
  float spin = atan(f.y, f.x) + r * 5.0 - time * (4.0 + column + row * 0.6);
  float blade = r < 0.04 ? 1.4 : 0.12 + 1.1 * smoothstep(0.1, 0.6, sin(spin * 5.0));
  add(d, cylinderZ(f, 0.145, 0.012), blade);
  add(d, length(vec2(r - 0.158, f.z)) - 0.018, 1.4);
  vec3 l = u - vec3(0.0, -0.165, 0.56);
  l.x -= clamp(floor(l.x / 0.1) + 0.5, -6.5, 6.5) * 0.1;
  add(d, box(l, vec3(0.036, 0.03, 0.02)), LIT);
  return d / SCALE;
}

/** Work rippling across the lights. */
float emit(vec3 p) {
  p *= SCALE;
  vec2 cell = vec2(floor(p.x / 0.1), floor(p.y / UNIT));
  float wave = 0.5 + 0.5 * sin(cell.x * 0.55 + cell.y * 1.3 - time * 4.5);
  float busy = step(0.35, hash(cell + floor(time * 7.0 + hash(cell) * 5.0)));
  return 0.1 + 1.1 * wave * wave * (0.4 + 0.6 * busy);
}
`;

export const MACHINES: Machine[] = [
  { name: "Printing press", year: 1440, yaw: 0.6, pitch: 0.32, source: PRINTING_PRESS },
  { name: "Steam engine", year: 1788, yaw: -0.5, pitch: 0.2, source: STEAM_ENGINE },
  { name: "Telegraph key", year: 1844, yaw: -0.45, pitch: 0.36, source: TELEGRAPH, glows: true },
  { name: "Light bulb", year: 1879, yaw: 0.45, pitch: 0.1, source: LIGHT_BULB, glows: true, glass: true },
  { name: "Gramophone", year: 1887, yaw: -0.35, pitch: 0.38, source: GRAMOPHONE },
  { name: "Airplane", year: 1903, yaw: 0.55, pitch: 0.32, source: AIRPLANE },
  { name: "Model T", year: 1908, yaw: 0.6, pitch: 0.2, source: MODEL_T, glows: true },
  { name: "Satellite", year: 1957, yaw: 0.3, pitch: 0.15, source: SATELLITE, glows: true },
  { name: "Moon rocket", year: 1969, yaw: 0.4, pitch: 0.08, source: ROCKET, glows: true },
  { name: "Microprocessor", year: 1971, yaw: 0.62, pitch: 0.72, source: MICROPROCESSOR },
  { name: "Personal computer", year: 1984, yaw: -0.5, pitch: 0.24, source: COMPUTER },
  { name: "Smartphone", year: 2007, yaw: -0.45, pitch: 0.16, source: SMARTPHONE },
  { name: "GPU rack", year: 2022, yaw: 0.36, pitch: 0.14, source: GPU_RACK },
];

const LIBRARY = `
precision highp float;

uniform vec2 resolution;
uniform float time;
uniform vec2 pointer;

const float LIT = 9.0;
float material;

mat2 rotate(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float box(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}

float cylinderY(vec3 p, float r, float h) {
  vec2 q = vec2(length(p.xz) - r, abs(p.y) - h);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}

float cylinderZ(vec3 p, float r, float h) { return cylinderY(p.xzy, r, h); }

float capsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r;
}

float smoothUnion(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

/** Keeps the nearer surface and remembers how bright its metal is. */
void add(inout float d, float shape, float shade) {
  if (shape < d) { d = shape; material = shade; }
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;

const RENDER = `
vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0015, 0.0);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)));
}

#ifdef GLASS
vec3 glassNormal(vec3 p) {
  vec2 e = vec2(0.002, 0.0);
  return normalize(vec3(
    glass(p + e.xyy) - glass(p - e.xyy),
    glass(p + e.yxy) - glass(p - e.yxy),
    glass(p + e.yyx) - glass(p - e.yyx)));
}
#endif

/** 8x8 ordered dithering threshold. */
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

void main() {
  gl_FragColor = vec4(0.0);
  vec2 uv = (gl_FragCoord.xy - 0.5 * resolution) / min(resolution.x, resolution.y);
  float yaw = YAW + pointer.x * 0.7 + 0.16 * sin(time * 0.3);
  float pitch = PITCH + pointer.y * 0.35;

  vec3 origin = vec3(0.0, 0.0, 9.0);
  vec3 ray = normalize(vec3(uv * 3.95, -9.0));
  mat2 tip = rotate(pitch), spin = rotate(yaw);
  origin.yz = tip * origin.yz; ray.yz = tip * ray.yz;
  origin.xz = spin * origin.xz; ray.xz = spin * ray.xz;

  // Skip rays that miss the machine altogether.
  if (length(cross(origin, ray)) > 1.95) return;

  vec3 key = normalize(vec3(-0.5, 0.75, 0.55));
  key.xz = spin * key.xz;

  float light = 0.0, warm = 0.0, glow = 0.0;
  float t = 7.0;
  bool hit = false;
  for (int i = 0; i < 90; i++) {
    vec3 p = origin + ray * t;
    float d = map(p);
#ifdef GLOW
    float stride = min(d * 0.9, 0.1);
    glow += stride * glowAt(p);
#else
    float stride = d * 0.9;
#endif
    if (d < 0.002) { hit = true; break; }
    t += stride;
    if (t > 11.0) break;
  }

  if (hit) {
    vec3 p = origin + ray * t;
    map(p);
    float shade = material;
    vec3 n = normalAt(p);
    if (shade == LIT) {
      light = emit(p);
      warm = 1.0;
    } else {
      float diffuse = max(dot(n, key), 0.0);
      float shadow = 1.0, s = 0.04;
      for (int i = 0; i < 22; i++) {
        float d = map(p + key * s);
        shadow = min(shadow, 9.0 * d / s);
        s += clamp(d, 0.03, 0.2);
        if (shadow < 0.02 || s > 2.6) break;
      }
      shadow = clamp(shadow, 0.0, 1.0);
      float occlusion = clamp(map(p + n * 0.1) / 0.1, 0.0, 1.0);
      float edge = pow(1.0 - max(dot(n, -ray), 0.0), 3.0);
      float shine = pow(max(dot(reflect(ray, n), key), 0.0), 24.0);
      light = shade * (0.035 + 0.95 * diffuse * shadow) * (0.35 + 0.65 * occlusion);
      light += 0.42 * edge * occlusion + 0.55 * shine * shadow * shade;
    }
  }

  glow = clamp(glow - 0.05, 0.0, 0.9);
  light += glow;
  warm = max(warm, smoothstep(0.02, 0.1, glow));

#ifdef GLASS
  float g = 7.0;
  for (int i = 0; i < 48; i++) {
    float d = glass(origin + ray * g);
    if (d < 0.003) {
      vec3 n = glassNormal(origin + ray * g);
      float rim = pow(1.0 - max(dot(n, -ray), 0.0), 2.6);
      float shine = pow(max(dot(reflect(ray, n), key), 0.0), 60.0);
      light += 0.75 * rim + 1.1 * shine + 0.015;
      break;
    }
    g += d;
    if (g > 11.0) break;
  }
#endif

  light = pow(clamp(light, 0.0, 1.0), 0.85);
  if (light < bayer8(floor(gl_FragCoord.xy)) + 0.012) return;
  gl_FragColor = vec4(mix(vec3(0.933, 0.929, 0.91), vec3(1.0, 0.7, 0.33), warm), 1.0);
}
`;

export function machineShader({ source, yaw, pitch, glows, glass }: Machine) {
  return [
    glows ? "#define GLOW" : "",
    glass ? "#define GLASS" : "",
    `#define YAW ${yaw.toFixed(3)}`,
    `#define PITCH ${pitch.toFixed(3)}`,
    LIBRARY,
    source,
    source.includes("float emit(") ? "" : "float emit(vec3 p) { return 1.0; }",
    RENDER,
  ].join("\n");
}

export const MACHINE_VERTEX_SHADER =
  "attribute vec2 corner; void main() { gl_Position = vec4(corner, 0, 1); }";

/** Copies the small picture of a machine to the screen, one texel per dot. */
export const COPY_FRAGMENT_SHADER = `
precision mediump float;
uniform sampler2D picture;
uniform vec2 screen;
uniform float opacity;

void main() {
  gl_FragColor = texture2D(picture, gl_FragCoord.xy / screen) * opacity;
}
`;

/**
 * One dot shifting from its place in the last machine to its place in the next, by a short and
 * nearly straight path. Dots leave in a soft wave, so one shape melts into the other.
 */
export const FLIGHT_VERTEX_SHADER = `
attribute vec4 path;
/** Warmth at each end, a random seed, and when the wave arrives, from 0 to 1. */
attribute vec4 traits;
uniform vec2 resolution;
uniform float progress;
uniform float dotSize;
uniform float opacity;
uniform float arriving;
varying float warm;
varying float alpha;
varying float roundness;

void main() {
  vec2 middle = 0.5 * resolution;
  float size = min(resolution.x, resolution.y);
  vec2 a = (path.xy + 0.5 - middle) / size;
  vec2 b = (path.zw + 0.5 - middle) / size;

  float start = 0.12 * traits.w + 0.04 * traits.z;
  float t = clamp((progress - start) / 0.84, 0.0, 1.0);
  // Already moving when it leaves and still moving when it lands, so it never seems to stop.
  float eased = mix(t * t * (3.0 - 2.0 * t), t, 0.3);
  float away = sin(3.14159 * eased);

  // A slight bend, so the shift feels soft rather than mechanical.
  vec2 way = b - a;
  vec2 p = mix(a, b, eased) + away * 0.1 * vec2(-way.y, way.x);

  gl_Position = vec4(p * size / resolution * 2.0, 0.0, 1.0);
  gl_PointSize = dotSize * mix(1.0, 0.86, away);
  roundness = smoothstep(0.0, 0.4, away);
  alpha = opacity * mix(1.0, 0.85, away) * mix(1.0, smoothstep(0.0, 0.7, eased), arriving);
  warm = mix(traits.x, traits.y, eased);
}
`;

export const FLIGHT_FRAGMENT_SHADER = `
precision mediump float;
varying float warm;
varying float alpha;
varying float roundness;

void main() {
  // Square while it is part of a machine, round while it flows.
  float edge = length(gl_PointCoord - 0.5);
  float shape = mix(1.0, smoothstep(0.52, 0.3, edge), roundness);
  vec3 ink = mix(vec3(0.933, 0.929, 0.91), vec3(1.0, 0.7, 0.33), warm);
  gl_FragColor = vec4(ink, 1.0) * alpha * shape;
}
`;
