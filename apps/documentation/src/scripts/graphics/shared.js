/** Helpers the foundation drawings share. */

// 4 × 4 ordered-dither matrix: the order in which a tile's cells switch on.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/**
 * A repeating dither tile as a canvas pattern: `level` of its 16 cells
 * filled, each cell `cell` device pixels square. Levels nest, so a denser
 * level drawn over a sparser one adds cells and never moves any.
 */
export const ditherPattern = (context, level, cell, color) => {
  const tile = document.createElement("canvas");
  tile.width = cell * 4;
  tile.height = cell * 4;
  const tileContext = tile.getContext("2d");
  tileContext.fillStyle = color;

  for (let index = 0; index < 16; index += 1) {
    if (BAYER[index] >= level) continue;
    tileContext.fillRect((index % 4) * cell, (index >> 2) * cell, cell, cell);
  }

  return context.createPattern(tile, "repeat");
};

/** The cells of a dither tile that `level` fills, as [column, row] pairs. */
export const ditherCells = (level) =>
  BAYER.flatMap((order, index) =>
    order < level ? [[index % 4, index >> 2]] : [],
  );

/** Repeatable noise in [0, 1) for a pair of whole numbers. */
export const hash = (x, y, seed = 0) => {
  let h =
    Math.imul(x, 374761393) ^
    Math.imul(y, 668265263) ^
    Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** A CSS cubic-bezier timing function: progress for a time in [0, 1]. */
export const cubicBezier = (x1, y1, x2, y2) => {
  const curve = (a, b, t) =>
    3 * a * (1 - t) * (1 - t) * t + 3 * b * (1 - t) * t * t + t * t * t;

  return (time) => {
    let low = 0;
    let high = 1;
    for (let step = 0; step < 24; step += 1) {
      const middle = (low + high) / 2;
      if (curve(x1, x2, middle) < time) low = middle;
      else high = middle;
    }
    return curve(y1, y2, (low + high) / 2);
  };
};

const VERTEX = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const PRECISION = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

/**
 * Compiles a fragment shader over one full-canvas triangle. Returns the
 * uniform lookup and a `paint` that draws it.
 */
export const createShader = (gl, fragment) => {
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? "Shader failed");
    }
    return shader;
  };

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, PRECISION + fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "Program failed");
  }
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const locations = new Map();

  return {
    paint: (width, height) => {
      gl.viewport(0, 0, width, height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    uniform: (name) => {
      if (!locations.has(name)) {
        locations.set(name, gl.getUniformLocation(program, name));
      }
      return locations.get(name);
    },
  };
};
