// Things that Bo'ta holds and wears, and small signs that fly around it
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { paint } from "./studio.js";
import { ball, balloon, curve, drawn, heartOutline, rounded, starOutline, through, Tube, turned } from "./shapes.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rad = (degrees) => (degrees * Math.PI) / 180;
const TAU = Math.PI * 2;

function mesh(geometry, material, x = 0, y = 0, z = 0) {
  const it = new THREE.Mesh(geometry, material);
  it.position.set(x, y, z);
  it.layers.enable(1);
  return it;
}
const group = (...children) => new THREE.Group().add(...children);
function tube(material, at, radius, sizes = {}) {
  const it = new Tube(material, sizes).form(at, typeof radius === "number" ? () => radius : radius);
  it.layers.enable(1);
  return it;
}
const line = (a, b) => (t) => V(...a).lerp(V(...b), t);
const box = (x, y, z, r = 0.04) => new RoundedBoxGeometry(x, y, z, 5, r);

/** A picture that is drawn on something. The pen's units are parts of the width, and y goes down */
function picture(width, height, draw) {
  const canvas = new OffscreenCanvas(width, height);
  const pen = canvas.getContext("2d");
  pen.scale(width, width);
  draw(pen, height / width);
  const map = new THREE.CanvasTexture(canvas);
  map.anisotropy = 8;
  return map;
}
const printed = (map, options = {}) => paint("#ffffff", options.dark ?? "#a9a3b8", { map, ...options });

const GOLD = ["#ffd52e", "#e88700"];
const CORAL = ["#ff7da0", "#cf2f69"];
const BLUE = ["#4cc9ff", "#0a79cf"];
const GREEN = ["#74dd22", "#2f8f05"];
const CREAM = ["#fffaf0", "#e2b48c"];
const DARK = ["#4a5d68", "#1b272f"];
const WHITE = ["#ffffff", "#c3cfdb"];
const SHINE = { color: "#fff6c2", amount: 1, from: 0.955, soft: 0.004 };
const CONFETTI = [GOLD, CORAL, BLUE, GREEN];

const flat = (outline, front, colors, options = {}, shape = {}) => mesh(balloon(outline, { front, boxy: 0.8, ...shape }), paint(...colors, options));

/** Four soft points, like a glint of light */
const glint = (size) =>
  Array.from({ length: 64 }, (_, i) => {
    const angle = (i / 64) * TAU;
    const r = size * (0.2 + 0.8 * Math.abs(Math.cos(angle * 2)) ** 5);
    return [Math.cos(angle) * r, Math.sin(angle) * r];
  });

/** A flame that never stands still. `t` goes from 0 to 1 and round again */
function flameOutline(t, size, wild = 1) {
  const w = (n, phase) => Math.sin(TAU * (t * n + phase)) * 0.05 * wild;
  const points = [
    [0, -0.5], [0.3, -0.42], [0.45, -0.16 + w(1, 0.1)], [0.43 + w(1, 0.3), 0.12], [0.3 + w(2, 0), 0.34 + w(1, 0.5)],
    [0.27 + w(1, 0.2) * 1.6, 0.62 + w(2, 0.3) * 1.4], [0.12 + w(1, 0.6), 0.52], [0.02 + w(2, 0.1) * 1.8, 0.95 + w(1, 0.4) * 2.4],
    [-0.15 + w(1, 0.9), 0.55], [-0.27 + w(1, 0.7), 0.34], [-0.36 + w(2, 0.6) * 1.4, 0.44 + w(1, 0.8)], [-0.43, 0.08], [-0.44, -0.18 + w(1, 0.5)], [-0.29, -0.42],
  ];
  const at = through(points.map(([x, y]) => V(x * size, y * size)), true);
  return Array.from({ length: 80 }, (_, i) => at(i / 80)).map((p) => [p.x, p.y]);
}

const UZ = (pen, h) => {
  const band = (y, height, color) => ((pen.fillStyle = color), pen.fillRect(0, y * h, 1, height * h + 0.002));
  band(0, 0.32, "#1fa7d8");
  band(0.32, 0.02, "#d93a47");
  band(0.34, 0.32, "#ffffff");
  band(0.66, 0.02, "#d93a47");
  band(0.68, 0.32, "#1ea94c");
  pen.fillStyle = "#ffffff";
  pen.beginPath();
  pen.arc(0.13, 0.16 * h, 0.12 * h, 0, 7);
  pen.fill();
  pen.fillStyle = "#1fa7d8";
  pen.beginPath();
  pen.arc(0.13 + 0.045 * h, 0.16 * h, 0.12 * h, 0, 7);
  pen.fill();
  pen.fillStyle = "#ffffff";
  for (const [row, count] of [[0, 3], [1, 4], [2, 5]])
    for (let i = 0; i < count; i++) {
      const [x, y] = [0.21 + (5 - count + i) * 0.052, (0.07 + row * 0.09) * h];
      pen.beginPath();
      for (let k = 0; k < 10; k++) {
        const r = (k % 2 ? 0.4 : 1) * 0.034 * h;
        pen.lineTo(x + Math.sin((k * Math.PI) / 5) * r, y - Math.cos((k * Math.PI) / 5) * r);
      }
      pen.fill();
    }
};
const UK = (pen, h) => {
  const slash = (x1, y1, x2, y2, width, color) => {
    pen.strokeStyle = color;
    pen.lineWidth = width * h;
    pen.beginPath();
    pen.moveTo(x1, y1);
    pen.lineTo(x2, y2);
    pen.stroke();
  };
  pen.fillStyle = "#1b3a8f";
  pen.fillRect(0, 0, 1, h);
  slash(0, 0, 1, h, 0.2, "#ffffff");
  slash(0, h, 1, 0, 0.2, "#ffffff");
  // The red of the slanting cross is not in the middle of the white
  const quarter = (x, y, points) => {
    pen.save();
    pen.beginPath();
    pen.rect(x, y, 0.5, h / 2);
    pen.clip();
    slash(...points, 0.068, "#d8213b");
    pen.restore();
  };
  const [dx, dy] = [0.034 * h * 0.447, 0.034 * h * 0.894];
  quarter(0, 0, [-dx, dy, 1 - dx, h + dy]);
  quarter(0.5, h / 2, [dx, -dy, 1 + dx, h - dy]);
  quarter(0.5, 0, [-dx, h - dy, 1 - dx, -dy]);
  quarter(0, h / 2, [dx, h + dy, 1 + dx, dy]);
  slash(0.5, 0, 0.5, h, 0.33, "#ffffff");
  slash(0, h / 2, 1, h / 2, 0.33, "#ffffff");
  slash(0.5, 0, 0.5, h, 0.2, "#d8213b");
  slash(0, h / 2, 1, h / 2, 0.2, "#d8213b");
};

/** The cotton flower of Uzbek tea sets, white on blue, as a band around the pot */
const cotton = (repeat) => (pen, h) => {
  pen.fillStyle = "#1a4fa8";
  pen.fillRect(0, 0, 1, h);
  pen.fillStyle = "#ffffff";
  pen.fillRect(0, 0, 1, h * 0.16);
  pen.fillRect(0, h * 0.86, 1, h * 0.2);
  pen.fillStyle = "#ffd35a";
  pen.fillRect(0, h * 0.18, 1, h * 0.03);
  pen.fillRect(0, h * 0.81, 1, h * 0.03);
  for (let i = 0; i < repeat; i++) {
    const [x, y, s] = [(i + 0.5) / repeat, h * 0.52, h * 0.27];
    for (const [dx, dy, r] of [[0, -0.42, 0.5], [-0.5, 0.05, 0.48], [0.5, 0.05, 0.48], [0, 0.3, 0.46]]) {
      pen.fillStyle = "#ffffff";
      pen.beginPath();
      pen.arc(x + dx * s, y + dy * s, r * s, 0, 7);
      pen.fill();
    }
    pen.strokeStyle = "#1a4fa8";
    pen.lineWidth = 0.09 * s;
    pen.lineCap = "round";
    pen.beginPath();
    for (const angle of [-0.9, -0.3, 0.3, 0.9]) {
      pen.moveTo(x, y + 0.35 * s);
      pen.lineTo(x + Math.sin(angle) * 0.55 * s, y + 0.35 * s - Math.cos(angle) * 0.6 * s);
    }
    pen.stroke();
  }
};

/** The white peppers of an Uzbek skullcap, on black */
const peppers = (pen, h) => {
  pen.fillStyle = "#22303a";
  pen.fillRect(0, 0, 1, h);
  pen.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    pen.save();
    pen.translate((i + 0.5) / 4, h * 0.42);
    pen.scale(0.4 * h, 0.33 * h);
    // A fat drop whose tip bends over
    pen.fillStyle = "#ffffff";
    pen.beginPath();
    pen.moveTo(1.15, -0.62);
    pen.bezierCurveTo(0.7, -1.25, -0.5, -1.2, -0.95, -0.35);
    pen.bezierCurveTo(-1.35, 0.5, -0.6, 1.15, 0.05, 1.0);
    pen.bezierCurveTo(0.8, 0.82, 0.85, 0.05, 0.4, -0.2);
    pen.bezierCurveTo(0.35, -0.6, 0.75, -0.75, 1.15, -0.62);
    pen.fill();
    pen.strokeStyle = "#22303a";
    pen.lineWidth = 0.15;
    pen.beginPath();
    pen.moveTo(-0.32, 0.55);
    pen.bezierCurveTo(-0.72, 0.2, -0.5, -0.55, 0.1, -0.72);
    pen.stroke();
    pen.restore();
  }
  pen.fillStyle = "#ffffff";
  // Stitches along both edges, so that the cap can also be seen on a dark page
  for (let i = 0; i < 28; i++) {
    pen.beginPath();
    pen.ellipse((i + 0.5) / 28, h * 0.885, 0.009, 0.0065, 0, 0, 7);
    pen.fill();
    pen.beginPath();
    pen.ellipse((i + 0.5) / 28, h * 0.035, 0.0075, 0.0035, 0, 0, 7);
    pen.fill();
  }
};

const MAKERS = {
  // ─── Signs ───
  star: () => flat(starOutline(0.2), 0.075, ["#ffdc3a", "#f09a00"]),
  heart: () => flat(heartOutline(0.2), 0.1, ["#ff6d86", "#d81f4f"]),
  glint: () => flat(glint(0.22), 0.05, ["#ffe45c", "#f5a900"], { flat: 0.6 }),
  confetti: (i) => mesh(box(0.13, 0.2, 0.03, 0.014), paint(...CONFETTI[i % 4], { flat: 0.4 })),
  tear: () => mesh(turned([[0, 0.2], [0.02, 0.15], [0.055, 0.06], [0.075, -0.02], [0.055, -0.08], [0, -0.1]], 24), paint("#9ce6ff", "#2b9fe6", { flat: 0.3 })),
  puddle: () => mesh(ball(1, 0.02, 0.42), paint("#a5e6ff", "#5cbcf0", { flat: 0.7 })),
  puff: () => mesh(ball(0.2, 0.2, 0.2, 24), paint("#f4f8fb", "#b4c6d6", { flat: 0.25 })),
  steam: () => mesh(ball(0.12, 0.13, 0.12, 20), paint("#eef4f8", "#c4d2de", { flat: 0.5, alpha: 0.72 })),
  pebble: () => mesh(ball(0.1, 0.075, 0.085, 20), paint("#c3ced6", "#7d8d99")),
  dust: () => mesh(ball(0.12, 0.12, 0.12, 20), paint("#e9f0f5", "#b9c9d6", { flat: 0.4 })),
  zed: () => {
    const blue = paint(...BLUE);
    const [a, b, c, d] = [[-0.12, 0.13, 0], [0.12, 0.13, 0], [-0.12, -0.13, 0], [0.12, -0.13, 0]];
    return group(...[[a, b], [b, c], [c, d]].map((ends) => tube(blue, line(...ends), 0.038, { along: 4, around: 14 })));
  },
  note: (i) => {
    const color = paint(...[CORAL, GREEN, GOLD, BLUE][i % 4]);
    const head = mesh(ball(0.1, 0.075, 0.06, 24), color, -0.05, -0.13, 0);
    head.rotation.z = 0.35;
    return group(head, tube(color, line([0.035, -0.11, 0], [0.035, 0.2, 0]), 0.024), tube(color, curve(V(0.035, 0.2), V(0.09, 0.12), V(0.17, 0.12), V(0.15, 0)), (t) => 0.034 * (1 - t * 0.6)));
  },
  question: (i) => {
    const color = paint(...[CORAL, GOLD, BLUE][i % 3]);
    return group(
      tube(color, through([[-0.12, 0.13, 0], [-0.08, 0.23, 0], [0.03, 0.26, 0], [0.12, 0.18, 0], [0.09, 0.07, 0], [0.01, 0, 0], [0, -0.08, 0]]), 0.042, { along: 30 }),
      mesh(ball(0.052), color, 0, -0.21, 0)
    );
  },
  bang: () => {
    const color = paint("#ff6a5e", "#c2222f");
    return group(tube(color, line([0, 0.24, 0], [0, -0.06, 0]), (t) => 0.06 - t * 0.022), mesh(ball(0.055), color, 0, -0.21, 0));
  },
  /** A line beside a bell that rings */
  ringing: () => tube(paint(...GOLD, { flat: 0.4 }), (t) => V(Math.cos(rad(-32 + t * 64)) * 0.5, Math.sin(rad(-32 + t * 64)) * 0.5, 0), (t) => 0.032 * (0.45 + 0.55 * Math.sin(Math.PI * t)), { along: 18, around: 12 }),
  /** Light around a lamp */
  ray: () => tube(paint(...GOLD, { flat: 0.5 }), line([-0.08, 0, 0], [0.08, 0, 0]), 0.032, { along: 4, around: 12 }),
  /** Changes in every picture: `form(t, size)` */
  flame: () => {
    const outer = flat(flameOutline(0, 1), 0.3, ["#ff9a2e", "#f0502a"], { flat: 0.35 });
    const inner = flat(flameOutline(0, 1), 0.2, ["#ffe25a", "#ffb01f"], { flat: 0.55 });
    const core = flat(flameOutline(0, 1), 0.1, ["#fffbe0", "#ffe793"], { flat: 0.7 });
    const it = group(outer, inner, core);
    it.userData.form = (t, wild = 1) => {
      [[outer, 1, 0, 0.26, 0], [inner, 0.66, 0.3, 0.2, -0.13], [core, 0.36, 0.55, 0.12, -0.27]].forEach(([part, size, shift, front, y], i) => {
        part.geometry.dispose();
        part.geometry = balloon(flameOutline(t + shift, size, wild), { front, boxy: 0.8 });
        part.position.set(0, y, i * 0.13);
      });
    };
    return it;
  },

  // ─── Worn ───
  /** On the nose, in the measure of the head */
  glasses: () => {
    const frame = paint("#ff5f8a", "#b3245a");
    const ring = (side) => {
      const it = mesh(new THREE.TorusGeometry(0.262, 0.026, 14, 56), frame, side * 0.29, 0.075, 0.625);
      it.rotation.set(-0.12, side * 0.2, 0, "YXZ");
      return it;
    };
    const arm = (side) => tube(frame, curve(V(side * 0.54, 0.13, 0.58), V(side * 0.6, 0.15, 0.4), V(side * 0.62, 0.15, 0.2), V(side * 0.6, 0.14, 0.0)), 0.02);
    return group(ring(-1), ring(1), arm(-1), arm(1), tube(frame, curve(V(-0.045, 0.1, 0.68), V(-0.02, 0.135, 0.7), V(0.02, 0.135, 0.7), V(0.045, 0.1, 0.68)), 0.024));
  },
  sunglasses: () => {
    const lens = drawn([-0.3, 0.2], [-0.1, 0.24, 0.12, 0.23, 0.28, 0.18], [0.3, -0.05, 0.2, -0.24, 0, -0.25], [-0.2, -0.26, -0.33, -0.08, -0.3, 0.2]);
    const dark = paint("#33424b", "#0f171c", { shine: { color: "#8fa6b5", amount: 0.9, from: 0.97, soft: 0.004 } });
    const frame = paint("#1f2b33", "#0b1115");
    const one = (side) => {
      const it = group(mesh(balloon(lens, { front: 0.07, back: 0.03, boxy: 0.35 }), dark));
      // The gleam is a part of its own, so that it can run over the glasses
      const gleam = mesh(balloon(rounded([[-0.17, 0.13], [-0.09, 0.14], [-0.15, -0.09], [-0.22, -0.05]], 0.02), { front: 0.012, middle: [-0.155, 0.03] }), paint("#ffffff", "#dfe9ef", { flat: 0.9 }), 0, 0, 0.066);
      it.add(gleam);
      it.position.set(side * 0.33, 0.08, 0.35);
      it.scale.x = side < 0 ? -1 : 1;
      if (side < 0) gleam.scale.x = -1;
      return it;
    };
    return group(one(-1), one(1), tube(frame, curve(V(-0.1, 0.22, 0.36), V(-0.04, 0.27, 0.38), V(0.04, 0.27, 0.38), V(0.1, 0.22, 0.36)), 0.036), ...[-1, 1].map((s) => tube(frame, line([s * 0.6, 0.22, 0.34], [s * 0.86, 0.2, 0.22]), 0.034)));
  },
  /** In the measure of the head, over the curls */
  headset: () => {
    const shell = paint(...CORAL, { shine: { color: "#ffd9e4", amount: 0.7, from: 0.975, soft: 0.004 } });
    const cushion = paint(...DARK);
    const band = tube(cushion, (t) => V(Math.cos(Math.PI * (1 - t)) * 0.66, 0.08 + Math.sin(Math.PI * t) * 0.62, -0.05), 0.042, { along: 60 });
    const cup = (side) => {
      const it = group(
        mesh(turned([[0, 0.15], [0.12, 0.145], [0.19, 0.11], [0.215, 0.04], [0.215, 0], [0, 0]], 48), shell),
        mesh(new THREE.TorusGeometry(0.165, 0.06, 16, 40).rotateX(Math.PI / 2), cushion, 0, -0.02, 0)
      );
      it.position.set(side * 0.62, 0.02, -0.02);
      it.rotation.z = (-side * Math.PI) / 2;
      return it;
    };
    return group(band, cup(-1), cup(1));
  },
  nightcap: () => {
    const stripes = picture(64, 512, (pen, h) => {
      for (let i = 0; i < 12; i++) ((pen.fillStyle = i % 2 ? "#ffffff" : "#3cb6f2"), pen.fillRect(0, (i * h) / 12, 1, h / 12 + 0.05));
    });
    const at = through([[0, 0, 0], [-0.02, 0.3, 0], [0.1, 0.62, 0.02], [0.42, 0.78, 0.06], [0.74, 0.62, 0.1], [0.84, 0.36, 0.12]]);
    const cap = new Tube(printed(stripes, { dark: "#8d9fc4" }), { along: 44, around: 40 }).form(at, (t) => (0.47 * (1 - t) ** 0.85 + 0.03) * Math.min(1, t * 60 + 0.02));
    cap.layers.enable(1);
    const { uv } = cap.geometry.attributes;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5, Math.floor(i / 41) / 56);
    const wool = paint(...CREAM);
    return group(cap, mesh(new THREE.TorusGeometry(0.44, 0.095, 18, 56).rotateX(Math.PI / 2), wool, 0, 0.0, 0), mesh(ball(0.13), wool, 0.85, 0.26, 0.12));
  },
  skullcap: () => {
    const map = picture(2048, 230, peppers);
    // Round where it sits on the head, with four soft corners above
    const cornered = (geometry, isRoof) => {
      const { position } = geometry.attributes;
      for (let i = 0; i < position.count; i++) {
        const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
        const k = 1 + 0.085 * (isRoof ? 1 : y / 0.3 + 0.5) * Math.cos(Math.atan2(z, x) * 4);
        position.setXYZ(i, x * k, y, z * k);
      }
      geometry.computeVertexNormals();
      return geometry;
    };
    const wall = cornered(new THREE.CylinderGeometry(0.4, 0.5, 0.3, 96, 8, true));
    const roof = cornered(turned([[0.4, 0], [0.375, 0.045], [0.2, 0.105], [0, 0.125]], 96), true);
    const rim = { color: "#8fb0c4", amount: 1.1 };
    const dark = paint("#3a4b56", "#18232a", { rim });
    const cap = group(
      mesh(wall, printed(map, { dark: "#8b93a8", rim })),
      mesh(roof, dark, 0, 0.15, 0),
      mesh(new THREE.TorusGeometry(0.497, 0.013, 10, 80).rotateX(Math.PI / 2), dark, 0, -0.15, 0)
    );
    for (const s of [0, 1]) {
      const seam = tube(paint("#ffffff", "#b9c4d0"), (t) => V((t - 0.5) * 0.74, 0.16 + 0.112 * (1 - Math.abs(2 * t - 1) ** 2.2), 0), 0.011, { along: 24, around: 8 });
      seam.rotation.y = (s * Math.PI) / 2;
      cap.add(seam);
    }
    return cap;
  },
  gradcap: () => {
    const dark = paint("#2f4a66", "#12202f");
    const gold = paint(...GOLD);
    const board = mesh(box(0.92, 0.05, 0.92, 0.02), dark, 0, 0.27, 0);
    board.rotation.y = Math.PI / 4;
    return group(
      mesh(turned([[0.4, 0.24], [0.44, 0], [0.42, -0.02]], 48, false), dark),
      board,
      mesh(ball(0.05, 0.03, 0.05), gold, 0, 0.31, 0),
      tube(gold, through([[0, 0.31, 0], [0.3, 0.32, 0.18], [0.46, 0.27, 0.3], [0.48, 0.05, 0.32]]), 0.016),
      mesh(turned([[0, 0.14], [0.03, 0.12], [0.045, 0], [0.055, -0.1], [0, -0.1]], 20), gold, 0.48, -0.03, 0.32)
    );
  },

  // ─── Held ───
  book: () => {
    const cover = paint(...GREEN);
    const star = flat(starOutline(0.15), 0.03, WHITE);
    star.position.set(0.03, 0, 0.085);
    return group(
      mesh(box(0.52, 0.7, 0.035, 0.016), cover, 0, 0, 0.068),
      mesh(box(0.52, 0.7, 0.035, 0.016), cover, 0, 0, -0.068),
      mesh(box(0.05, 0.7, 0.17, 0.024), paint("#58cc02", "#2a7d05"), -0.245, 0, 0),
      mesh(box(0.47, 0.63, 0.11, 0.01), paint(...CREAM), 0.0, 0, 0),
      star
    );
  },
  /** Seen from outside, with the pages towards her. `turn(k)` lets a page go over from one side to the other */
  openBook: () => {
    const cover = paint(...GREEN);
    const paper = paint(...CREAM);
    const half = (side) => {
      const star = flat(starOutline(0.15), 0.03, WHITE);
      star.position.set(side * 0.29, 0, 0.03);
      const it = group(mesh(box(0.58, 0.74, 0.045, 0.02), cover, side * 0.29, 0, 0), mesh(box(0.54, 0.68, 0.08, 0.02), paper, side * 0.275, 0.012, -0.06), ...(side > 0 ? [star] : []));
      it.rotation.y = side * rad(24);
      return it;
    };
    const page = mesh(new THREE.PlaneGeometry(0.52, 0.68, 10, 1).translate(0.26, 0.03, 0), paint("#fffdf6", "#e9cda9"));
    const it = group(half(-1), half(1), mesh(box(0.07, 0.74, 0.06, 0.024), paint("#58cc02", "#2a7d05"), 0, 0, 0.0), page);
    it.userData.turn = (k) => {
      page.visible = k > 0 && k < 1;
      page.position.z = -0.1;
      page.rotation.y = rad(24 + k * 132);
      const { position } = page.geometry.attributes;
      for (let i = 0; i < position.count; i++) position.setZ(i, -Math.sin(k * Math.PI) * 0.12 * Math.sin((position.getX(i) / 0.52) * Math.PI));
      position.needsUpdate = true;
      page.geometry.computeVertexNormals();
    };
    return it;
  },
  pencil: () => {
    const it = group(
      mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.62, 6), paint(...GOLD), 0, 0.1, 0),
      mesh(new THREE.CylinderGeometry(0.067, 0.067, 0.07, 20), paint("#dfe7ee", "#8c9cab"), 0, 0.44, 0),
      mesh(turned([[0.063, 0], [0.066, 0.07], [0.045, 0.115], [0, 0.125]], 24), paint(...CORAL), 0, 0.47, 0),
      mesh(new THREE.CylinderGeometry(0.063, 0.02, 0.16, 6), paint("#ffe6c4", "#d9a877"), 0, -0.285, 0),
      mesh(new THREE.ConeGeometry(0.022, 0.06, 12).rotateX(Math.PI), paint(...DARK), 0, -0.39, 0)
    );
    return it;
  },
  /** `write(k)` fills the lines */
  notepad: () => {
    const canvas = new OffscreenCanvas(384, 480);
    const pen = canvas.getContext("2d");
    const map = new THREE.CanvasTexture(canvas);
    const paper = new THREE.PlaneGeometry(0.62, 0.78);
    const it = group(mesh(box(0.7, 0.88, 0.05, 0.024), paint(...BLUE)), mesh(paper, printed(map, { flat: 0.45, dark: "#c9ab95" }), 0, -0.015, 0.0265), mesh(box(0.3, 0.09, 0.05, 0.02), paint("#dfe7ee", "#8c9cab"), 0, 0.42, 0.03));
    it.userData.write = (k) => {
      pen.fillStyle = "#fffdf5";
      pen.fillRect(0, 0, 384, 480);
      pen.lineCap = "round";
      for (let row = 0; row < 5; row++) {
        const y = 110 + row * 74;
        pen.strokeStyle = "#d5e6f0";
        pen.lineWidth = 5;
        pen.beginPath();
        pen.moveTo(40, y + 14);
        pen.lineTo(344, y + 14);
        pen.stroke();
        const done = Math.min(1, Math.max(0, k * 5 - row));
        if (!done) continue;
        pen.strokeStyle = "#22669c";
        pen.lineWidth = 11;
        pen.beginPath();
        for (let x = 0; x <= 280 * done; x += 4) pen.lineTo(50 + x, y - 6 - Math.sin(x / 11) * 12 * (0.7 + 0.3 * Math.sin(x / 37)));
        pen.stroke();
      }
      map.needsUpdate = true;
    };
    return it;
  },
  mic: () => {
    const it = group(
      mesh(ball(0.15, 0.16, 0.15, 32), paint("#7d92a1", "#33444f", { shine: { color: "#dce8ef", amount: 0.9, from: 0.955, soft: 0.004 } }), 0, 0.28, 0),
      mesh(new THREE.TorusGeometry(0.13, 0.03, 12, 36).rotateX(Math.PI / 2), paint(...GOLD), 0, 0.2, 0),
      mesh(turned([[0, 0.2], [0.11, 0.19], [0.085, 0], [0.066, -0.34], [0.05, -0.37], [0, -0.38]], 32), paint(...CORAL))
    );
    return it;
  },
  cup: () => {
    const gold = paint(...GOLD, { shine: SHINE });
    const handle = (side) => tube(gold, through([[side * 0.3, 0.42, 0], [side * 0.5, 0.45, 0], [side * 0.52, 0.24, 0], [side * 0.36, 0.08, 0], [side * 0.2, 0.05, 0]]), 0.036, { along: 30 });
    const star = flat(starOutline(0.13), 0.04, ["#fff8d8", "#ffd34a"]);
    star.position.set(0, 0.28, 0.335);
    return group(
      mesh(turned([[0, -0.02], [0.05, -0.02], [0.07, 0.0], [0.22, 0.06], [0.31, 0.2], [0.35, 0.4], [0.365, 0.54], [0.385, 0.56], [0.365, 0.58], [0.33, 0.54], [0.3, 0.3], [0.2, 0.12], [0, 0.08]], 56), gold),
      mesh(turned([[0.05, 0], [0.045, -0.1], [0.07, -0.16], [0.17, -0.2], [0.18, -0.24], [0, -0.24]], 40), gold),
      mesh(turned([[0.0, -0.24], [0.21, -0.24], [0.22, -0.26], [0.22, -0.37], [0.2, -0.39], [0, -0.39]], 40, false), paint(...DARK)),
      handle(-1), handle(1), star
    );
  },
  /** `open(k)`: 0 is closed, and 1 has the lid in the air */
  gift: () => {
    const side = paint(...GREEN);
    const ribbon = paint(...CORAL);
    const lid = group(mesh(box(0.86, 0.2, 0.86, 0.05), paint("#86e93a", "#3a9c0c")), mesh(box(0.17, 0.215, 0.875, 0.03), ribbon), mesh(box(0.875, 0.215, 0.17, 0.03), ribbon));
    const loop = drawn([0, 0], [0.05, 0.2, 0.28, 0.3, 0.32, 0.14], [0.34, 0.02, 0.14, -0.04, 0, 0]);
    for (const s of [1, -1]) {
      const it = mesh(balloon(loop, { front: 0.08, middle: [0.18, 0.1] }), ribbon, 0, 0.1, 0);
      it.scale.x = s;
      lid.add(it);
    }
    lid.add(mesh(ball(0.08), ribbon, 0, 0.13, 0.02));
    lid.position.y = 0.36;
    const it = group(mesh(box(0.78, 0.62, 0.78, 0.05), side), mesh(box(0.17, 0.625, 0.79, 0.02), ribbon), mesh(box(0.79, 0.625, 0.17, 0.02), ribbon), lid);
    it.userData.open = (k) => {
      const far = Math.max(0, k);
      lid.position.set(1.12 * far, 0.36 + 0.5 * k + 0.5 * Math.sin(far * Math.PI * 0.75), 0);
      lid.rotation.z = -0.85 * far;
    };
    return it;
  },
  bowl: () => {
    const map = picture(1024, 180, cotton(7));
    return group(
      mesh(turned([[0.12, -0.13], [0.2, -0.1], [0.28, 0.0], [0.325, 0.14]], 64), printed(map)),
      mesh(turned([[0.325, 0.14], [0.31, 0.145], [0.26, 0.02], [0, -0.06]], 48), paint(...WHITE)),
      mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.05, 40), paint(...WHITE), 0, -0.14, 0),
      mesh(new THREE.CircleGeometry(0.29, 40).rotateX(-Math.PI / 2), paint("#e6b24a", "#a8651a", { flat: 0.4 }), 0, 0.08, 0)
    );
  },
  teapot: () => {
    const map = picture(1024, 260, cotton(6));
    const white = paint(...WHITE);
    const blue = paint("#2a66c4", "#123a80");
    return group(
      mesh(turned([[0.2, -0.33], [0.34, -0.26], [0.42, -0.08], [0.4, 0.1], [0.28, 0.27], [0.2, 0.31]], 64), printed(map)),
      mesh(turned([[0, -0.36], [0.2, -0.36], [0.22, -0.33], [0.2, -0.31]], 40, false), white),
      mesh(turned([[0.21, 0.31], [0.19, 0.36], [0.1, 0.41], [0, 0.43]], 40), blue),
      mesh(ball(0.055), paint(...GOLD), 0, 0.47, 0),
      tube(white, through([[-0.36, -0.1, 0], [-0.55, -0.02, 0], [-0.62, 0.18, 0], [-0.74, 0.3, 0]]), (t) => 0.095 - 0.045 * t, { along: 26 }),
      tube(blue, through([[0.32, 0.2, 0], [0.56, 0.24, 0], [0.62, 0.0, 0], [0.52, -0.16, 0], [0.36, -0.16, 0]]), 0.042, { along: 30 })
    );
  },
  can: () => {
    const body = paint(...CORAL);
    const edge = paint("#ff9db6", "#d8386f");
    return group(
      mesh(turned([[0, -0.3], [0.3, -0.3], [0.32, -0.27], [0.27, 0.22], [0.25, 0.25], [0.21, 0.25], [0.2, 0.2], [0, 0.18]], 48, false), body),
      mesh(new THREE.TorusGeometry(0.262, 0.03, 12, 44).rotateX(Math.PI / 2), edge, 0, 0.24, 0),
      mesh(new THREE.TorusGeometry(0.315, 0.03, 12, 44).rotateX(Math.PI / 2), edge, 0, -0.27, 0),
      tube(body, through([[-0.24, -0.14, 0], [-0.45, -0.04, 0], [-0.62, 0.2, 0], [-0.7, 0.32, 0]]), (t) => 0.075 - 0.03 * t, { along: 26 }),
      (() => {
        const head = mesh(turned([[0, 0.1], [0.13, 0.1], [0.14, 0.07], [0.05, -0.04]], 32, false), edge, -0.71, 0.34, 0);
        head.rotation.z = rad(32);
        return head;
      })(),
      tube(edge, through([[0.05, 0.25, 0], [0.12, 0.5, 0], [0.34, 0.5, 0], [0.48, 0.24, 0], [0.42, -0.04, 0], [0.29, -0.12, 0]]), 0.042, { along: 34 })
    );
  },
  /** `grow(k, sway, hang)`: from a sprout to a small plant. Its leaves hang by so many degrees */
  sapling: () => {
    const leafShape = drawn([0, 0], [0.1, 0.14, 0.32, 0.16, 0.44, 0.02], [0.32, -0.12, 0.1, -0.12, 0, 0]);
    const leaf = () => group(mesh(balloon(leafShape, { front: 0.05, middle: [0.21, 0.01] }), paint("#7fe03a", "#2f9a2a")));
    const pot = group(
      mesh(turned([[0, 0], [0.24, 0], [0.26, 0.02], [0.33, 0.36], [0, 0.36]], 44, false), paint("#e58a5b", "#9c4324")),
      mesh(turned([[0.35, 0.33], [0.385, 0.34], [0.385, 0.45], [0.35, 0.46], [0.31, 0.45], [0.3, 0.4], [0, 0.4]], 44, false), paint("#f0986a", "#a84c2b")),
      mesh(ball(0.3, 0.05, 0.3), paint("#7a4a30", "#3f2114"), 0, 0.4, 0)
    );
    const stem = new Tube(paint("#6cc63a", "#2c7d28"), { along: 24, around: 12 });
    stem.layers.enable(1);
    const leaves = Array.from({ length: 6 }, leaf);
    const it = group(pot, stem, ...leaves);
    it.userData.grow = (k, sway = 0, hang = 0) => {
      const high = 0.2 + 0.75 * k;
      const at = (t) => V(Math.sin(t * 2.4) * 0.06 * (0.4 + k) + sway * t * t, 0.4 + t * high, 0);
      stem.form(at, (t) => 0.036 - 0.014 * t);
      leaves.forEach((one, i) => {
        const place = [1, 0.99, 0.66, 0.6, 0.36, 0.3][i];
        const size = Math.min(1, Math.max(0, i < 2 ? 0.5 + k * 0.6 : (k - 0.12 * (i - 1)) * 2.2)) * (i < 2 ? 0.95 : 0.8);
        one.visible = size > 0.02;
        one.position.copy(at(place));
        one.scale.set(size * (i % 2 ? -1 : 1), size, size);
        one.rotation.set(0, 0, (i % 2 ? -1 : 1) * rad((i < 2 ? 38 : 14) - hang));
      });
    };
    return it;
  },
  barbell: () => {
    const steel = paint("#dfe7ee", "#8494a3");
    const bar = mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.9, 20).rotateZ(Math.PI / 2), steel);
    const plate = (x, r, colors) => mesh(new THREE.CylinderGeometry(r, r, 0.13, 48).rotateZ(Math.PI / 2), paint(...colors), x, 0, 0);
    const edge = (x, r, colors) => mesh(new THREE.TorusGeometry(r - 0.03, 0.065, 14, 48).rotateY(Math.PI / 2), paint(...colors), x, 0, 0);
    return group(bar, ...[-1, 1].flatMap((s) => [plate(s * 1.2, 0.4, CORAL), edge(s * 1.2, 0.4, CORAL), plate(s * 1.36, 0.28, GOLD), edge(s * 1.36, 0.28, GOLD), mesh(ball(0.065), steel, s * 1.46, 0, 0)]));
  },
  diploma: () => {
    const paper = paint(...CREAM);
    const ribbon = paint(...CORAL);
    return group(mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.74, 32), paper), ...[-0.37, 0.37].map((y) => mesh(new THREE.TorusGeometry(0.06, 0.035, 10, 28).rotateX(Math.PI / 2), paper, 0, y, 0)), mesh(new THREE.TorusGeometry(0.1, 0.024, 10, 32).rotateX(Math.PI / 2), ribbon), mesh(ball(0.05, 0.05, 0.04), ribbon, 0, 0, 0.11));
  },
  bulb: () => group(
    mesh(ball(0.24, 0.25, 0.24, 32), paint("#fff27a", "#ffc21a", { flat: 0.45 }), 0, 0.1, 0),
    mesh(turned([[0.13, -0.05], [0.115, -0.16], [0, -0.16]], 32, false), paint("#ffe05a", "#f0a800", { flat: 0.3 })),
    mesh(turned([[0.1, -0.15], [0.12, -0.18], [0.1, -0.21], [0.12, -0.24], [0.1, -0.27], [0.05, -0.31], [0, -0.32]], 28), paint("#c9d5df", "#7a8a98"))
  ),
  flag: (i) => {
    const map = picture(512, 300, i % 2 ? UK : UZ);
    const cloth = new THREE.PlaneGeometry(1.0, 0.6, 24, 4).translate(0.5, 0, 0);
    const it = group(mesh(cloth, printed(map, { flat: 0.3, dark: "#8f98ae" }), 0.03, 0.62, 0), mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.25, 16), paint("#e0b07a", "#8a5a30"), 0, 0.3, 0), mesh(ball(0.055), paint(...GOLD), 0, 0.95, 0));
    it.userData.wave = (t, side = 1) => {
      const { position } = cloth.attributes;
      for (let k = 0; k < position.count; k++) {
        const x = position.getX(k);
        position.setZ(k, Math.sin(TAU * (t - x * 0.85)) * 0.09 * x);
      }
      position.needsUpdate = true;
      cloth.computeVertexNormals();
      it.scale.x = side;
    };
    return it;
  },
  bubble: () => mesh(ball(1, 1, 1, 40), paint("#e6f8ff", "#7cc8f0", { alpha: 0.6, flat: 0.3, shine: { color: "#ffffff", amount: 1, from: 0.95, soft: 0.01 } })),
};

export const makeCap = () => MAKERS.skullcap();

/** Everything is made when it is first needed, and hidden again before the next picture */
export function createProps(scene) {
  const made = new Map();
  let counts = {};
  return {
    clear() {
      counts = {};
      made.forEach((it) => (it.visible = false));
    },
    /** The next free one of a kind. `place` can have x, y, z, turn (in degrees), size and a parent */
    use(name, { parent = scene, x = 0, y = 0, z = 0, turn = 0, yaw = 0, pitch = 0, size = 1, kind } = {}) {
      const number = (counts[name] = (counts[name] ?? 0) + 1);
      const key = `${name} ${kind ?? ""} ${number}`;
      if (!made.has(key)) made.set(key, MAKERS[name](kind ?? number - 1));
      const it = made.get(key);
      if (it.parent !== parent) parent.add(it);
      it.visible = size > 0.001;
      it.position.set(x, y, z);
      it.rotation.set(rad(pitch), rad(yaw), rad(turn), "YXZ");
      it.scale.setScalar(Math.max(0.001, size));
      return it;
    },
  };
}
