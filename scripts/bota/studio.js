// A photo studio for Bo'ta with soft light and matt colors, like a drawing that has become round.
// Every picture is the average of many quick ones, each with the light and the camera a little elsewhere.
import * as THREE from "three";

THREE.ColorManagement.enabled = false; // colors are mixed as in a drawing program

const SUN = new THREE.Vector3(-0.5, 0.78, 0.9).normalize();
const SKY = new THREE.Vector3(0, 0.6, 0.8).normalize();
const SUN_POWER = 0.62;
const SKY_POWER = 0.5;
const SUN_SIZE = 0.3;
const SHADOW_PIXELS = 1024;
const REACH = 3.4; // how far from the middle something can throw a shadow
const FOV = 16;

const shared = {
  uSun: { value: new THREE.Vector3() },
  uPower: { value: 1 },
  uShadow: { value: null },
  uShadowMatrix: { value: new THREE.Matrix4() },
};

const VERTEX = /* glsl */ `
  uniform mat4 uShadowMatrix;
  varying vec3 vNormalV, vView, vLocal, vShade;
  varying vec2 vPlace;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormalV = normalize(normalMatrix * normal);
    vec3 out_ = normalize((vec4(vNormalV, 0.0) * viewMatrix).xyz);
    vShade = (uShadowMatrix * vec4(world.xyz + out_ * 0.03, 1.0)).xyz;
    vec4 view = viewMatrix * world;
    vView = view.xyz;
    vLocal = position;
    vPlace = uv;
    gl_Position = projectionMatrix * view;
  }`;

const fragment = (declare, change) => /* glsl */ `
  uniform vec3 uLight, uDark, uShineColor, uRimColor, uSun;
  uniform vec3 uShine; // how much, from where, and how soft
  uniform float uFlat, uAlpha, uPower, uRim;
  uniform sampler2D uShadow, uMap;
  varying vec3 vNormalV, vView, vLocal, vShade;
  varying vec2 vPlace;
  ${declare}
  void main() {
    vec3 normal = normalize(gl_FrontFacing ? vNormalV : -vNormalV);
    vec3 light = uLight, dark = uDark;
    float flatness = uFlat, alpha = uAlpha, shine = uShine.x;
    #ifdef HAS_MAP
      vec4 map = texture2D(uMap, vPlace);
      light = map.rgb; dark = map.rgb * uDark; alpha *= map.a;
    #endif
    ${change}
    float lit = max(0.0, dot(normal, uSun));
    if (lit > 0.0) lit *= step(vShade.z - 0.002, texture2D(uShadow, vShade.xy).r);
    vec3 color = mix(dark, light, mix(lit * uPower, 0.94, flatness));
    vec3 eye = normalize(-vView);
    float edge = 1.0 - max(0.0, dot(normal, eye));
    color += uRimColor * uRim * edge * edge * edge * max(0.0, dot(normal, normalize(vec3(0.8, 0.5, -0.3))));
    // A crescent of light, as it would be drawn: a round spot without the part towards the eye
    vec3 middle = normalize(normalize(vec3(-0.62, 0.62, 0.62)) + eye);
    vec3 inside = normalize(middle + eye * 0.3);
    float spot = smoothstep(uShine.y - uShine.z, uShine.y + uShine.z, dot(normal, middle));
    float hole = smoothstep(uShine.y - uShine.z, uShine.y + uShine.z, dot(normal, inside));
    color = mix(color, uShineColor, shine * spot * (1.0 - hole));
    gl_FragColor = vec4(color * alpha, alpha);
  }`;

const color = (value) => new THREE.Color(value);

/**
 * A matt color: `light` where the light falls and `dark` where it does not.
 * `declare` and `change` are for materials that paint something themselves.
 */
export function paint(light, dark, options = {}) {
  const { flat = 0, alpha = 1, shine, rim, map, uniforms = {}, declare = "", change = "", ...rest } = options;
  const isGlass = alpha < 1 || options.transparent;
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: fragment(declare, change),
    defines: map ? { HAS_MAP: "" } : {},
    uniforms: {
      ...shared,
      uLight: { value: color(light) },
      uDark: { value: color(dark) },
      uFlat: { value: flat },
      uAlpha: { value: alpha },
      uShineColor: { value: color(shine?.color ?? "#fff") },
      uShine: { value: new THREE.Vector3(shine?.amount ?? 0, shine?.from ?? 0.97, shine?.soft ?? 0.01) },
      uRimColor: { value: color(rim?.color ?? "#fff") },
      uRim: { value: rim?.amount ?? 0 },
      uMap: { value: map ?? null },
      ...uniforms,
    },
    blending: isGlass ? THREE.CustomBlending : THREE.NoBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    transparent: isGlass,
    depthWrite: !isGlass,
    side: THREE.DoubleSide,
    ...rest,
  });
}

/** Points that fill the unit square evenly */
const even = (i) => [(0.5 + i * 0.7548776662466927) % 1, (0.5 + i * 0.5698402909980532) % 1];

/** Directions of the light for one picture, the same for every picture, so that nothing flickers */
function getLights(count) {
  const suns = Math.max(4, Math.round(count * 0.38));
  const side = new THREE.Vector3();
  const up = new THREE.Vector3();
  const around = (axis, x, y) => {
    side.set(0, 1, 0).cross(axis).normalize();
    up.copy(axis).cross(side);
    return axis.clone().addScaledVector(side, x).addScaledVector(up, y).normalize();
  };
  return Array.from({ length: count }, (_, i) => {
    const isSun = i < suns;
    const [a, b] = even(isSun ? i : i - suns);
    const turn = a * Math.PI * 2;
    if (isSun) {
      const r = Math.sqrt(b) * SUN_SIZE;
      return { to: around(SUN, Math.cos(turn) * r, Math.sin(turn) * r), power: (SUN_POWER * count) / suns };
    }
    const height = Math.max(0.03, b);
    const r = Math.sqrt(1 - height * height) / height;
    return { to: around(SKY, Math.cos(turn) * r, Math.sin(turn) * r), power: (SKY_POWER * count) / (count - suns) };
  });
}

export function createStudio(width, height) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = false;
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.setClearColor(0x000000, 0);

  const plain = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false };
  const float = { ...plain, type: THREE.HalfFloatType, format: THREE.RGBAFormat };
  const shot = new THREE.WebGLRenderTarget(width, height, { ...float, depthBuffer: true });
  const sum = new THREE.WebGLRenderTarget(width, height, { ...float, depthBuffer: false });
  const result = new THREE.WebGLRenderTarget(width, height, { ...plain, depthBuffer: false });
  const shadow = new THREE.WebGLRenderTarget(SHADOW_PIXELS, SHADOW_PIXELS, plain);
  shadow.depthTexture = new THREE.DepthTexture(SHADOW_PIXELS, SHADOW_PIXELS, THREE.UnsignedIntType);
  shared.uShadow.value = shadow.depthTexture;

  const camera = new THREE.PerspectiveCamera(FOV, width / height, 1, 60);
  const lamp = new THREE.OrthographicCamera(-REACH, REACH, REACH, -REACH, 0.1, 20);
  lamp.layers.set(1); // only what throws a shadow
  const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
  const toPicture = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  screen.frustumCulled = false;
  const flatCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pass = (body, blending) =>
    new THREE.ShaderMaterial({
      uniforms: { uFrom: { value: null }, uScale: { value: 1 } },
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: `uniform sampler2D uFrom; uniform float uScale; varying vec2 vUv; void main() { ${body} }`,
      depthTest: false,
      depthWrite: false,
      ...blending,
    });
  const add = pass("gl_FragColor = texture2D(uFrom, vUv) * uScale;", {
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    transparent: true,
  });
  // Turns the picture the right way up, and takes the background out of the colors at the edges
  const finish = pass(
    `vec4 c = texture2D(uFrom, vec2(vUv.x, 1.0 - vUv.y));
     float a = clamp(c.a, 0.0, 1.0);
     gl_FragColor = a < 0.004 ? vec4(0.0) : vec4(clamp(c.rgb / a, 0.0, 1.0), a);`,
    { blending: THREE.NoBlending }
  );
  const draw = (material, from, to, scale = 1) => {
    material.uniforms.uFrom.value = from.texture;
    material.uniforms.uScale.value = scale;
    screen.material = material;
    renderer.setRenderTarget(to);
    renderer.render(screen, flatCamera);
  };

  /**
   * `view`: the middle of the picture, how much of the world is as high as it, and from how far above.
   * With `part` it is only cut out of a larger picture: where it begins there, and how large that one is, in pixels.
   */
  function shoot(scene, { x = 0, y = 1.5, high = 3.4, above = 7, part: [left, top, ...whole] = [0, 0, width, height] }, samples = 48) {
    const distance = high / 2 / Math.tan((FOV * Math.PI) / 360);
    const tilt = (above * Math.PI) / 180;
    camera.position.set(x, y + Math.sin(tilt) * distance, Math.cos(tilt) * distance);
    camera.lookAt(x, y, 0);
    camera.aspect = whole[0] / whole[1];
    camera.updateMatrixWorld();
    scene.updateMatrixWorld();
    renderer.setRenderTarget(sum);
    renderer.clear();
    getLights(samples).forEach(({ to, power }, i) => {
      lamp.position.set(0, 1.5, 0).addScaledVector(to, 10);
      lamp.lookAt(0, 1.5, 0);
      lamp.updateMatrixWorld();
      shared.uShadowMatrix.value
        .copy(toPicture)
        .multiply(lamp.projectionMatrix)
        .multiply(lamp.matrixWorldInverse);
      scene.overrideMaterial = depthOnly;
      renderer.setRenderTarget(shadow);
      renderer.clear();
      renderer.render(scene, lamp);
      scene.overrideMaterial = null;

      const [dx, dy] = even(i);
      camera.setViewOffset(...whole, left + (dx - 0.5) * 1.3, top + (dy - 0.5) * 1.3, width, height);
      camera.updateProjectionMatrix();
      shared.uSun.value.copy(to).transformDirection(camera.matrixWorldInverse);
      shared.uPower.value = power;
      renderer.setRenderTarget(shot);
      renderer.clear();
      renderer.render(scene, camera);
      draw(add, shot, sum, 1 / samples);
    });
    draw(finish, sum, result);
    const pixels = new Uint8Array(width * height * 4);
    renderer.readRenderTargetPixels(result, 0, 0, width, height, pixels);
    return pixels;
  }

  return { shoot, camera, name: () => renderer.getContext().getParameter(renderer.getContext().RENDERER) };
}
