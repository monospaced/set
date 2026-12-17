/**
 * Teapot: the Utah teapot, in graphics mode.
 *
 * The standard test object of early computer graphics, as the photographs
 * the brand's treatment was tuned on are of image processing. Martin
 * Newell's teapot of 1975, built from his own Bézier patches, lit by one
 * light from the top left and drawn the way an early screen made tone: on a
 * grid of square pixels big enough to see, each one of two colors, the
 * brand cyan and its support, dealt in an ordered dither. Its shadow on the
 * table is a dither of ink.
 *
 * It turns on the spot in steps, at the slow frame period, a revolution
 * every ninety-six frames. The still is frame 0: the spout to the right and
 * towards the viewer.
 *
 * Drawn twice. First the scene, small, one texel a pixel of the picture:
 * the teapot's light in one channel, where it is in a second, where its
 * shadow falls in a third. Then the picture, each pixel of the grid looked
 * up there and dithered. On Set's subtle background.
 */
import { getSetBayerMatrix, resolveSetTime } from "/assets/set-core.js";

import { FRAME } from "./frame.js";

// The picture's pixel, in CSS pixels at the frame's 1440.
const PIXEL = 5;
// Frames to a revolution, and the still's turn, in radians.
const REVOLUTION = 96;
const STILL = (-28 * Math.PI) / 180;
// The camera: its distance, its height as an angle, its field of view,
// and how far below the teapot's middle it looks.
const CAMERA = { distance: 12, drop: 0.25, field: 28, raise: 20 };
// The light, towards it from the teapot: top left, in front.
const LIGHT = (() => {
  const [x, y, z] = [-0.55, 0.62, 0.56];
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
})();
// The least light a surface gets, and the shadow's tone, as Effect's.
const AMBIENT = 0.12;
const SHADOW = 6 / 16;
// Segments along each side of a patch.
const DETAIL = 10;

// The teapot's height, and so its middle, in Newell's units.
const HEIGHT = 3.15;

// The turned parts, each a profile from the axis out: radius and height.
const PROFILES = [
  // Rim.
  [
    [1.4, 2.4],
    [1.3375, 2.53125],
    [1.4375, 2.53125],
    [1.5, 2.4],
  ],
  // Body, upper then lower.
  [
    [1.5, 2.4],
    [1.75, 1.875],
    [2, 1.35],
    [2, 0.9],
  ],
  [
    [2, 0.9],
    [2, 0.45],
    [1.5, 0.225],
    [1.5, 0.15],
  ],
  // Lid, its knob then its dome.
  [
    [0, 3.15],
    [0.8, 3.15],
    [0, 2.7],
    [0.2, 2.7],
  ],
  [
    [0.2, 2.7],
    [0.4, 2.55],
    [1.3, 2.55],
    [1.3, 2.4],
  ],
  // Bottom.
  [
    [1.5, 0.15],
    [1.5, 0.075],
    [1.425, 0],
    [0, 0],
  ],
];

// The handle and the spout, each two patches of one side, mirrored for the
// other: sixteen points a patch, as x, y and height.
const SIDES = [
  // Handle.
  [
    [-1.6, 0, 2.025],
    [-1.6, -0.3, 2.025],
    [-1.5, -0.3, 2.25],
    [-1.5, 0, 2.25],
    [-2.3, 0, 2.025],
    [-2.3, -0.3, 2.025],
    [-2.5, -0.3, 2.25],
    [-2.5, 0, 2.25],
    [-2.7, 0, 2.025],
    [-2.7, -0.3, 2.025],
    [-3, -0.3, 2.25],
    [-3, 0, 2.25],
    [-2.7, 0, 1.8],
    [-2.7, -0.3, 1.8],
    [-3, -0.3, 1.8],
    [-3, 0, 1.8],
  ],
  [
    [-2.7, 0, 1.8],
    [-2.7, -0.3, 1.8],
    [-3, -0.3, 1.8],
    [-3, 0, 1.8],
    [-2.7, 0, 1.575],
    [-2.7, -0.3, 1.575],
    [-3, -0.3, 1.35],
    [-3, 0, 1.35],
    [-2.5, 0, 1.125],
    [-2.5, -0.3, 1.125],
    [-2.65, -0.3, 0.9375],
    [-2.65, 0, 0.9375],
    [-2, 0, 0.9],
    [-2, -0.3, 0.9],
    [-1.9, -0.3, 0.6],
    [-1.9, 0, 0.6],
  ],
  // Spout.
  [
    [1.7, 0, 1.425],
    [1.7, -0.66, 1.425],
    [1.7, -0.66, 0.6],
    [1.7, 0, 0.6],
    [2.6, 0, 1.425],
    [2.6, -0.66, 1.425],
    [3.1, -0.66, 0.825],
    [3.1, 0, 0.825],
    [2.3, 0, 2.1],
    [2.3, -0.25, 2.1],
    [2.4, -0.25, 2.025],
    [2.4, 0, 2.025],
    [2.7, 0, 2.4],
    [2.7, -0.25, 2.4],
    [3.3, -0.25, 2.4],
    [3.3, 0, 2.4],
  ],
  [
    [2.7, 0, 2.4],
    [2.7, -0.25, 2.4],
    [3.3, -0.25, 2.4],
    [3.3, 0, 2.4],
    [2.8, 0, 2.475],
    [2.8, -0.25, 2.475],
    [3.525, -0.25, 2.49375],
    [3.525, 0, 2.49375],
    [2.9, 0, 2.475],
    [2.9, -0.15, 2.475],
    [3.45, -0.15, 2.5125],
    [3.45, 0, 2.5125],
    [2.8, 0, 2.4],
    [2.8, -0.15, 2.4],
    [3.2, -0.15, 2.4],
    [3.2, 0, 2.4],
  ],
];

// A quarter circle as a cubic: how far its handles reach.
const ARC = 0.5522847;

/** Every patch of the teapot, sixteen points each. */
const patches = () => {
  const all = [];
  // Each profile turned through a quarter, four times round.
  for (const profile of PROFILES) {
    for (let quarter = 0; quarter < 4; quarter += 1) {
      const sine = Math.sin((quarter * Math.PI) / 2);
      const cosine = Math.cos((quarter * Math.PI) / 2);
      all.push(
        profile.flatMap(([radius, up]) =>
          [
            [radius, 0],
            [radius, -ARC * radius],
            [ARC * radius, -radius],
            [0, -radius],
          ].map(([x, y]) => [x * cosine - y * sine, x * sine + y * cosine, up]),
        ),
      );
    }
  }
  for (const side of SIDES) {
    all.push(
      side,
      side.map(([x, y, up]) => [x, -y, up]),
    );
  }
  return all;
};

/** The cubic Bernstein weights at a point along a curve, and their slopes. */
const bernstein = (t) => {
  const s = 1 - t;
  return {
    slope: [
      -3 * s * s,
      3 * s * s - 6 * s * t,
      6 * s * t - 3 * t * t,
      3 * t * t,
    ],
    value: [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t],
  };
};

/** A point on a patch and its normal, unnormalized. */
const surface = (patch, u, v) => {
  const along = bernstein(u);
  const across = bernstein(v);
  const point = [0, 0, 0];
  const du = [0, 0, 0];
  const dv = [0, 0, 0];
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const control = patch[row * 4 + column];
      for (let axis = 0; axis < 3; axis += 1) {
        point[axis] += along.value[row] * across.value[column] * control[axis];
        du[axis] += along.slope[row] * across.value[column] * control[axis];
        dv[axis] += along.value[row] * across.slope[column] * control[axis];
      }
    }
  }
  return {
    normal: [
      du[1] * dv[2] - du[2] * dv[1],
      du[2] * dv[0] - du[0] * dv[2],
      du[0] * dv[1] - du[1] * dv[0],
    ],
    point,
  };
};

/**
 * The teapot as triangles: positions and normals, with height as y and its
 * middle at the origin. Which way a normal faces is left to the shader.
 */
const mesh = () => {
  const vertices = [];
  const indices = [];
  for (const patch of patches()) {
    const first = vertices.length / 6;
    for (let row = 0; row <= DETAIL; row += 1) {
      for (let column = 0; column <= DETAIL; column += 1) {
        const u = row / DETAIL;
        const v = column / DETAIL;
        let { normal, point } = surface(patch, u, v);
        // Where a patch closes to a point its normal vanishes: borrow the
        // one a little way in.
        if (Math.hypot(...normal) < 1e-6) {
          ({ normal } = surface(patch, u < 0.5 ? 0.02 : 0.98, v));
        }
        const length = Math.hypot(...normal) || 1;
        vertices.push(
          point[0],
          point[2] - HEIGHT / 2,
          -point[1],
          normal[0] / length,
          normal[2] / length,
          -normal[1] / length,
        );
      }
    }
    for (let row = 0; row < DETAIL; row += 1) {
      for (let column = 0; column < DETAIL; column += 1) {
        const a = first + row * (DETAIL + 1) + column;
        const b = a + DETAIL + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  return {
    indices: new Uint16Array(indices),
    vertices: new Float32Array(vertices),
  };
};

// Matrices, column by column.
const multiply = (a, b) => {
  const out = new Float32Array(16);
  for (let column = 0; column < 4; column += 1) {
    for (let row = 0; row < 4; row += 1) {
      let sum = 0;
      for (let index = 0; index < 4; index += 1) {
        sum += a[index * 4 + row] * b[column * 4 + index];
      }
      out[column * 4 + row] = sum;
    }
  }
  return out;
};

const perspective = (field, aspect, near, far) => {
  const f = 1 / Math.tan(field / 2);
  return new Float32Array([
    f / aspect,
    0,
    0,
    0,
    0,
    f,
    0,
    0,
    0,
    0,
    (far + near) / (near - far),
    -1,
    0,
    0,
    (2 * far * near) / (near - far),
    0,
  ]);
};

/** The view from a point on the z axis's side, raised, looking at a height. */
const view = (eye, target) => {
  const forward = [eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]];
  const length = Math.hypot(...forward);
  const z = forward.map((value) => value / length);
  // Up is y, so the side is level.
  const side = Math.hypot(z[2], z[0]);
  const x = [z[2] / side, 0, -z[0] / side];
  const y = [
    z[1] * x[2] - z[2] * x[1],
    z[2] * x[0] - z[0] * x[2],
    z[0] * x[1] - z[1] * x[0],
  ];
  const dot = (axis) =>
    -(axis[0] * eye[0] + axis[1] * eye[1] + axis[2] * eye[2]);
  return new Float32Array([
    x[0],
    y[0],
    z[0],
    0,
    x[1],
    y[1],
    z[1],
    0,
    x[2],
    y[2],
    z[2],
    0,
    dot(x),
    dot(y),
    dot(z),
    1,
  ]);
};

const SCENE_VERTEX = `
precision mediump float;
attribute vec3 aPosition;
attribute vec3 aNormal;
uniform mat4 uCamera;
uniform float uTurn;
uniform vec3 uLight;
uniform float uFloor;
uniform float uShadow;
varying vec3 vNormal;
varying vec3 vPlace;

vec3 turned(vec3 p) {
  float s = sin(uTurn);
  float c = cos(uTurn);
  return vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s);
}

void main() {
  vec3 place = turned(aPosition);
  // The shadow: each point carried along the light to the table.
  if (uShadow > 0.5) {
    place -= uLight * ((place.y - uFloor) / uLight.y);
  }
  vNormal = turned(aNormal);
  vPlace = place;
  gl_Position = uCamera * vec4(place, 1.0);
}
`;

const SCENE_FRAGMENT = `
precision mediump float;
uniform vec3 uEye;
uniform vec3 uLight;
uniform float uAmbient;
uniform float uShadow;
varying vec3 vNormal;
varying vec3 vPlace;

void main() {
  if (uShadow > 0.5) {
    gl_FragColor = vec4(0.0, 0.0, 1.0, 1.0);
    return;
  }
  // A normal faces whoever is looking, whichever way its patch was wound.
  vec3 normal = normalize(vNormal);
  if (dot(normal, uEye - vPlace) < 0.0) normal = -normal;
  float light = uAmbient + (1.0 - uAmbient) * max(dot(normal, uLight), 0.0);
  gl_FragColor = vec4(light, 1.0, 0.0, 1.0);
}
`;

const PICTURE_VERTEX = `
attribute vec2 aCorner;

void main() {
  gl_Position = vec4(aCorner, 0.0, 1.0);
}
`;

const PICTURE_FRAGMENT = `
precision mediump float;
uniform sampler2D uScene;
uniform sampler2D uBayer;
uniform vec2 uGrid;
uniform float uPixel;
uniform float uHeight;
uniform float uTone;
uniform vec3 uGround;
uniform vec3 uLit;
uniform vec3 uShade;
uniform vec3 uInk;

void main() {
  // The picture's pixel this fragment is in, counted from the top left.
  vec2 cell = floor(vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y) / uPixel);
  vec4 scene = texture2D(
    uScene,
    vec2(cell.x + 0.5, uGrid.y - cell.y - 0.5) / uGrid
  );
  float threshold = texture2D(uBayer, (mod(cell, 4.0) + 0.5) / 4.0).r;
  vec3 color = uGround;
  if (scene.g > 0.5) {
    color = scene.r > threshold ? uLit : uShade;
  } else if (scene.b > 0.5 && uTone > threshold) {
    color = uInk;
  }
  gl_FragColor = vec4(color, 1.0);
}
`;

const compile = (gl, vertex, fragment) => {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(
      gl.getProgramInfoLog(program) ?? "The program didn't link.",
    );
  }
  return program;
};

const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

export default {
  type: "webgl",

  init({ canvas, context: gl }) {
    const { indices, vertices } = mesh();

    const teapot = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, teapot);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    const triangles = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triangles);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    // One triangle that covers the frame.
    const cover = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, cover);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );

    // The dither's thresholds, a texel each.
    const bayer = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, bayer);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.LUMINANCE,
      4,
      4,
      0,
      gl.LUMINANCE,
      gl.UNSIGNED_BYTE,
      new Uint8Array(getSetBayerMatrix(4).map((value) => value * 255)),
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    return {
      bayer,
      count: indices.length,
      cover,
      // The small scene, made when the frame's size is known.
      grid: undefined,
      period: resolveSetTime(canvas, "--set-motion-frame-slow") || 1000 / 6,
      picture: compile(gl, PICTURE_VERTEX, PICTURE_FRAGMENT),
      scene: compile(gl, SCENE_VERTEX, SCENE_FRAGMENT),
      teapot,
      triangles,
    };
  },

  period: ({ state }) => state.period,

  draw({ colors, context: gl, frame, height, state, width }) {
    // The picture's pixel, a whole number of the canvas's, and the grid of
    // them that covers the frame.
    const pixel = Math.max(1, Math.round((PIXEL * width) / FRAME));
    const columns = Math.ceil(width / pixel);
    const rows = Math.ceil(height / pixel);

    if (state.grid?.columns !== columns || state.grid?.rows !== rows) {
      if (state.grid) {
        gl.deleteTexture(state.grid.texture);
        gl.deleteRenderbuffer(state.grid.depth);
        gl.deleteFramebuffer(state.grid.target);
      }
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        columns,
        rows,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const depth = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
      gl.renderbufferStorage(
        gl.RENDERBUFFER,
        gl.DEPTH_COMPONENT16,
        columns,
        rows,
      );
      const target = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0,
      );
      gl.framebufferRenderbuffer(
        gl.FRAMEBUFFER,
        gl.DEPTH_ATTACHMENT,
        gl.RENDERBUFFER,
        depth,
      );
      state.grid = { columns, depth, rows, target, texture };
    }

    // The camera, in front and raised, looking a little below the middle.
    const raise = (CAMERA.raise * Math.PI) / 180;
    const eye = [
      0,
      CAMERA.distance * Math.sin(raise) - CAMERA.drop,
      CAMERA.distance * Math.cos(raise),
    ];
    const camera = multiply(
      perspective((CAMERA.field * Math.PI) / 180, columns / rows, 1, 40),
      view(eye, [0, -CAMERA.drop, 0]),
    );

    // The scene, small: the shadow, then the teapot over it.
    gl.bindFramebuffer(gl.FRAMEBUFFER, state.grid.target);
    gl.viewport(0, 0, columns, rows);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);

    gl.useProgram(state.scene);
    const at = (name) => gl.getUniformLocation(state.scene, name);
    gl.uniformMatrix4fv(at("uCamera"), false, camera);
    gl.uniform1f(at("uTurn"), STILL + (frame * Math.PI * 2) / REVOLUTION);
    gl.uniform3fv(at("uLight"), LIGHT);
    gl.uniform3fv(at("uEye"), eye);
    gl.uniform1f(at("uAmbient"), AMBIENT);
    gl.uniform1f(at("uFloor"), -HEIGHT / 2);

    gl.bindBuffer(gl.ARRAY_BUFFER, state.teapot);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, state.triangles);
    const position = gl.getAttribLocation(state.scene, "aPosition");
    const normal = gl.getAttribLocation(state.scene, "aNormal");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(normal);
    gl.vertexAttribPointer(normal, 3, gl.FLOAT, false, 24, 12);

    gl.disable(gl.DEPTH_TEST);
    gl.uniform1f(at("uShadow"), 1);
    gl.drawElements(gl.TRIANGLES, state.count, gl.UNSIGNED_SHORT, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.uniform1f(at("uShadow"), 0);
    gl.drawElements(gl.TRIANGLES, state.count, gl.UNSIGNED_SHORT, 0);
    gl.disableVertexAttribArray(normal);

    // The picture: every pixel of the grid, dithered.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(state.picture);
    const to = (name) => gl.getUniformLocation(state.picture, name);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, state.grid.texture);
    gl.uniform1i(to("uScene"), 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, state.bayer);
    gl.uniform1i(to("uBayer"), 1);
    gl.uniform2f(to("uGrid"), columns, rows);
    gl.uniform1f(to("uPixel"), pixel);
    gl.uniform1f(to("uHeight"), height);
    gl.uniform1f(to("uTone"), SHADOW);
    // The pair, lighter first, so the light keeps its side in both themes.
    const [lit, shade] = [colors.rgb.cyanSupport, colors.rgb.cyan].toSorted(
      (a, b) => luminance(b) - luminance(a),
    );
    gl.uniform3fv(to("uGround"), colors.rgb.subtle);
    gl.uniform3fv(to("uLit"), lit);
    gl.uniform3fv(to("uShade"), shade);
    gl.uniform3fv(to("uInk"), colors.rgb.ink);

    gl.bindBuffer(gl.ARRAY_BUFFER, state.cover);
    const corner = gl.getAttribLocation(state.picture, "aCorner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  },
};
