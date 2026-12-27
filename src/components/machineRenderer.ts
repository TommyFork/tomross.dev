import {
  FLIGHT_FRAGMENT_SHADER,
  FLIGHT_VERTEX_SHADER,
  MACHINE_VERTEX_SHADER,
  MACHINES,
  machineShader,
} from "@/components/machines.glsl";

export interface Pose {
  time: number;
  x: number;
  y: number;
}

/** Lit dots as x, y, warmth triples. */
type Dots = number[];

/** Values per dot: start x and y, end x and y, warmth at each end, and a random seed. */
const FLIGHT_VALUES = 7;

/** Draws machines with WebGL. Returns null where that is missing or known to be slow. */
export function createRenderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
  if (!context) return null;
  const gl = context;

  const link = (vertex: string, fragment: string) => {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) continue;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    return program;
  };

  const programs: (WebGLProgram | undefined)[] = [];
  /** Starts compiling a machine, so the browser can finish before it is needed. */
  const prepare = (machine: number) =>
    (programs[machine] ??= link(MACHINE_VERTEX_SHADER, machineShader(MACHINES[machine])));

  const flight = link(FLIGHT_VERTEX_SHADER, FLIGHT_FRAGMENT_SHADER);
  const triangle = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const paths = gl.createBuffer();
  let flying = 0;

  const bind = (program: WebGLProgram, buffer: WebGLBuffer, attributes: [string, number][]) => {
    const stride = attributes.reduce((total, [, size]) => total + size, 0) * 4;
    let offset = 0;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [name, size] of attributes) {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset);
      offset += size * 4;
    }
    gl.uniform2f(gl.getUniformLocation(program, "resolution"), canvas.width, canvas.height);
  };

  const draw = (machine: number, { time, x, y }: Pose) => {
    const program = prepare(machine);
    bind(program, triangle, [["corner", 2]]);
    gl.uniform1f(gl.getUniformLocation(program, "time"), time);
    gl.uniform2f(gl.getUniformLocation(program, "pointer"), x, y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /** The dots that make up a machine, ordered from the middle outwards. */
  const dotsOf = (machine: number, pose: Pose): Dots => {
    const { width, height } = canvas;
    const pixels = new Uint8Array(width * height * 4);
    draw(machine, pose);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    const lit: [distance: number, x: number, y: number, warm: number][] = [];
    for (let i = 0; i < width * height; i++) {
      if (!pixels[i * 4 + 3]) continue;
      const x = i % width;
      const y = Math.floor(i / width);
      const warm = Math.max(0, Math.min(1, (232 - pixels[i * 4 + 2]) / 148));
      lit.push([Math.hypot(x - width / 2, y - height / 2), x, y, warm]);
    }
    return lit.sort((a, b) => a[0] - b[0]).flatMap(([, x, y, warm]) => [x, y, warm]);
  };

  /** Dots waiting out of sight, for the first machine to be built from. */
  const offstage = (count: number): Dots =>
    Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.hypot(canvas.width, canvas.height) * (0.55 + Math.random() * 0.3);
      return [
        canvas.width / 2 + Math.cos(angle) * distance,
        canvas.height / 2 + Math.sin(angle) * distance,
        0,
      ];
    }).flat();

  return {
    prepare,
    draw,

    works: (machine: number) =>
      Boolean(gl.getProgramParameter(prepare(machine), gl.LINK_STATUS)),

    /** Pairs every dot of one machine with a dot of the next. */
    takeOff(from: number | null, pose: Pose, to: number, landing: Pose) {
      const next = dotsOf(to, landing);
      const previous = from === null ? offstage(next.length / 3) : dotsOf(from, pose);
      const [starts, ends] = [previous.length / 3, next.length / 3];
      flying = starts && ends ? Math.max(starts, ends) : 0;
      const values = new Float32Array(flying * FLIGHT_VALUES);
      for (let i = 0; i < flying; i++) {
        const a = Math.floor((i * starts) / flying) * 3;
        const b = Math.floor((i * ends) / flying) * 3;
        values.set(
          [previous[a], previous[a + 1], next[b], next[b + 1], previous[a + 2], next[b + 2], Math.random()],
          i * FLIGHT_VALUES,
        );
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, paths);
      gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
    },

    /** Draws the dots partway between the two machines. */
    fly(progress: number) {
      bind(flight, paths, [
        ["path", 4],
        ["traits", 3],
      ]);
      gl.uniform1f(gl.getUniformLocation(flight, "progress"), progress);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, flying);
    },
  };
}
