// Trunk and branches
import { BufferAttribute, BufferGeometry, Mesh, MeshDepthMaterial, MeshStandardMaterial, RGBADepthPacking, Sphere, Vector2, Vector3, type Texture } from "three";
import type { Pose } from "./plant";
import { patch, SWAY, type Shared } from "./shaders";
import { SNOW } from "./snow";

export class Wood {
  readonly mesh: Mesh<BufferGeometry, MeshStandardMaterial>;

  constructor(plant: { index: Uint16Array | Uint32Array; uv: Float32Array }, map: Texture, normalMap: Texture | null, shared: Shared) {
    const geometry = new BufferGeometry();
    const points = plant.uv.length / 2;
    geometry.setIndex(new BufferAttribute(plant.index, 1));
    geometry.setAttribute("uv", new BufferAttribute(plant.uv, 2));
    for (const [name, size] of [["position", 3], ["normal", 3], ["aWood", 2]] as const)
      geometry.setAttribute(name, new BufferAttribute(new Float32Array(points * size), size));
    geometry.boundingSphere = new Sphere(new Vector3(0, 2, 0), 6);
    const material = patch(
      new MeshStandardMaterial({ map, normalMap, normalScale: new Vector2(1.4, 1.4), roughness: 0.92, envMapIntensity: 0.35 }),
      "wood",
      {
        uniforms: shared,
        vertex: `attribute vec2 aWood;\nvarying vec2 vWood;\nvarying float vUp;\n${SWAY}`,
        place: "vWood = aWood;\nvUp = normal.y;\ntransformed += sway(position);",
        fragment: `varying vec2 vWood;\nvarying float vUp;\nuniform float uDry;\n${SNOW}`,
        color: `
  float shoot = vWood.y * (1.0 - uDry * 0.8);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.15, 0.045), shoot * 0.85);
  float grey = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1));
  diffuseColor.rgb = mix(diffuseColor.rgb, grey * vec3(1.25, 1.16, 1.05), uDry * 0.6) * vWood.x;
  diffuseColor.rgb = snowOn(diffuseColor.rgb, vUp, grey - 0.15, 0.5);`,
      },
    );
    this.mesh = new Mesh(geometry, material);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.customDepthMaterial = patch(new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), "wood-shadow", {
      uniforms: shared,
      vertex: SWAY,
      place: "transformed += sway(position);",
    });
  }

  set(pose: Pick<Pose, "position" | "normal" | "wood">) {
    const { position, normal, aWood } = this.mesh.geometry.attributes as Record<string, BufferAttribute>;
    for (const [attribute, values] of [[position, pose.position], [normal, pose.normal], [aWood, pose.wood]] as const) {
      attribute.array.set(values);
      attribute.needsUpdate = true;
    }
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.customDepthMaterial?.dispose();
  }
}
