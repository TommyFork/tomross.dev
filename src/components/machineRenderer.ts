import {
  COPY_FRAGMENT_SHADER,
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

interface Dot {
  x: number;
  y: number;
  /** 0 for white, 1 for amber. */
  warm: number;
}

/** Values per dot: start x and y, end x and y, warmth at each end, a random seed, and its turn. */
const FLIGHT_VALUES = 8;
/** Fainter copies drawn slightly behind each flying dot, as a trail. */
const TRAIL = 4;
const TRAIL_GAP = 0.0055;

/** Ways one machine can sweep over into the next. Dots with the lowest values go first. */
const FRONTS: ((x: number, y: number) => number)[] = [
  (x) => x,
  (x) => -x,
  (_, y) => y,
  (x, y) => x + y,
  (x, y) => y - x,
  // Around the middle, like the hand of a clock.
  (x, y) => (((Math.atan2(y, x) / (2 * Math.PI) + 1.2) % 1) - 0.5) * 0.8,
];

/**
 * When each dot leaves, from 0 to 1. Counting dots rather than distance keeps the stream even,
 * whether a machine is wide or narrow.
 */
const turns = (starts: Dot[], ends: Dot[], columns: number, rows: number) => {
  const front = FRONTS[Math.floor(Math.random() * FRONTS.length)];
  const size = Math.min(columns, rows);
  const reached = starts.map((start, i) => {
    const x = ((start.x + ends[i].x) / 2 - columns / 2) / size;
    const y = ((start.y + ends[i].y) / 2 - rows / 2) / size;
    // A wavy edge, so it never looks like a straight wipe.
    return front(x, y) + 0.05 * Math.sin(x * 11 + 2 * Math.sin(y * 9)) * Math.cos(y * 13);
  });
  const order = reached.map((_, i) => i).sort((a, b) => reached[a] - reached[b]);
  const result = new Float32Array(starts.length);
  order.forEach((dot, rank) => (result[dot] = rank / order.length));
  return result;
};

/** Repeats or skips dots evenly to get exactly `count`. */
const resample = (dots: Dot[], count: number) =>
  Array.from({ length: count }, (_, i) => dots[Math.floor((i * dots.length) / count)]);

/**
 * Takes dots ordered from left to right, and orders them by column, then by height. Two machines ordered this way match up so that dots
 * which start out as neighbors also end up as neighbors.
 */
const inColumns = (dots: Dot[]) => {
  const height = Math.ceil(Math.sqrt(dots.length));
  const columns: Dot[] = [];
  for (let i = 0; i < dots.length; i += height) {
    columns.push(...dots.slice(i, i + height).sort((a, b) => a.y - b.y || a.x - b.x));
  }
  return columns;
};

/** Draws machines with WebGL. Returns null where that is missing or known to be slow. */
export function createRenderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
  if (!context) return null;
  const gl = context;
  const compiling = gl.getExtension("KHR_parallel_shader_compile");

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

  const copy = link(MACHINE_VERTEX_SHADER, COPY_FRAGMENT_SHADER);
  const flight = link(FLIGHT_VERTEX_SHADER, FLIGHT_FRAGMENT_SHADER);
  const triangle = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const paths = gl.createBuffer();

  // Machines are drawn here first, one pixel per dot.
  const picture = gl.createTexture();
  const pictureBuffer = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, picture);
  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
    [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ]) {
    gl.texParameteri(gl.TEXTURE_2D, name, value);
  }

  let columns = 0;
  let rows = 0;
  let dotSize = 0;
  let flying = 0;
  let arriving = false;

  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const bind = (program: WebGLProgram, buffer: WebGLBuffer, attributes: [string, number][]) => {
    const stride = attributes.reduce((total, [, size]) => total + size, 0) * 4;
    let offset = 0;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [name, size] of attributes) {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset);
      offset += size * 4;
    }
    gl.uniform2f(gl.getUniformLocation(program, "resolution"), columns, rows);
  };

  const drawPicture = (machine: number, { time, x, y }: Pose) => {
    const program = prepare(machine);
    gl.bindFramebuffer(gl.FRAMEBUFFER, pictureBuffer);
    gl.viewport(0, 0, columns, rows);
    bind(program, triangle, [["corner", 2]]);
    gl.uniform1f(gl.getUniformLocation(program, "time"), time);
    gl.uniform2f(gl.getUniformLocation(program, "pointer"), x, y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const targetScreen = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const showPicture = (opacity: number) => {
    targetScreen();
    bind(copy, triangle, [["corner", 2]]);
    gl.uniform2f(gl.getUniformLocation(copy, "screen"), canvas.width, canvas.height);
    gl.uniform1f(gl.getUniformLocation(copy, "opacity"), opacity);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const dotsOf = (machine: number, pose: Pose) => {
    const pixels = new Uint8Array(columns * rows * 4);
    drawPicture(machine, pose);
    gl.readPixels(0, 0, columns, rows, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    const dots: Dot[] = [];
    for (let x = 0; x < columns; x++) {
      for (let y = 0; y < rows; y++) {
        const i = (y * columns + x) * 4;
        if (!pixels[i + 3]) continue;
        dots.push({ x, y, warm: Math.max(0, Math.min(1, (232 - pixels[i + 2]) / 148)) });
      }
    }
    return dots;
  };

  /** Where dots of the first machine come from: the same shape, slightly spread out. */
  const spreadOut = (dots: Dot[]) =>
    dots.map(({ x, y, warm }) => ({
      x: columns / 2 + (x - columns / 2) * 1.12,
      y: rows / 2 + (y - rows / 2) * 1.12,
      warm,
    }));

  return {
    prepare,

    /** Whether a prepared machine can be used without waiting for it to compile. */
    ready: (machine: number) =>
      !compiling ||
      Boolean(gl.getProgramParameter(prepare(machine), compiling.COMPLETION_STATUS_KHR)),

    works: (machine: number) =>
      Boolean(gl.getProgramParameter(prepare(machine), gl.LINK_STATUS)),

    /** Sets how many dots fit, and the size of one in screen pixels. */
    resize(newColumns: number, newRows: number, newDotSize: number) {
      columns = newColumns;
      rows = newRows;
      dotSize = newDotSize;
      canvas.width = columns * dotSize;
      canvas.height = rows * dotSize;
      gl.bindTexture(gl.TEXTURE_2D, picture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, columns, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, pictureBuffer);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        picture,
        0,
      );
    },

    /** Draws a machine out of sight, for `draw` or `fly` to show. */
    paint: drawPicture,

    draw(machine: number, pose: Pose) {
      drawPicture(machine, pose);
      showPicture(1);
    },

    /** Pairs every dot of one machine with a dot of the next. */
    takeOff(from: number | null, pose: Pose, to: number, landingPose: Pose) {
      const next = dotsOf(to, landingPose);
      const previous = from === null ? spreadOut(next) : dotsOf(from, pose);
      arriving = from === null;
      flying = next.length && previous.length ? Math.max(next.length, previous.length) : 0;
      const starts = inColumns(resample(previous, flying));
      const ends = inColumns(resample(next, flying));
      const turn = turns(starts, ends, columns, rows);
      const values = new Float32Array(flying * FLIGHT_VALUES);
      starts.forEach((start, i) => {
        const end = ends[i];
        values.set(
          [start.x, start.y, end.x, end.y, start.warm, end.warm, Math.random(), turn[i]],
          i * FLIGHT_VALUES,
        );
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, paths);
      gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
    },

    /** Draws the dots partway between the two machines, with the painted machine over them. */
    fly(progress: number, dotOpacity: number, pictureOpacity: number) {
      targetScreen();
      bind(flight, paths, [
        ["path", 4],
        ["traits", 4],
      ]);
      const uniform = (name: string) => gl.getUniformLocation(flight, name);
      gl.uniform1f(uniform("dotSize"), dotSize);
      gl.uniform1f(uniform("arriving"), arriving ? 1 : 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      for (let i = TRAIL; i >= 0; i--) {
        gl.uniform1f(uniform("progress"), Math.max(0, progress - i * TRAIL_GAP));
        gl.uniform1f(uniform("opacity"), dotOpacity * (i === 0 ? 1 : 0.3 * (1 - i / (TRAIL + 1))));
        gl.drawArrays(gl.POINTS, 0, flying);
      }
      if (pictureOpacity > 0) showPicture(pictureOpacity);
      gl.disable(gl.BLEND);
    },
  };
}
