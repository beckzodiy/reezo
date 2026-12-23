// Small shared shapes: soft spots of light and drops
import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from "three";

let spot: CanvasTexture | undefined;

/** A soft round spot, white in the middle and clear at its edge */
export function softSpot() {
  if (spot) return spot;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const c = canvas.getContext("2d")!;
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.55)");
  g.addColorStop(0.7, "rgba(255,255,255,0.14)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  spot = new CanvasTexture(canvas);
  spot.colorSpace = SRGBColorSpace;
  return spot;
}

/** three.js measures points for a view of 90 degrees; ours is 28 wide. `size` is in the units of the garden. */
export const pointSize = (size: number) => size / Math.tan((14 * Math.PI) / 180);

/** The soft shadow under a thing that stands in an empty view */
export function groundShadow(size: number, strength: number) {
  const mesh = new Mesh(new PlaneGeometry(size, size), new MeshBasicMaterial({ map: softSpot(), color: "#0b1a22", transparent: true, opacity: strength, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = -1;
  return mesh;
}
