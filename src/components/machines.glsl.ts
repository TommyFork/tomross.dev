/**
 * Three machines, ray-marched and then dithered to single dots: a Boulton and Watt beam engine,
 * a carbon-filament light bulb, and an Intel 4004.
 */
export const FRAGMENT_SHADER = `
precision highp float;

uniform vec2 resolution;
uniform float time;
uniform vec2 pointer;
uniform float from;
uniform float to;
uniform float progress;

float scene;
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

float engine(vec3 p) {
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

float filament(vec3 p) {
  vec3 q = p - vec3(0.0, 0.5, 0.0);
  float arch = length(vec2(length(q.xy) - 0.2, q.z));
  float legs = length(vec2(length(vec2(abs(q.x) - 0.2, max(-q.y - 0.52, 0.0))), q.z));
  return (q.y > 0.0 ? arch : legs) - 0.016;
}

float bulb(vec3 p) {
  float d = 1e3;
  add(d, filament(p), 3.0);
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

float chip(vec3 p) {
  float d = 1e3;
  float notch = length(p.xz - vec2(-1.5, 0.0)) - 0.11;
  add(d, max(box(p, vec3(1.5, 0.12, 0.5)) - 0.015, -max(notch, -p.y)), 0.17);
  add(d, box(p - vec3(0.0, 0.14, 0.0), vec3(0.5, 0.02, 0.4)) - 0.006, 0.9);
  vec3 q = vec3(p.x, p.y, abs(p.z));
  q.x -= clamp(floor(q.x / 0.36) + 0.5, -3.5, 3.5) * 0.36;
  add(d, box(q - vec3(0.0, 0.0, 0.58), vec3(0.085, 0.02, 0.09)), 1.0);
  add(d, box(q - vec3(0.0, -0.13, 0.66), vec3(0.085, 0.15, 0.02)), 1.0);
  add(d, box(q - vec3(0.0, -0.42, 0.66), vec3(0.038, 0.2, 0.02)), 1.0);
  return d;
}

float map(vec3 p) {
  if (scene < 0.5) return engine(p);
  if (scene < 1.5) return bulb(p);
  return chip(p);
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0015, 0.0);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)));
}

vec3 glassNormal(vec3 p) {
  vec2 e = vec2(0.002, 0.0);
  return normalize(vec3(
    glass(p + e.xyy) - glass(p - e.xyy),
    glass(p + e.yxy) - glass(p - e.yxy),
    glass(p + e.yyx) - glass(p - e.yyx)));
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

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

/** 8x8 ordered dithering threshold. */
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

void main() {
  vec2 pixel = floor(gl_FragCoord.xy);
  // Each dot switches machine at its own moment, so one dissolves into the next.
  scene = hash(pixel) < progress ? to : from;
  gl_FragColor = vec4(0.0);
  if (scene > 2.5) return;

  vec2 uv = (gl_FragCoord.xy - 0.5 * resolution) / min(resolution.x, resolution.y);
  float yaw = scene < 0.5 ? -0.5 : scene < 1.5 ? 0.45 : 0.62;
  float pitch = scene < 0.5 ? 0.2 : scene < 1.5 ? 0.1 : 0.72;
  yaw += pointer.x * 0.7 + 0.16 * sin(time * 0.3);
  pitch += pointer.y * 0.35;

  vec3 origin = vec3(0.0, scene < 1.5 && scene > 0.5 ? 0.02 : -0.08, 9.0);
  vec3 ray = normalize(vec3(uv * 3.95, -9.0));
  mat2 tip = rotate(pitch), spin = rotate(yaw);
  origin.yz = tip * origin.yz; ray.yz = tip * ray.yz;
  origin.xz = spin * origin.xz; ray.xz = spin * ray.xz;

  // Skip rays that miss the machine altogether.
  if (length(cross(origin, ray)) > 1.95) return;

  vec3 key = normalize(vec3(-0.5, 0.75, 0.55));
  key.xz = spin * key.xz;

  float light = 0.0, warm = 0.0, glow = 0.0;
  float t = 6.0;
  bool hit = false;
  for (int i = 0; i < 90; i++) {
    vec3 p = origin + ray * t;
    float d = map(p);
    if (scene > 0.5 && scene < 1.5) {
      float f = max(filament(p), 0.0);
      glow += min(d * 0.9, 0.12) * 0.05 / (0.02 + f * f);
    }
    if (d < 0.002) { hit = true; break; }
    t += d * 0.9;
    if (t > 12.5) break;
  }

  if (hit) {
    vec3 p = origin + ray * t;
    map(p);
    float shade = material;
    vec3 n = normalAt(p);
    float diffuse = max(dot(n, key), 0.0);
    float shadow = 1.0, s = 0.04;
    for (int i = 0; i < 22; i++) {
      float d = map(p + key * s);
      shadow = min(shadow, 9.0 * d / s);
      s += clamp(d, 0.03, 0.2);
      if (shadow < 0.02 || s > 2.6) break;
    }
    float occlusion = clamp(map(p + n * 0.1) / 0.1, 0.0, 1.0);
    float edge = pow(1.0 - max(dot(n, -ray), 0.0), 3.0);
    float shine = pow(max(dot(reflect(ray, n), key), 0.0), 24.0);
    light = shade * (0.035 + 0.95 * diffuse * clamp(shadow, 0.0, 1.0)) * (0.35 + 0.65 * occlusion);
    light += 0.42 * edge * occlusion + 0.55 * shine * clamp(shadow, 0.0, 1.0) * shade;
    if (scene > 0.5 && scene < 1.5 && shade > 2.0) { light = 1.2; warm = 1.0; }
    if (scene > 1.5 && p.y > 0.155 && abs(p.x) < 0.42 && abs(p.z) < 0.32) {
      light = circuit(p.xz); warm = 1.0;
    }
  }

  if (scene > 0.5 && scene < 1.5) {
    float flicker = 0.92 + 0.08 * sin(time * 9.0) * sin(time * 3.7);
    glow = clamp(glow * 0.42 * flicker - 0.05, 0.0, 0.9);
    light += glow; warm = max(warm, smoothstep(0.02, 0.1, glow));
    float g = 6.0;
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
      if (g > 12.5) break;
    }
  }

  light = pow(clamp(light, 0.0, 1.0), 0.85);
  float dot_ = step(bayer8(pixel) + 0.012, light);
  vec3 ink = mix(vec3(0.933, 0.929, 0.91), vec3(1.0, 0.7, 0.33), warm);
  gl_FragColor = vec4(ink * dot_, dot_);
}
`;
