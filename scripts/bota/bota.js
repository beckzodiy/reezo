// Bo'ta, the baby camel, in 3D. It is about 3 high, and stands on y = 0.
import * as THREE from "three";
import { egg, melt, mould } from "./clay.js";
import { paint } from "./studio.js";
import { ball, balloon, curve, drawn, Tube, turned } from "./shapes.js";

/** The color in the light, and the one in the shade */
export const C = {
  fur: ["#ffce72", "#d98030"],
  cream: ["#fff4e0", "#e9b688"],
  brown: ["#a9663d", "#5c2f1b"],
  collar: ["#1fb0ff", "#0a74c9"],
  gold: ["#ffd52e", "#e88700"],
  ink: ["#3a2a28", "#1c1214"],
};
const LINE = "#6b3322";
const THROAT = "#7d1f3a";

/** It stands still and looks at you. Every movement changes some of this */
export const REST = {
  // All of it: place, turn and size around its feet
  x: 0, y: 0, z: 0, spin: 0, tip: 0, size: 1, squash: 1,
  // The body above its feet, in degrees and in the same measure as its size
  up: 0, side: 0, front: 0, yaw: 38, pitch: 0, roll: 0, tall: 1,
  // The head on its neck. It turns by itself, and does not follow the body
  headX: 0, headY: 0, headZ: 0, headYaw: 16, headPitch: 0, headRoll: 0, headTall: 1,
  // Eyes: 0 is open and 1 closed
  gazeX: 0, gazeY: 0, pupil: 1, gleam: 1, lid: 0, lidR: null, low: 0, lowR: null, slant: 0,
  eyes: "open", eyeR: null, // open, arc, shut, squeeze, star, heart, dizzy
  brow: 0, browTilt: 0, browR: null,
  mouth: "smile", nose: 1, blush: 1, red: 0,
  // Up is more than 0
  earL: 0, earR: 0, tail: 0, tuft: 0, bell: 0, bellFront: 0,
  hasCap: 1, hasCurls: 1, hasCollar: 1,
  // The cap can fly off
  capX: 0, capY: 0, capTurn: 0,
  // Turns the feet around the middle, for walking to a side
  stance: 0,
  armL: "rest", armR: "rest",
  footL: null, footR: null,
  shade: 1,
};

/** Half of the width, height above and below the middle, how far the corners are up, the cleft of the lips, tongue, teeth */
export const MOUTHS = {
  smile: { w: 0.2, up: 0, down: 0, bend: 0.075, cat: 0.05, tongue: 0, teeth: 0 },
  grin: { w: 0.25, up: 0.0, down: 0.2, bend: 0.06, cat: 0.03, tongue: 1, teeth: 1 },
  laugh: { w: 0.28, up: 0.02, down: 0.32, bend: 0.06, cat: 0.03, tongue: 1, teeth: 1 },
  soft: { w: 0.13, up: 0, down: 0.09, bend: 0.03, cat: 0.02, tongue: 0.6, teeth: 0 },
  flat: { w: 0.15, up: 0, down: 0, bend: 0, cat: 0.02, tongue: 0, teeth: 0 },
  smirk: { w: 0.17, up: 0, down: 0, bend: 0.03, cat: 0.03, skew: 0.06, tongue: 0, teeth: 0 },
  sad: { w: 0.16, up: 0, down: 0, bend: -0.075, cat: 0, tongue: 0, teeth: 0 },
  pout: { w: 0.08, up: 0, down: 0, bend: -0.03, cat: 0, tongue: 0, teeth: 0 },
  wail: { w: 0.25, up: 0.13, down: 0.14, bend: -0.07, cat: 0, tongue: 1, teeth: 0 },
  oh: { w: 0.085, up: 0.07, down: 0.12, bend: 0, cat: 0, tongue: 0.5, teeth: 0 },
  scream: { w: 0.18, up: 0.09, down: 0.36, bend: 0, cat: 0, tongue: 1, teeth: 1 },
  grit: { w: 0.21, up: 0.07, down: 0.08, bend: -0.02, cat: 0, tongue: 0, teeth: 2 },
  sing: { w: 0.13, up: 0.05, down: 0.18, bend: 0, cat: 0, tongue: 0.8, teeth: 1 },
};

/** Where a hand is, seen from the hips, on the left side of the picture. `turn`: 0 has the fingers up and 180 down */
export const ARMS = {
  rest: { at: [-0.72, 0.2, 0.2], turn: 168, twist: 60, hand: "relaxed" },
  wave: { at: [-1.32, 0.98, 0.3], turn: 12, hand: "open" },
  up: { at: [-1.3, 1.55, 0.25], turn: 16, hand: "open" },
  hip: { at: [-0.66, 0.24, 0.3], turn: -112, twist: 10, hand: "relaxed", bow: 1.6, out: [0.9, -0.1, 0.1] },
};

export const HANDS = {
  open: { curl: 0.05, spread: 20, thumb: 48 },
  relaxed: { curl: 0.4, spread: 6, thumb: 26 },
  flat: { curl: 0.03, spread: 5, thumb: 20 },
  fist: { curl: 0.95, spread: 0, thumb: 10, thumbCurl: 0.9 },
  grip: { curl: 0.7, spread: 3, thumb: 30, thumbCurl: 0.7 },
  thumb: { curl: 1, spread: 0, thumb: 86, thumbCurl: -0.15 },
  point: { curl: [0.02, 1], spread: 0, thumb: 14, thumbCurl: 0.8 },
};

const rad = (degrees) => (degrees * Math.PI) / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

function mesh(geometry, material, x = 0, y = 0, z = 0) {
  const it = new THREE.Mesh(geometry, material);
  it.position.set(x, y, z);
  it.layers.enable(1);
  return it;
}
const tube = (material, sizes) => {
  const it = new Tube(material, sizes);
  it.layers.enable(1);
  return it;
};
const group = (...children) => new THREE.Group().add(...children);

// ─── The two big forms ───

/** The same egg on both sides */
const pair = (p, [x, y, z], size, soft) => melt(egg(p, [x, y, z], size), egg(p, [-x, y, z], size), soft);

/** Seen from between the hips */
function bodyField(p) {
  let d = egg(p, [0, 0.26, 0.03], [0.5, 0.45, 0.46]);
  d = melt(d, egg(p, [0, 0.6, 0.03], [0.34, 0.34, 0.3]), 0.24);
  d = melt(d, pair(p, [0.24, 0.0, 0.05], [0.24, 0.22, 0.26], 0.1), 0.12);
  return melt(d, egg(p, [0, 0.7, -0.54], [0.37, 0.47, 0.37]), 0.2);
}

/** Seen from the middle of the skull */
function headField(p) {
  let d = egg(p, [0, 0.04, -0.03], [0.59, 0.55, 0.54]);
  d = melt(d, pair(p, [0.27, -0.16, 0.12], [0.28, 0.27, 0.28], 0.2), 0.16);
  d = melt(d, egg(p, [0, -0.21, 0.38], [0.22, 0.19, 0.36]), 0.12); // bridge of the nose
  d = melt(d, egg(p, [0, -0.34, 0.4], [0.37, 0.25, 0.36]), 0.12); // jaw
  return melt(d, pair(p, [0.15, -0.25, 0.62], [0.215, 0.185, 0.2], 0.09), 0.1); // upper lip
}

/** Where something lies on a form, seen from the front */
function onSkin(field, x, y) {
  let z = 1.6;
  for (let i = 0; i < 60; i++) z -= field([x, y, z]) * 0.8;
  return z;
}

// ─── Face ───

const EYE_TOOLS = /* glsl */ `
  uniform vec2 uGaze; uniform float uPupil, uGleam, uLid, uLow, uSlant, uKind, uSide, uRed;
  const vec3 INK = vec3(0.17, 0.12, 0.13);
  float star(vec2 p, float r) {
    const vec2 k1 = vec2(0.809016994375, -0.587785252292), k2 = vec2(-k1.x, k1.y);
    p.x = abs(p.x); p -= 2.0 * max(dot(k1, p), 0.0) * k1; p -= 2.0 * max(dot(k2, p), 0.0) * k2;
    p.x = abs(p.x); p.y -= r;
    vec2 ba = 0.5 * vec2(-k1.y, k1.x) - vec2(0.0, 1.0);
    float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);
    return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
  }
  float heart(vec2 p) {
    p.x = abs(p.x); p.y += 0.52;
    if (p.y + p.x > 1.0) return length(p - vec2(0.25, 0.75)) - 0.3535;
    return sqrt(min(dot(p - vec2(0.0, 1.0), p - vec2(0.0, 1.0)), dot(p - 0.5 * max(p.x + p.y, 0.0), p - 0.5 * max(p.x + p.y, 0.0)))) * sign(p.x - p.y);
  }`;
const EYE_SIZE = [0.185, 0.235, 0.09];
// p goes from -1 to 1 over the eye. The outer corner is where p.x * uSide = 1
const EYE = /* glsl */ `
  vec2 p = vLocal.xy / vec2(${EYE_SIZE[0]}, ${EYE_SIZE[1]});
  vec2 q = p - uGaze * vec2(0.34, 0.32);
  if (uKind < 0.5) {
    if (length(q / vec2(0.74, 0.76) / uPupil) < 1.0) { light = INK * 1.5; dark = INK * 0.8; }
    if (length(q / uPupil - vec2(-0.22, 0.32)) < 0.22 * uGleam || length(q / uPupil - vec2(0.27, -0.3)) < 0.11 * uGleam) { light = vec3(1.0); dark = vec3(0.86); }
  } else if (uKind < 1.5) {
    light = vec3(1.0, 0.97, 0.86); dark = vec3(0.93, 0.72, 0.45);
    float d = star(q / uPupil - vec2(0.0, -0.04), 0.78);
    if (d < 0.1) { light = vec3(0.93, 0.55, 0.0); dark = light; }
    if (d < 0.0) { light = vec3(1.0, 0.84, 0.14); dark = vec3(0.95, 0.6, 0.0); }
  } else {
    if (heart(q / uPupil * 0.78 + vec2(0.0, 0.07)) < 0.0) { light = vec3(1.0, 0.3, 0.42); dark = vec3(0.8, 0.08, 0.25); }
    if (length(q / uPupil - vec2(-0.3, 0.26)) < 0.13) { light = vec3(1.0); dark = vec3(1.0); }
  }
  float slant = uSlant * p.x * uSide;
  float top = mix(1.06, -0.62, uLid) + slant - 0.12 * p.x * p.x * (1.0 - uLid * 1.7);
  float bottom = mix(-1.08, 0.35, uLow) - 0.1 * p.x * p.x;
  if (p.y > top) { light = mix(vec3(1.0, 0.77, 0.4), vec3(1.0, 0.42, 0.32), uRed); dark = mix(vec3(0.8, 0.45, 0.16), vec3(0.75, 0.13, 0.13), uRed); }
  if (p.y < bottom) { light = vec3(1.0, 0.8, 0.47); dark = vec3(0.8, 0.46, 0.18); }
  // The dark line of the lashes: along the lid, or around an open eye
  float line = 0.085 + 0.05 * p.x * uSide;
  if (abs(p.y - top) < line && uLid > 0.03 || (length(p - vec2(-0.03 * uSide, -0.13)) > 0.93 && p.y > 0.05 && p.y < top + line)) { light = INK * 1.3; dark = INK * 0.8; }`;

const EYE_AT = [0.285, 0.09];

class Eye {
  /** `side` is -1 for the one on the left side of the picture */
  constructor(side) {
    this.side = side;
    const uniforms = {
      uGaze: { value: new THREE.Vector2() },
      uPupil: { value: 1 },
      uGleam: { value: 1 },
      uLid: { value: 0 },
      uLow: { value: 0 },
      uSlant: { value: 0 },
      uKind: { value: 0 },
      uSide: { value: side },
      uRed: { value: 0 },
    };
    this.uniforms = uniforms;
    this.ball = mesh(ball(...EYE_SIZE, 48), paint("#ffffff", "#cdb9ac", { flat: 0.35, uniforms, declare: EYE_TOOLS, change: EYE }));
    const ink = paint(...C.ink);
    const [rx, ry] = EYE_SIZE;
    this.lashes = group(
      ...[
        [60, 0.06, 0.02],
        [36, 0.085, 0.024],
        [12, 0.085, 0.024],
      ].map(([angle, length, thick]) => {
        const [c, s] = [Math.cos(rad(angle)), Math.sin(rad(angle))];
        const from = V(side * c * rx * 0.95, s * ry * 0.95, 0.02);
        const to = V(side * (c * rx * 0.95 + c * length + 0.02), s * ry * 0.95 + s * length * 0.9 + 0.035, 0.05);
        const bend = from.clone().lerp(to, 0.6).add(V(side * 0.02, -0.02, 0.01));
        return tube(ink, { along: 8, around: 10 }).form(curve(from, bend, bend, to), (t) => thick * (1 - t * 0.65));
      })
    );
    this.line = tube(ink, { along: 26, around: 12 });
    this.line2 = tube(ink, { along: 12, around: 12 });
    this.brow = tube(paint(...C.brown), { along: 14, around: 12 });
    this.group = group(this.ball, this.lashes, this.line, this.line2, this.brow);
    const [x, y] = EYE_AT;
    this.group.position.set(side * x, y, onSkin(headField, x, y) - 0.02);
    this.group.rotation.set(-0.12, side * 0.2, 0, "YXZ");
  }

  set({ kind, gaze, pupil, gleam, lid, low, slant, brow, browTilt, red }) {
    const { side, uniforms: u } = this;
    const isBall = kind === "open" || kind === "star" || kind === "heart";
    this.ball.visible = isBall;
    this.line.visible = !isBall;
    this.line2.visible = kind === "squeeze";
    this.lashes.visible = kind !== "squeeze" && kind !== "dizzy";
    u.uGaze.value.set(...gaze);
    u.uPupil.value = pupil;
    u.uGleam.value = gleam;
    u.uRed.value = red * 0.75;
    u.uLid.value = lid;
    u.uLow.value = low;
    u.uSlant.value = slant;
    u.uKind.value = kind === "star" ? 1 : kind === "heart" ? 2 : 0;
    // The lashes sit on the lid, or at the outer end of a closed eye
    if (isBall) this.lashes.position.set(0, -0.14 * lid, 0);
    else if (kind === "arc") this.lashes.position.set(0, -0.09, 0);
    else this.lashes.position.set(-side * 0.045, 0.035, 0);
    this.lashes.rotation.z = -side * (isBall ? lid * 0.42 : kind === "arc" ? 0.25 : 1.22);
    const flat = 0.055;
    if (kind === "arc")
      this.line.form((t) => V((t - 0.5) * 0.32, 0.09 - ((t - 0.5) * 2) ** 2 * 0.15, flat), () => 0.034);
    else if (kind === "shut")
      this.line.form((t) => V((t - 0.5) * 0.33, -0.08 + ((t - 0.5) * 2) ** 2 * 0.09, flat), () => 0.032);
    else if (kind === "squeeze") {
      const inner = V(-side * 0.09, 0, flat);
      this.line.form((t) => V(side * 0.13, 0.115, flat).lerp(inner, t), () => 0.034);
      this.line2.form((t) => V(side * 0.13, -0.115, flat).lerp(inner, t), () => 0.034);
    } else if (kind === "dizzy")
      this.line.form((t) => {
        const angle = t * Math.PI * 4.4 * side;
        return V(Math.cos(angle) * 0.17 * t, Math.sin(angle) * 0.17 * t, flat);
      }, () => 0.024);
    const height = 0.3 + brow * 0.09;
    const tilt = rad(browTilt) * -side;
    this.brow.form((t) => {
      const x = (t - 0.5) * 0.19;
      const y = -((t - 0.5) ** 2) * 0.2;
      return V(x * Math.cos(tilt) - y * Math.sin(tilt) + side * 0.02, height + x * Math.sin(tilt) + y * Math.cos(tilt), -0.005 - brow * 0.03);
    }, (t) => 0.02 + 0.012 * Math.sin(Math.PI * t));
  }
}

const FACE = { left: -0.6, bottom: -0.95, size: 1.2 }; // what the drawn part of the face covers
const between = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
/** Below 1 is the light part around the mouth: narrow at the bridge of the nose, and wide at the lips */
function muzzleAt(x, y, z) {
  const wide = 0.29 + 0.135 * between(0.04, -0.16, y);
  return Math.hypot(x / wide, (y + 0.27) / (y < -0.27 ? 0.6 : 0.33), (z - 0.5) / 0.5);
}
/** Below 1 is a red cheek */
const cheekAt = (x, y, z) => Math.hypot(Math.abs(x) - 0.5, y + 0.15, z - 0.2) / 0.112;
const MUZZLE = /* glsl */ `
  float inMuzzle = smoothstep(1.012, 0.992, vPlace.x);
  float blush = smoothstep(1.04, 0.96, vPlace.y) * 0.55 * min(1.0, uBlush) * (1.0 - inMuzzle);
  light = mix(light, vec3(1.0, 0.957, 0.88), inMuzzle);
  dark = mix(dark, vec3(0.91, 0.71, 0.53), inMuzzle);
  light = mix(light, vec3(1.0, 0.47, 0.42), blush);
  dark = mix(dark, vec3(0.88, 0.3, 0.26), blush);
  vec4 drawn = texture2D(uFace, (vLocal.xy - vec2(${FACE.left}, ${FACE.bottom})) / ${FACE.size});
  float isFront = step(0.1, vLocal.z) * step(vLocal.y, 0.2);
  light = mix(light, drawn.rgb, drawn.a * isFront);
  dark = mix(dark, drawn.rgb * vec3(0.72, 0.6, 0.58), drawn.a * isFront);
  flatness = mix(flatness, 0.6, drawn.a * isFront);
  light = mix(light, vec3(1.0, 0.42, 0.32), uRed * smoothstep(-0.5, 0.5, vLocal.y));
  dark = mix(dark, vec3(0.75, 0.13, 0.13), uRed * smoothstep(-0.5, 0.5, vLocal.y));`;

/** The skull and the muzzle, with the mouth drawn on them */
class Head {
  constructor() {
    const pixels = 1024;
    this.canvas = new OffscreenCanvas(pixels, pixels);
    this.pen = this.canvas.getContext("2d");
    this.map = new THREE.CanvasTexture(this.canvas);
    this.map.premultiplyAlpha = false;
    this.map.minFilter = THREE.LinearMipmapLinearFilter;
    this.map.anisotropy = 8;
    this.red = { value: 0 };
    this.blush = { value: 1 };
    const geometry = mould(headField, [-0.75, -0.75, -0.75], [0.75, 0.75, 1.0], 0.026);
    this.mesh = mesh(geometry, paint(...C.fur, { uniforms: { uFace: { value: this.map }, uRed: this.red, uBlush: this.blush }, declare: "uniform sampler2D uFace; uniform float uRed, uBlush;", change: MUZZLE }));
    this.still = geometry.attributes.position.array.slice();
    const { uv } = geometry.attributes;
    for (let i = 0; i < uv.count; i++) {
      const at = this.still.subarray(i * 3, i * 3 + 3);
      uv.setXY(i, muzzleAt(...at), cheekAt(...at));
    }
  }

  /** The chin goes down as far as the mouth opens, and to the side when it chews */
  open(down, aside) {
    const { position } = this.mesh.geometry.attributes;
    const { still } = this;
    for (let i = 0; i < position.count; i++) {
      const y = still[i * 3 + 1];
      const z = still[i * 3 + 2];
      const part = between(0.02, 0.4, z);
      position.setX(i, still[i * 3] + aside * between(-0.12, -0.4, y) * part);
      position.setY(i, y > -0.2 ? y : y - down * between(-0.2, -0.52, y) * part);
    }
    position.needsUpdate = true;
  }

  draw({ mouth, blush, red }) {
    const { pen, canvas } = this;
    const scale = canvas.width / FACE.size;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.setTransform(scale, 0, 0, -scale, -FACE.left * scale, canvas.height + FACE.bottom * scale);
    this.red.value = red;
    this.open(Math.max(0, mouth.down - 0.08) * 0.95, mouth.x);
    this.blush.value = blush;
    this.drawMouth(mouth);
    this.map.needsUpdate = true;
  }

  drawMouth({ w, up, down, bend, cat = 0, tongue, teeth, skew = 0, x: dx = 0, y: dy = 0 }) {
    const { pen } = this;
    pen.save();
    pen.lineJoin = pen.lineCap = "round";
    pen.translate(dx, -0.345 + dy);
    const isOpen = up + down > 0.03;
    const steps = 48;
    const lip = (s) => bend * s * s + skew * s - cat * Math.abs(Math.sin(Math.PI * s));
    const upper = (s) => up * Math.sqrt(1 - s * s) + lip(s);
    const lower = (s) => -down * Math.sqrt(1 - s * s) + bend * s * s + skew * s;
    // The line from the nose to the lips
    pen.strokeStyle = LINE;
    pen.lineWidth = 0.026;
    pen.beginPath();
    pen.moveTo(0, upper(0));
    pen.lineTo(-dx * 0.6, Math.max(upper(0) + 0.05, 0.13 - dy));
    pen.stroke();
    pen.beginPath();
    for (let i = 0; i <= steps; i++) pen.lineTo((-1 + (2 * i) / steps) * w, upper(-1 + (2 * i) / steps));
    if (!isOpen) {
      pen.lineWidth = 0.042;
      pen.stroke();
      return pen.restore();
    }
    for (let i = steps; i >= 0; i--) pen.lineTo((-1 + (2 * i) / steps) * w, lower(-1 + (2 * i) / steps));
    pen.closePath();
    pen.lineWidth = 0.036;
    pen.strokeStyle = THROAT;
    pen.stroke();
    pen.fillStyle = teeth > 1.5 ? "#ffffff" : THROAT;
    pen.fill();
    pen.clip();
    if (teeth > 1.5) {
      pen.lineWidth = 0.013;
      pen.strokeStyle = "#c9a79f";
      pen.beginPath();
      pen.moveTo(-1, bend * 0.4);
      pen.lineTo(1, bend * 0.4);
      for (let i = -2; i <= 2; i++) {
        pen.moveTo(i * 0.105, -1);
        pen.lineTo(i * 0.105, 1);
      }
      pen.stroke();
    }
    if (tongue) {
      pen.fillStyle = "#ff7d8a";
      pen.beginPath();
      pen.ellipse(0, -down - 0.02, w * 0.7, (up + down) * 0.5 * tongue, 0, 0, 7);
      pen.fill();
    }
    if (teeth > 0.5 && teeth <= 1.5) {
      // The two big teeth of a camel
      pen.fillStyle = "#ffffff";
      const size = Math.min(0.078, w * 0.36);
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.roundRect(side < 0 ? -size - 0.004 : 0.004, upper(0) - 0.1, size, 0.2, 0.028);
        pen.fill();
      }
    }
    pen.restore();
  }
}

// ─── Parts ───

class Hand {
  /** Two fingers and a thumb. The thumb is on the side of the body */
  constructor(side) {
    const brown = paint(...C.brown);
    this.fingers = [0, 1].map(() => tube(brown, { along: 12, around: 16 }));
    this.thumb = tube(brown, { along: 10, around: 16 });
    this.hand = group(mesh(ball(0.142, 0.15, 0.11, 28), brown, 0, 0.12, 0), this.thumb, ...this.fingers);
    this.hand.scale.set(-side * 1.2, 1.2, 1.2);
    this.group = group(this.hand);
  }

  pose({ curl, spread, thumb, thumbCurl = 0.15 }) {
    // An even arc: the finger turns by `bend` on its way
    const line = (from, angle, length, bend) => (t) => {
      const turn = bend * t;
      const [ahead, inwards] = Math.abs(bend) < 0.01 ? [t, 0] : [Math.sin(turn) / bend, (1 - Math.cos(turn)) / bend];
      return V(from[0] + Math.sin(angle) * length * ahead, from[1] + Math.cos(angle) * length * ahead, from[2] + length * inwards);
    };
    [[0.066, 0.17, 0.17], [-0.066, 0.17, 0.165]].forEach(([x, y, length], i) => {
      const c = Array.isArray(curl) ? curl[i] : curl;
      this.fingers[i].form(line([x, y, 0], rad((0.5 - i) * spread * 1.6), length, c * 3.3), (t) => 0.074 - 0.006 * t);
    });
    this.thumb.form(line([0.08, 0.08, 0.02], rad(thumb), 0.17, thumbCurl * 2.4), (t) => 0.063 - 0.006 * t);
  }
}

function makeEar(side) {
  const shape = drawn([0, 0], [-0.15, 0.04, -0.2, 0.36, 0, 0.36], [0.2, 0.36, 0.15, 0.04, 0, 0]);
  const inner = drawn([0, 0.06], [-0.08, 0.09, -0.12, 0.29, 0, 0.29], [0.12, 0.29, 0.08, 0.09, 0, 0.06]);
  const ear = group(
    mesh(balloon(shape, { front: 0.05, back: 0.09, middle: [0, 0.19], boxy: 0.8 }), paint(...C.fur)),
    mesh(balloon(inner, { front: 0.03, middle: [0, 0.18], boxy: 0.6 }), paint("#ffb39b", "#cf6d57"), 0, 0, 0.034)
  );
  const holder = group(ear);
  holder.position.set(side * 0.47, 0.32, -0.12);
  holder.userData.ear = ear;
  return holder;
}

/** Curls between the ears, under the cap */
function makeTuft() {
  const brown = paint(...C.brown);
  const curls = [
    [0, 0.5, 0.27, 0.15], [-0.14, 0.49, 0.22, 0.13], [0.14, 0.5, 0.2, 0.13], [0.05, 0.42, 0.38, 0.11], [-0.08, 0.41, 0.37, 0.1],
  ];
  return group(...curls.map(([x, y, z, r]) => mesh(ball(r, r * 0.9, r, 24), brown, x, y, z)));
}

function makeFoot() {
  // Two wide toes, soft as a cushion
  const field = (p) => {
    const d = melt(egg(p, [0, 0.12, -0.02], [0.2, 0.17, 0.2]), pair(p, [0.105, 0.1, 0.16], [0.125, 0.115, 0.17], 0.02), 0.05);
    const floor = -p[1];
    return -melt(-d, -floor, 0.03);
  };
  return mesh(mould(field, [-0.35, -0.1, -0.35], [0.35, 0.4, 0.45], 0.022), paint(...C.brown));
}

/** A woven band around the neck with a bell, like the camels of a caravan have */
function makeCollar() {
  const canvas = new OffscreenCanvas(2048, 128);
  const pen = canvas.getContext("2d");
  pen.fillStyle = C.collar[0];
  pen.fillRect(0, 0, 2048, 128);
  pen.fillStyle = "#ffd84a";
  pen.fillRect(0, 0, 2048, 20);
  pen.fillRect(0, 108, 2048, 20);
  for (let i = 0; i < 16; i++) {
    const x = (i + 0.5) * 128;
    pen.fillStyle = "#ffffff";
    pen.beginPath();
    pen.moveTo(x - 38, 64);
    pen.lineTo(x, 32);
    pen.lineTo(x + 38, 64);
    pen.lineTo(x, 96);
    pen.fill();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.anisotropy = 8;
  const band = mesh(turned([[0.27, -0.085], [0.302, -0.08], [0.312, -0.04], [0.312, 0.04], [0.302, 0.08], [0.27, 0.085]], 72, false), paint("#ffffff", "#a598b4", { map }));
  const { position, uv } = band.geometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setY(i, position.getY(i) / 0.17 + 0.5);
  const gold = paint(...C.gold, { shine: { color: "#fff6c2", amount: 0.9, from: 0.955, soft: 0.004 } });
  const bell = group(
    mesh(new THREE.TorusGeometry(0.036, 0.014, 10, 24), gold, 0, 0.012, 0),
    mesh(turned([[0, -0.02], [0.05, -0.028], [0.085, -0.07], [0.1, -0.15], [0.118, -0.2], [0.145, -0.235], [0.14, -0.255], [0.11, -0.24], [0, -0.2]], 48), gold),
    mesh(ball(0.045, 0.045, 0.045, 20), paint("#c9821c", "#7a4309"), 0, -0.262, 0)
  );
  bell.position.set(0, -0.075, 0.33);
  bell.scale.setScalar(1.14);
  const collar = group(band, bell);
  collar.userData.bell = bell;
  return collar;
}

function makeHumpTuft() {
  const brown = paint(...C.brown);
  return group(...[[0, 0, 0, 0.17], [0.12, -0.05, 0.03, 0.12], [-0.12, -0.05, 0.03, 0.12], [0, -0.05, 0.13, 0.12], [0, -0.05, -0.13, 0.12], [0.02, 0.1, -0.02, 0.1]].map(([x, y, z, r]) => mesh(ball(r, r * 0.85, r, 24), brown, x, y, z)));
}

// ─── All together ───

const HIP = 0.5; // height of the hips when it stands
const BODY_SIZE = 0.93;
const NECK = [0, 0.72, 0.06]; // where the neck begins, seen from the hips
const HEAD = [0, 1.92, 0.2]; // where the middle of the skull is, seen from the hips
const HEAD_SIZE = 1.27;

export function createBota({ makeCap }) {
  const fur = paint(...C.fur);
  const furry = paint(...C.fur, {
    change: `
      vec2 b = (vLocal.xy - vec2(0.0, 0.27)) / vec2(0.32, 0.37);
      float isBelly = smoothstep(1.02, 0.98, length(b)) * step(0.0, vLocal.z);
      light = mix(light, vec3(1.0, 0.957, 0.88), isBelly);
      dark = mix(dark, vec3(0.91, 0.71, 0.53), isBelly);`,
  });
  const body = mesh(mould(bodyField, [-0.75, -0.35, -1.0], [0.75, 1.4, 0.7], 0.03), furry);
  const humpTuft = makeHumpTuft();
  humpTuft.position.set(0, 1.12, -0.57);
  const tail = tube(fur, { along: 16, around: 12 });
  const tailTuft = mesh(ball(0.085, 0.13, 0.085, 20), paint(...C.brown));
  const collar = makeCollar();
  collar.position.set(0, 0.93, 0.09);
  collar.rotation.x = 0.16;
  const arms = [tube(fur), tube(fur)];
  const hands = [new Hand(-1), new Hand(1)];
  const torso = group(body, humpTuft, tail, tailTuft, collar, ...arms, ...hands.map((h) => h.group));

  const face = new Head();
  const eyes = [new Eye(-1), new Eye(1)];
  const ears = [makeEar(-1), makeEar(1)];
  const tuft = makeTuft();
  const cap = makeCap();
  cap.position.set(0, 0.52, -0.07);
  cap.rotation.set(-0.13, 0, 0);
  cap.scale.set(0.95, 0.88, 0.89);
  const dark = paint("#7a3b2a", "#3c1712");
  const nostrils = [-1, 1].map((side) => {
    const it = mesh(ball(0.034, 0.05, 0.03, 20), dark, side * 0.115, -0.13, onSkin(headField, 0.115, -0.13) - 0.01);
    it.rotation.set(-0.5, 0, side * -0.6);
    return it;
  });
  const head = group(face.mesh, ...eyes.map((eye) => eye.group), ...ears, tuft, cap, ...nostrils);

  const neck = tube(fur, { along: 24, around: 32 });
  const legs = [tube(fur, { around: 24 }), tube(fur, { around: 24 })];
  const feet = [makeFoot(), makeFoot()];
  // Everything squashes towards the ground
  const whole = group(torso, neck, head, ...legs, ...feet);
  const shade = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), paint("#4a3a2a", "#4a3a2a", { flat: 1, alpha: 0.15 }));
  const scene = new THREE.Scene().add(shade, whole);

  /** A soft curve like a rubber hose, of about the length `natural` */
  const hose = (from, out, to, back, natural) => {
    const far = from.distanceTo(to);
    const k = far * 0.38 + Math.max(0, natural - far) * 0.5;
    return curve(from, from.clone().addScaledVector(out, k), to.clone().addScaledVector(back, k), to);
  };

  /** Takes a whole pose, as `full` in timing.js makes it */
  function set(p) {
    const wide = 1 / Math.sqrt(p.squash);
    whole.position.set(p.x, p.y, p.z);
    whole.rotation.set(0, rad(p.spin), rad(p.tip));
    whole.scale.set(p.size * wide, p.size * p.squash, p.size * wide);
    torso.position.set(p.side, HIP + p.up, p.front);
    torso.rotation.set(rad(p.pitch), rad(p.yaw), rad(p.roll), "YXZ");
    torso.scale.set(1 / Math.sqrt(p.tall), p.tall, 1 / Math.sqrt(p.tall)).multiplyScalar(BODY_SIZE);
    torso.updateMatrix();

    head.position.set(...HEAD).applyMatrix4(torso.matrix).add(V(p.headX, p.headY, p.headZ));
    head.rotation.set(rad(p.headPitch), rad(p.headYaw), rad(p.headRoll), "YXZ");
    head.scale.set(1 / Math.sqrt(p.headTall), p.headTall, 1 / Math.sqrt(p.headTall)).multiplyScalar(HEAD_SIZE);
    head.updateMatrix();
    const start = V(...NECK).applyMatrix4(torso.matrix);
    const end = V(0, -0.3, -0.12).applyMatrix4(head.matrix);
    neck.form(hose(start, V(0, 1, 0.1).transformDirection(torso.matrix), end, V(0, -1, -0.25).transformDirection(head.matrix), 0.6), (t) => 0.27 - 0.045 * t);

    face.draw(p);
    eyes.forEach((eye, i) =>
      eye.set({
        kind: i ? p.eyeR : p.eyes,
        gaze: [p.gazeX, p.gazeY],
        pupil: p.pupil,
        gleam: p.gleam,
        lid: i ? p.lidR : p.lid,
        low: i ? p.lowR : p.low,
        slant: p.slant,
        brow: i ? p.browR : p.brow,
        browTilt: p.browTilt,
        red: p.red,
      })
    );
    ears.forEach((ear, i) => {
      const side = i ? 1 : -1;
      ear.rotation.set(0, side * 0.3, -side * rad(56 - (i ? p.earR : p.earL)), "ZYX");
    });
    nostrils.forEach((it) => it.scale.setScalar(p.nose));
    cap.visible = p.hasCap > 0;
    cap.position.set(p.capX, 0.52 + p.capY, -0.07);
    cap.rotation.z = rad(p.capTurn);
    tuft.visible = p.hasCurls > 0 && (!cap.visible || p.capY > 0.2);
    collar.visible = p.hasCollar > 0;
    collar.userData.bell.rotation.set(rad(p.bellFront), 0, rad(p.bell));
    tuft.rotation.z = rad(p.tuft * 0.3);
    humpTuft.rotation.z = rad(p.tuft);

    const swing = rad(p.tail);
    const tailAt = (t) => V(Math.sin(swing) * t * 0.5, 0.3 - 0.06 * Math.sin(t * 3) - t * 0.22 * Math.cos(swing), -0.42 - 0.36 * Math.sin(t * 1.7));
    tail.form(tailAt, (t) => 0.05 - 0.012 * t);
    tailTuft.position.copy(tailAt(1.12));
    tailTuft.rotation.set(-0.35, 0, swing);

    [p.armL, p.armR].forEach((arm, i) => {
      const side = i ? 1 : -1;
      const { group: holder } = hands[i];
      const [x, y, z] = arm.at;
      holder.position.set(x * -side, y, z);
      // Around the forearm first, then from the front to the side
      holder.rotation.set(rad(arm.lean), rad(arm.twist * side), rad(arm.turn * side * -1), "ZXY");
      hands[i].pose(arm.hand);
      const back = V(0, -1, 0).applyQuaternion(holder.quaternion);
      const [ox, oy, oz] = arm.out;
      arms[i].form(hose(V(side * 0.29, 0.6, 0.05), V(side * ox, oy, oz).normalize(), holder.position, back, 0.72 * arm.bow), (t) => 0.125 - 0.03 * t);
    });

    [p.footL, p.footR].forEach((foot, i) => {
      const side = i ? 1 : -1;
      const it = feet[i];
      it.position.set(side * (0.29 + foot.x), foot.y, 0.04 + foot.z).applyAxisAngle(V(0, 1, 0), rad(p.stance));
      it.rotation.set(rad(foot.pitch), rad(foot.yaw * side + p.yaw * 0.45 + p.stance * 0.55), rad(foot.roll * side), "YXZ");
      it.updateMatrix();
      const ankle = V(0, 0.2, -0.03).applyMatrix4(it.matrix);
      const hip = V(side * 0.25, 0.02, 0.02).applyMatrix4(torso.matrix);
      legs[i].form(hose(hip, V(side * 0.12, -1, 0).transformDirection(torso.matrix), ankle, V(0, 1, 0).transformDirection(it.matrix), 0.3), (t) => 0.185 - 0.04 * t);
    });

    const high = Math.max(0, p.y);
    const small = 1 - Math.min(0.55, high * 0.32);
    shade.visible = p.shade > 0;
    shade.material.uniforms.uAlpha.value = 0.15 * p.shade * Math.max(0.25, 1 - high * 0.45);
    shade.position.set(p.x + p.side * 0.5, 0.002, p.z + 0.02);
    shade.scale.set(0.92 * p.size * small, 1, 0.36 * p.size * small);
  }

  return { scene, whole, torso, head, set, hands: hands.map((h) => h.group), feet };
}
