// Round shapes that Bo'ta and its things are made of
import * as THREE from "three";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const CAP = 6; // rings of a round end

/** A soft tube that can take a new form in every picture: arms, legs, fingers, smiles */
export class Tube extends THREE.Mesh {
  constructor(material, { along = 22, around = 16 } = {}) {
    const rows = along + 1 + CAP * 2;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(rows * (around + 1) * 3), 3));
    geometry.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(rows * (around + 1) * 3), 3));
    geometry.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(rows * (around + 1) * 2), 2));
    const index = [];
    for (let r = 0; r < rows - 1; r++)
      for (let a = 0; a < around; a++) {
        const i = r * (around + 1) + a;
        index.push(i, i + 1, i + around + 1, i + 1, i + around + 2, i + around + 1);
      }
    geometry.setIndex(index);
    super(geometry, material);
    this.frustumCulled = false;
    this.sizes = { along, around };
  }

  /** `at(t)` is the middle of the tube and `radius(t)` how thick it is, from t = 0 to 1 */
  form(at, radius) {
    const { along, around } = this.sizes;
    const points = Array.from({ length: along + 1 }, (_, i) => at(i / along));
    const ahead = points.map((_, i) => points[Math.min(along, i + 1)].clone().sub(points[Math.max(0, i - 1)]).normalize());
    const side = Math.abs(ahead[0].y) < 0.9 ? V(0, 1, 0).cross(ahead[0]).normalize() : V(1, 0, 0).cross(ahead[0]).normalize();
    const { position, normal } = this.geometry.attributes;
    const turn = new THREE.Quaternion();
    const [other, out, spot] = [V(), V(), V()];
    let row = 0;
    const ring = (i, size, offset, slope) => {
      other.crossVectors(ahead[i], side);
      for (let a = 0; a <= around; a++) {
        const angle = (a / around) * Math.PI * 2;
        out.copy(side).multiplyScalar(Math.cos(angle)).addScaledVector(other, Math.sin(angle));
        spot.copy(points[i]).addScaledVector(out, size).addScaledVector(ahead[i], offset);
        out.multiplyScalar(Math.sqrt(1 - slope * slope)).addScaledVector(ahead[i], slope);
        const n = row * (around + 1) + a;
        position.setXYZ(n, spot.x, spot.y, spot.z);
        normal.setXYZ(n, out.x, out.y, out.z);
      }
      row++;
    };
    for (let k = 0; k < CAP; k++) {
      const angle = (k / CAP) * (Math.PI / 2);
      ring(0, radius(0) * Math.sin(angle), -radius(0) * Math.cos(angle), -Math.cos(angle));
    }
    for (let i = 0; i <= along; i++) {
      if (i) side.applyQuaternion(turn.setFromUnitVectors(ahead[i - 1], ahead[i]));
      ring(i, radius(i / along), 0, 0);
    }
    for (let k = 1; k <= CAP; k++) {
      const angle = (k / CAP) * (Math.PI / 2);
      ring(along, radius(1) * Math.cos(angle), radius(1) * Math.sin(angle), Math.sin(angle));
    }
    position.needsUpdate = normal.needsUpdate = true;
    return this;
  }
}

/** A curve from a to d that leaves towards b and arrives from c */
export function curve(a, b, c, d) {
  return (t) => {
    const s = 1 - t;
    return V()
      .addScaledVector(a, s * s * s)
      .addScaledVector(b, 3 * s * s * t)
      .addScaledVector(c, 3 * s * t * t)
      .addScaledVector(d, t * t * t);
  };
}

/** A line through all points, as smooth as a drawn one */
export function through(points, closed = false) {
  const line = new THREE.CatmullRomCurve3(points.map((p) => (p.isVector3 ? p : V(...p))), closed, "centripetal");
  return (t) => line.getPoint(t);
}

/** A flat outline that is blown up like a balloon. A smaller `boxy` makes it flatter with rounder edges */
export function balloon(outline, { front = 0.2, back = front, boxy = 1, middle = [0, 0], rings = 12 } = {}) {
  const [mx, my] = middle;
  const around = outline.length;
  const position = [mx, my, front];
  for (let r = 1; r < rings * 2; r++) {
    const angle = (r / (rings * 2)) * Math.PI;
    const out = Math.sin(angle) ** boxy;
    const height = Math.abs(Math.cos(angle)) ** boxy * (angle < Math.PI / 2 ? front : -back);
    for (const [x, y] of outline) position.push(mx + (x - mx) * out, my + (y - my) * out, height);
  }
  position.push(mx, my, -back);
  const last = position.length / 3 - 1;
  const at = (r, a) => 1 + (r - 1) * around + (a % around);
  const index = [];
  for (let a = 0; a < around; a++) {
    index.push(0, at(1, a), at(1, a + 1), last, at(rings * 2 - 1, a + 1), at(rings * 2 - 1, a));
    for (let r = 1; r < rings * 2 - 1; r++)
      index.push(at(r, a), at(r + 1, a), at(r + 1, a + 1), at(r, a), at(r + 1, a + 1), at(r, a + 1));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((position.length / 3) * 2), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** Corners of an outline become round. Points are [x, y] or [x, y, own radius] */
export function rounded(points, radius, steps = 6) {
  return points.flatMap(([x, y, own = radius], i) => {
    const before = points[(i + points.length - 1) % points.length];
    const after = points[(i + 1) % points.length];
    const towards = ([px, py]) => {
      const length = Math.hypot(px - x, py - y);
      const part = Math.min(own, length * 0.48) / length;
      return [x + (px - x) * part, y + (py - y) * part];
    };
    const [a, b] = [towards(before), towards(after)];
    return Array.from({ length: steps + 1 }, (_, k) => {
      const t = k / steps;
      const mix = (p, q, r) => (1 - t) ** 2 * p + 2 * t * (1 - t) * q + t * t * r;
      return [mix(a[0], x, b[0]), mix(a[1], y, b[1])];
    });
  });
}

export function starOutline(size = 1, inner = 0.52, roundness = 0.16) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? size * inner : size;
    return [Math.cos(angle) * r, Math.sin(angle) * r, i % 2 ? size * 0.05 : size * roundness * 2];
  });
  return rounded(points, 0.1);
}

export const heartOutline = (size = 1) =>
  Array.from({ length: 72 }, (_, i) => {
    const t = (i / 72) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return [(-x / 16) * size, ((y + 2) / 16) * size];
  });

/** An outline from curves: [[x, y], [cx, cy, cx, cy, x, y], …] */
export function drawn(start, ...parts) {
  const path = new THREE.Path();
  path.moveTo(...start);
  for (const part of parts) part.length === 6 ? path.bezierCurveTo(...part) : path.lineTo(...part);
  const points = path.getPoints(14).map((p) => [p.x, p.y]);
  const [first, last] = [points[0], points[points.length - 1]];
  if (Math.hypot(first[0] - last[0], first[1] - last[1]) < 1e-4) points.pop();
  return points.filter(([x, y], i) => !i || Math.hypot(x - points[i - 1][0], y - points[i - 1][1]) > 1e-4);
}

/** A skin over cross-sections that stand on the ground: [z, half of the width, height, how round it is] */
export function loft(sections, around = 40, along = 40) {
  const line = new THREE.CatmullRomCurve3(sections.map(([z, w, h]) => V(w, h, z)), false, "centripetal");
  const position = [];
  const index = [];
  for (let s = 0; s <= along; s++) {
    const { x: w, y: h, z } = line.getPoint(s / along);
    for (let a = 0; a <= around; a++) {
      const angle = (a / around) * Math.PI * 2;
      const [c, d] = [Math.cos(angle), Math.sin(angle)];
      // Flat below, round above
      position.push(Math.max(0, w) * Math.sign(c) * Math.abs(c) ** 0.8, d > 0 ? Math.max(0, h) * d ** 0.9 : -0.012 * Math.abs(d) ** 0.5, z);
      if (s < along && a < around) {
        const i = s * (around + 1) + a;
        index.push(i, i + 1, i + around + 1, i + 1, i + around + 2, i + around + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((position.length / 3) * 2), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** Something turned on a lathe, from [radius, height] pairs. It stands along y */
export function turned(profile, around = 72, smooth = true) {
  const points = smooth
    ? new THREE.CatmullRomCurve3(profile.map(([r, h]) => V(r, h)), false, "centripetal").getPoints(profile.length * 5).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y))
    : profile.map(([r, h]) => new THREE.Vector2(r, h));
  return new THREE.LatheGeometry(points, around);
}

export const ball = (x = 1, y = x, z = x, detail = 32) => new THREE.SphereGeometry(1, detail, detail / 2).scale(x, y, z);
