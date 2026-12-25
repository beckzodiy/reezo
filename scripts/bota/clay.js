// Soft bodies in one piece, like modelled from clay: balls that melt into each other, with a skin around them
import * as THREE from "three";

/** How far a point is from an egg. Below 0 is inside */
export function egg(p, [cx, cy, cz], [rx, ry, rz]) {
  const [x, y, z] = [p[0] - cx, p[1] - cy, p[2] - cz];
  const near = Math.hypot(x / rx, y / ry, z / rz);
  const steep = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return steep < 1e-9 ? -Math.min(rx, ry, rz) : (near * (near - 1)) / steep;
}

/** Two shapes as one. `soft` is how wide they melt together */
export function melt(a, b, soft) {
  const h = Math.max(soft - Math.abs(a - b), 0) / soft;
  return Math.min(a, b) - h * h * soft * 0.25;
}

/** The skin of everything where `field` is below 0, inside of a box, with cells of the size `cell` */
export function mould(field, from, to, cell) {
  const size = from.map((start, i) => Math.ceil((to[i] - start) / cell) + 1);
  const [nx, ny, nz] = size;
  const at = (x, y, z) => x + nx * (y + ny * z);
  const place = (x, y, z) => [from[0] + x * cell, from[1] + y * cell, from[2] + z * cell];
  const values = new Float32Array(nx * ny * nz);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) values[at(x, y, z)] = field(place(x, y, z));

  const slope = (p) => {
    const e = cell * 0.2;
    const n = [0, 1, 2].map((i) => {
      const [a, b] = [[...p], [...p]];
      a[i] += e;
      b[i] -= e;
      return field(a) - field(b);
    });
    const length = Math.hypot(...n) || 1;
    return n.map((v) => v / length);
  };

  // One point in every cell that the skin goes through, pulled onto the skin
  const spots = new Int32Array(nx * ny * nz).fill(-1);
  const position = [];
  const normal = [];
  for (let z = 0; z < nz - 1; z++)
    for (let y = 0; y < ny - 1; y++)
      for (let x = 0; x < nx - 1; x++) {
        const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [x + (c & 1), y + ((c >> 1) & 1), z + (c >> 2)]);
        const inside = corners.map((c) => values[at(...c)] < 0);
        if (inside.every(Boolean) || !inside.some(Boolean)) continue;
        const sum = [0, 0, 0];
        let count = 0;
        for (let a = 0; a < 8; a++)
          for (const bit of [1, 2, 4]) {
            const b = a | bit;
            if (b === a || inside[a] === inside[b]) continue;
            const [va, vb] = [values[at(...corners[a])], values[at(...corners[b])]];
            const [pa, pb] = [place(...corners[a]), place(...corners[b])];
            const t = va / (va - vb);
            for (let i = 0; i < 3; i++) sum[i] += pa[i] + (pb[i] - pa[i]) * t;
            count++;
          }
        const p = sum.map((v) => v / count);
        for (let k = 0; k < 3; k++) {
          const n = slope(p);
          const d = field(p);
          for (let i = 0; i < 3; i++) p[i] -= n[i] * d;
        }
        spots[at(x, y, z)] = position.length / 3;
        position.push(...p);
        normal.push(...slope(p));
      }

  const index = [];
  const quad = (a, b, c, d, turn) => (turn ? index.push(a, b, c, a, c, d) : index.push(a, c, b, a, d, c));
  for (let z = 1; z < nz - 1; z++)
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1; x < nx - 1; x++) {
        const here = values[at(x, y, z)] < 0;
        const s = (dx, dy, dz) => spots[at(x - dx, y - dy, z - dz)];
        if (here !== values[at(x + 1, y, z)] < 0) quad(s(0, 0, 0), s(0, 1, 0), s(0, 1, 1), s(0, 0, 1), here);
        if (here !== values[at(x, y + 1, z)] < 0) quad(s(0, 0, 0), s(0, 0, 1), s(1, 0, 1), s(1, 0, 0), here);
        if (here !== values[at(x, y, z + 1)] < 0) quad(s(0, 0, 0), s(1, 0, 0), s(1, 1, 0), s(0, 1, 0), here);
      }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((position.length / 3) * 2), 2));
  geometry.setIndex(index);
  return geometry;
}
