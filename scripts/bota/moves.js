// Everything Bo'ta can do. Every movement ends where it begins, so that it can go on for ever.
import { createProps } from "./props.js";
import { blink, bump, clamp, cycle, fly, full, keys, mix, poses, rise, swing, TAU } from "./timing.js";

const HANG = { at: [-0.72, 0.2, 0.2], turn: 168, twist: 60, hand: "relaxed" };
const V_ARM = { at: [-1.32, 1.62, 0.25], turn: 26, hand: "open", bow: 1.05 };

/** Adds numbers to a pose */
const plus = (pose, more) => {
  const p = { ...pose };
  for (const [key, value] of Object.entries(more)) p[key] = (p[key] ?? 0) + value;
  return p;
};
const moveArm = (arm, dx = 0, dy = 0, dz = 0, turn = 0) => ({ ...arm, at: [arm.at[0] + dx, arm.at[1] + dy, arm.at[2] + dz], turn: arm.turn + turn });
const mouthOf = (name, more) => ({ ...full({ mouth: name }).mouth, ...more });
/** Things that rise beside the head, one after another: [x, y, when it starts] */
const float = (t, length, places, draw) =>
  places.forEach(([x, y, late], i) => {
    const k = cycle(t, length, late);
    draw(i, x, y, k, clamp(k * 6) * clamp((1 - k) * 4));
  });

const MOVES = {
  /** Stands there, chews, blinks and looks around */
  idle: {
    length: 5,
    pose: (t) => {
      const look = keys(t, [0, 0], [2.3, 0], [2.6, 1], [3.5, 1], [3.8, -0.5], [4.4, -0.5], [4.75, 0], [5, 0]);
      const chewing = rise(t, 0.15, 0.4) * (1 - rise(t, 2.0, 2.25));
      const chew = swing(t, 0.62);
      const eyes = Math.max(blink(t, 0.7), blink(t, 2.42), blink(t, 3.66), blink(t, 3.9));
      const breath = swing(t, 2.5);
      return {
        ...full({ armL: moveArm(HANG, 0, 0.012 * breath), armR: moveArm(HANG, 0, 0.012 * breath) }),
        mouth: mouthOf("smile", { x: 0.05 * chew * chewing, y: 0.02 * Math.abs(chew) * chewing }),
        up: 0.01 * breath,
        tall: 1 + 0.008 * breath,
        gazeX: look * 0.65,
        headYaw: 16 + look * 15,
        headRoll: 3 * look + 1.2 * chew * chewing,
        lid: eyes,
        lidR: eyes,
        brow: 0.3 * Math.max(0, look),
        browR: 0.3 * Math.max(0, look),
        earL: 16 * bump(t, 1.2, 1.36) + 16 * bump(t, 1.4, 1.56),
        earR: 14 * bump(t, 2.9, 3.1),
        tail: 26 * swing(t, 1.25),
      };
    },
  },

  /** Waves */
  hello: {
    length: 2.4,
    pose: (t) => {
      const waving = rise(t, 0.38, 0.55) * (1 - rise(t, 1.62, 1.8));
      const beat = Math.sin((t - 0.45) * TAU * 2.6) * waving;
      const up = { at: [-1.36, 1.05, 0.35], turn: 12, hand: "open" };
      const p = poses(
        t,
        [0, { armL: HANG, armR: HANG }],
        [0.18, { armL: moveArm(HANG, 0.05, -0.04), armR: HANG, up: -0.08, tall: 0.94, roll: 3, headRoll: 3, headY: -0.02, yaw: 34 }, "out"],
        [0.46, { armL: up, armR: moveArm(HANG, -0.1, 0.06), up: 0.03, tall: 1.05, roll: -5, headRoll: -9, headY: 0.04, mouth: "grin", brow: 0.8, yaw: 26, headYaw: 12, earL: 18, earR: 18 }, "back"],
        [1.0, { armL: up, armR: moveArm(HANG, -0.06, 0.04), roll: 3, headRoll: 5, mouth: "grin", brow: 0.6, yaw: 22, headYaw: 8, earL: 8, earR: 8 }],
        [1.6, { armL: up, armR: moveArm(HANG, -0.06, 0.04), roll: -4, headRoll: -7, mouth: "grin", brow: 0.6, yaw: 26, headYaw: 12, earL: 10, earR: 10 }],
        [1.95, { armL: HANG, armR: HANG, up: -0.03, tall: 0.98, headY: -0.01 }],
        [2.4, { armL: HANG, armR: HANG }]
      );
      p.armL.turn += beat * 22;
      p.armL.at[0] -= beat * 0.1;
      p.lid = p.lidR = Math.max(blink(t, 0.2), blink(t, 1.3), blink(t, 1.9));
      p.tail = 30 * swing(t, 0.6) * rise(t, 0.2, 0.5) * (1 - rise(t, 1.9, 2.3));
      return p;
    },
  },

  /** Walks on and on, as camels do in a caravan */
  walk: {
    length: 2,
    pose: (t) => {
      const step = cycle(t, 1);
      const foot = (late) => {
        const k = cycle(step, 1, late);
        // On the ground it goes back evenly, and in the air it comes forward
        const isUp = k > 0.55;
        const air = isUp ? (k - 0.55) / 0.45 : 0;
        const z = isUp ? mix(-0.3, 0.3, air * air * (3 - 2 * air)) : 0.3 - (0.6 * k) / 0.55;
        return { x: -0.06, y: 0.2 * Math.sin(air * Math.PI), z, yaw: 6, pitch: isUp ? 34 * Math.sin(air * Math.PI * 1.15 + 0.2) - 14 * air : keys(k, [0, -14], [0.1, 0], [0.42, 0], [0.55, 14]), roll: 0 };
      };
      const beat = swing(step, 1);
      const twice = swing(step, 0.5, 0.1);
      const arm = (s) => ({ at: [-0.6, 0.24 + 0.08 * Math.abs(s), 0.12 + 0.42 * s], turn: 172, twist: 82, lean: -s * 34, hand: "relaxed" });
      return {
        ...full({ mouth: "smile", armL: arm(-swing(step, 1, 0.22)), armR: arm(swing(step, 1, 0.22)) }),
        yaw: 56 + 5 * beat,
        headYaw: 44,
        stance: 56,
        up: 0.02 + 0.035 * twice,
        roll: -2.5 * beat,
        pitch: 5,
        headX: 0.07 * swing(step, 0.5, -0.1),
        headY: -0.02 + 0.035 * swing(step, 0.5, -0.12),
        headPitch: 3 + 3 * swing(step, 0.5, 0.12),
        headRoll: 2 * beat,
        footL: foot(0),
        footR: foot(0.5),
        tail: 24 * beat,
        earL: 6 * twice,
        earR: 6 * twice,
        lid: blink(t, 1.45),
        lidR: blink(t, 1.45),
      };
    },
  },

  /** Claps */
  happy: {
    length: 1.6,
    pose: (t, use) => {
      const beat = cycle(t, 0.4);
      const open = keys(beat, [0, 0], [0.45, 1, "out"], [1, 0, "in"]);
      const hop = Math.sin(beat * Math.PI);
      const arm = { at: [-0.13 - open * 0.42, 0.66 + open * 0.04, 0.86 - open * 0.12], turn: 4 + open * 24, twist: -78, hand: "flat", bow: 1.1, out: [0.8, -0.5, 0.5] };
      float(t, 1.6, [[-1.35, 2.5, 0], [1.4, 2.3, 0.5], [-1.5, 1.4, 0.25], [1.45, 1.2, 0.75]], (i, x, y, k) =>
        use(i % 2 ? "star" : "glint", { x: x + (x > 0 ? 0.14 : -0.14) * k, y: y + 0.12 * k, z: 0.3, size: bump(k, 0, 0.55) * 1.15, turn: k * (i % 2 ? 120 : 30) })
      );
      return {
        ...full({ armL: arm, armR: arm, eyes: "arc", mouth: "grin", brow: 0.8, blush: 1.3 }),
        up: hop * 0.07 - 0.04,
        tall: 0.96 + hop * 0.06,
        yaw: 16 + 6 * swing(t, 1.6, 0.25),
        roll: 3 * swing(t, 1.6),
        headY: 0.05 * Math.sin((beat - 0.12) * Math.PI) - 0.02,
        headYaw: 10 + 6 * swing(t, 1.6, 0.2),
        headRoll: 9 * swing(t, 1.6, -0.04),
        earL: 14 * hop,
        earR: 14 * hop,
        tail: 40 * swing(t, 0.4),
      };
    },
  },

  /** Jumps for joy */
  cheer: {
    length: 1.6,
    pose: (t, use, { isParty }) => {
      const n = Math.floor(t / 0.8);
      const s = t - n * 0.8;
      const side = n ? 1 : -1;
      const air = fly(s, 0.17, 0.66, 0.72);
      const inAir = clamp(air * 3);
      const squash = keys(s, [0, 0.93], [0.12, 0.83, "out"], [0.2, 1.1, "out"], [0.42, 1.0], [0.62, 1.06], [0.71, 0.83, "out"], [0.8, 0.93]);
      const low = moveArm(HANG, -0.12, 0.2, 0, -30);
      const arm = mix(full({ armL: low }).armL, full({ armL: V_ARM }).armL, keys(s, [0, 0.35], [0.1, 0], [0.27, 1.1, "out"], [0.5, 1], [0.7, 0.8], [0.8, 0.35]));
      arm.turn += 10 * Math.sin(s * TAU * 5) * inAir;
      const kick = { x: 0.2 * inAir, y: 0.14 * inAir, z: -0.12 * inAir, yaw: 14 + 24 * inAir, pitch: 24 * inAir, roll: -22 * inAir };
      const other = { x: 0.03 * inAir, y: -0.04 * inAir, z: 0.05 * inAir, yaw: 14, pitch: 34 * inAir, roll: -6 * inAir };
      if (isParty)
        for (let i = 0; i < 18; i++) {
          const k = cycle(t, 1.6, (i * 0.618) % 1);
          const x = (((i * 0.7548) % 1) - 0.5) * 4.1;
          use("confetti", { kind: i % 4, x: x + 0.12 * Math.sin(k * TAU + i), y: 4.4 - k * 4.4, z: (i % 3) * 0.5 - 0.9, turn: i * 50 + k * 360 * (i % 2 ? 1 : -1), pitch: k * 720 + i * 40, size: 1.1 * clamp(k * 8) * clamp((1 - k) * 8) });
        }
      return {
        ...full({ eyes: "arc", mouth: "laugh", brow: 1, blush: 1.2 }),
        y: air,
        squash,
        yaw: 8 + side * 12,
        roll: side * 4 * inAir,
        headYaw: 6 + side * 10,
        headRoll: side * 8 * inAir,
        headY: keys(s, [0, 0], [0.13, -0.05], [0.26, 0.06], [0.5, 0.02], [0.72, -0.05], [0.8, 0]),
        capY: keys(s, [0, 0], [0.2, 0], [0.42, 0.13, "out"], [0.62, 0, "in"], [0.8, 0]),
        capTurn: side * 5 * bump(s, 0.2, 0.62),
        armL: arm,
        armR: arm,
        footL: side < 0 ? kick : other,
        footR: side < 0 ? other : kick,
        tail: 40 * swing(s, 0.4),
      };
    },
  },

  /** Turns around in the air and lands with stars in its eyes */
  star: {
    length: 2.4,
    pose: (t, use) => {
      const air = fly(t, 0.24, 0.86, 1.0);
      const inAir = clamp(air * 3);
      const squash = keys(t, [0, 1], [0.18, 0.82, "out"], [0.28, 1.12, "out"], [0.6, 1], [0.84, 1.08], [0.94, 0.8, "out"], [1.12, 1.06], [1.3, 0.98], [1.45, 1], [2.4, 1]);
      const turn = keys(t, [0, 0], [0.18, 22, "out"], [0.9, -360, "soft"], [2.4, -360]);
      const wow = rise(t, 0.86, 1.02) * (1 - rise(t, 2.12, 2.3));
      const shake = wow * Math.sin(t * TAU * 5);
      const twirl = { at: [-0.5, 0.66, 0.72], turn: 40, twist: 50, hand: "fist", bow: 1.2 };
      const wide = { at: [-1.36, 0.98, 0.5], turn: 36, hand: "open" };
      const arms = poses(t, [0, { armL: HANG }], [0.18, { armL: moveArm(HANG, -0.15, 0.25, 0, -35) }, "out"], [0.42, { armL: twirl }], [0.8, { armL: twirl }], [1.02, { armL: wide }, "back"], [2.1, { armL: wide }], [2.4, { armL: HANG }]).armL;
      arms.turn += shake * 9;
      const tuck = { x: -0.06 * inAir, y: 0.1 * inAir, z: 0, yaw: 14, pitch: 32 * inAir, roll: 0 };
      for (let i = 0; i < 9; i++) {
        const k = rise(t, 0.9, 1.75, "fast");
        const angle = (i / 9) * TAU + 0.2;
        const size = bump(clamp((t - 0.88) / 1.25), 0, 1) ** 0.6;
        use(i % 3 === 1 ? "glint" : "star", { x: Math.cos(angle) * (0.9 + k * 0.95), y: 1.95 + Math.sin(angle) * (0.95 + k * 0.62), z: -0.5, size: size * (i % 2 ? 0.8 : 1.15), turn: i % 3 === 1 ? k * 30 : k * 140 + i * 30 });
      }
      const isTurning = t > 0.2 && t < 0.88;
      return {
        ...full({ mouth: wow > 0.5 ? "grin" : isTurning ? "oh" : "smile", brow: 0.3 + wow * 0.8, blush: 1 + wow * 0.4 }),
        eyes: wow > 0.5 ? "star" : isTurning ? "arc" : "open",
        eyeR: wow > 0.5 ? "star" : isTurning ? "arc" : "open",
        pupil: wow > 0.5 ? 1.02 + 0.1 * Math.sin(t * TAU * 2.5) : 1,
        lid: blink(t, 2.24),
        lidR: blink(t, 2.24),
        y: air,
        squash,
        spin: turn,
        yaw: 38 - 24 * wow,
        headYaw: 16 - 8 * wow,
        headRoll: 4 * wow * Math.sin(t * TAU * 1.25),
        headY: 0.03 * shake,
        up: wow * 0.02 * Math.sin(t * TAU * 5 + 1),
        earL: 22 * wow,
        earR: 22 * wow,
        armL: arms,
        armR: arms,
        footL: tuck,
        footR: tuck,
        tail: 40 * wow * swing(t, 0.4),
      };
    },
  },

  /** Dances like at an Uzbek wedding: one arm up, the shoulders shake, and the head slides from side to side */
  dance: {
    length: 2,
    pose: (t, use) => {
      const k = keys(t, [0, 0], [0.16, 1, "back"], [1, 1], [1.16, 0, "back"], [2, 0]);
      const side = k * 2 - 1;
      const quick = swing(t, 0.25);
      const half = cycle(t, 0.5);
      const bob = Math.sin(half * Math.PI);
      const high = { at: [-1.04, 2.52, 0.42], turn: -52 + 14 * quick, twist: 20, hand: "open", bow: 1.12, out: [0.95, 0.35, 0.1] };
      const wide = { at: [-1.5, 0.78, 0.35], turn: 66 - 16 * quick, twist: 0, hand: "open" };
      const [a, b] = [full({ armL: high }).armL, full({ armL: wide }).armL];
      float(t, 2, [[-1.75, 1.6, 0], [1.75, 1.5, 0.33], [-1.55, 2.7, 0.66], [1.65, 2.8, 0.85]], (i, x, y, n, size) =>
        use("note", { x: x + 0.1 * Math.sin(n * TAU * 1.5), y: y + n * 0.75, z: 0.1, size: 1.25 * size, turn: 12 * Math.sin(n * TAU * 1.5) })
      );
      const step = (isUp) => ({ x: 0.02, y: isUp ? 0.12 * bob : 0, z: 0, yaw: 16, pitch: isUp ? 20 * bob : 0, roll: 0 });
      return {
        ...full({ eyes: "arc", mouth: "grin", blush: 1.2 }),
        brow: 0.4 + 0.6 * bob,
        browR: 0.4 + 0.6 * bob,
        side: side * 0.08,
        up: bob * 0.05 - 0.03,
        tall: 0.975 + bob * 0.04,
        yaw: 4 + side * 14,
        roll: -side * 4 + quick * 3.2,
        headX: 0.15 * swing(t, 0.5, 0.02),
        headYaw: 8 + side * 5,
        headRoll: side * 5,
        armL: mix(a, b, k),
        armR: mix(b, a, k),
        footL: step(half < 1 && cycle(t, 1) < 0.5),
        footR: step(cycle(t, 1) >= 0.5),
        earL: 10 * quick,
        earR: -10 * quick,
        tail: 34 * swing(t, 0.5),
      };
    },
  },

  /** Lets everything hang, sighs, and kicks a little stone */
  sad: {
    length: 3,
    pose: (t, use) => {
      const sigh = keys(t, [0, 0], [0.7, 1], [0.95, 1], [1.7, -0.6, "out"], [3, 0]);
      const kick = keys(t, [0, 0], [1.75, 0], [1.98, -0.8], [2.14, 1, "in"], [2.5, 0.2], [3, 0]);
      const arm = { at: [-0.62, 0.02 + sigh * 0.04, 0.3], turn: 178, twist: 70, hand: "relaxed" };
      const stone = rise(t, 2.1, 2.6, "out");
      if (t < 2.85) use("pebble", { x: 0.62 + stone * 1.0, y: 0.06 + 0.16 * bump(stone, 0, 0.55) + 0.05 * bump(stone, 0.55, 0.85), z: 0.75, turn: -stone * 400, size: clamp(t * 6) * clamp((2.85 - t) * 8) });
      const lids = 0.32 + 0.1 * clamp(-sigh) + 0.62 * blink(t, 1.05);
      return {
        ...full({ armL: arm, armR: arm, mouth: "sad", slant: -0.26, blush: 0.6 }),
        lid: lids,
        lidR: lids,
        gazeX: 0.3,
        gazeY: -0.7,
        brow: 0.1,
        browR: 0.1,
        browTilt: -20,
        pitch: 9 - sigh * 3,
        up: -0.05 + sigh * 0.03,
        tall: 0.96 + sigh * 0.03,
        yaw: 36,
        headYaw: 24,
        headPitch: 13 - sigh * 5,
        headRoll: -5,
        headY: -0.12 + sigh * 0.05,
        headX: 0.05,
        earL: -46 + sigh * 6,
        earR: -46 + sigh * 6,
        tail: 0,
        footR: { x: 0.02, y: Math.max(0, kick) * 0.12, z: kick * 0.24, yaw: 14, pitch: kick > 0 ? -22 * kick : -26 * kick, roll: 0 },
        footL: { x: -0.03, y: 0, z: 0, yaw: 8, pitch: 0, roll: 0 },
      };
    },
  },

  /** Cries like a fountain */
  cry: {
    length: 1.6,
    pose: (t, use) => {
      const sob = swing(t, 0.4);
      const arm = { at: [-0.72, 0.14 + sob * 0.03, 0.4], turn: 166, twist: 40, hand: "fist", bow: 1.1 };
      for (const side of [-1, 1])
        for (let i = 0; i < 9; i++) {
          const k = cycle(t, 0.8, i / 9);
          // From the outer corners of the eyes in a curve to the ground
          const x = side * (0.62 + k * 0.95 + 0.05 * (i % 2)) + 0.08;
          const y = 2.45 + 1.0 * k - 3.45 * k * k;
          if (y < 0.06) continue;
          const [vx, vy] = [side * 0.95, 1.0 - 6.9 * k];
          use("tear", { x, y, z: 0.55, size: (0.9 + 0.2 * (i % 3)) * clamp(k * 7), turn: (Math.atan2(vx, -vy) * 180) / Math.PI });
        }
      for (const side of [-1, 1]) use("puddle", { x: side * 1.45 + 0.08, y: 0.01, z: 0.45, size: 0.36 + 0.04 * swing(t, 0.8) });
      return {
        ...full({ armL: arm, armR: arm, eyes: "shut", blush: 1.4 }),
        mouth: mouthOf("wail", { w: 0.25 + sob * 0.02, up: 0.13 + sob * 0.03, down: 0.17 + sob * 0.03 }),
        brow: 0.2,
        browR: 0.2,
        browTilt: -24,
        up: -0.03 + sob * 0.02,
        tall: 0.98 + sob * 0.02,
        yaw: 12,
        headYaw: 5,
        headPitch: -9,
        headY: -0.03 + 0.025 * swing(t, 0.4, -0.12),
        headRoll: 5 * swing(t, 1.6),
        earL: -52 + 8 * sob,
        earR: -52 + 8 * sob,
        footL: { x: -0.05, y: 0, z: 0, yaw: -4, pitch: 0, roll: 0 },
        footR: { x: -0.05, y: 0, z: 0, yaw: -4, pitch: 0, roll: 0 },
      };
    },
  },

  /** Sleeps on its feet with a nightcap */
  sleep: {
    length: 3,
    pose: (t, use, { head }) => {
      const air = 0.5 - 0.5 * Math.cos((t / 3) * TAU); // 1 when it has breathed in
      const arm = { at: [-0.64, 0.06 + air * 0.04, 0.26], turn: 174, twist: 60, hand: "relaxed" };
      use("nightcap", { parent: head, y: 0.4, z: -0.05, turn: -4 + air * 3, pitch: -6, size: 1 });
      use("bubble", { parent: head, x: 0.2 + air * 0.1, y: -0.18 - air * 0.04, z: 0.82, size: 0.04 + 0.2 * air });
      for (let i = 0; i < 3; i++) {
        const k = cycle(t, 3, i / 3);
        use("zed", { x: -0.85 - 0.45 * k + 0.07 * Math.sin(k * TAU * 1.5), y: 2.6 + 1.45 * k, z: 0.3, size: (0.75 + 0.75 * k) * clamp(k * 6) * clamp((1 - k) * 5), turn: 8 + 14 * Math.sin(k * TAU) });
      }
      return {
        ...full({ armL: arm, armR: arm, eyes: "shut", hasCap: 0, hasCurls: 0, blush: 1.1 }),
        mouth: mouthOf("oh", { w: 0.05 + 0.02 * air, up: 0.03 + 0.02 * air, down: 0.06 + 0.03 * air, tongue: 0 }),
        brow: -0.5 + 0.3 * air,
        browR: -0.5 + 0.3 * air,
        pitch: 5 - air * 4,
        roll: -3 + 1.5 * swing(t, 3, 0.1),
        tall: 0.96 + air * 0.05,
        up: -0.03 + air * 0.02,
        headPitch: 10 - air * 8,
        headRoll: -11 + 3 * swing(t, 3, 0.1),
        headY: -0.08 + air * 0.05,
        headX: 0.04,
        earL: -40 + 6 * air,
        earR: -40 + 6 * air,
      };
    },
  },

  /** Holds a big heart that beats */
  love: {
    length: 2,
    pose: (t, use, { torso }) => {
      const beat = cycle(t, 1);
      const pulse = bump(beat, 0, 0.2) + 0.75 * bump(beat, 0.25, 0.45);
      const sway = swing(t, 2);
      use("heart", { parent: torso, y: 0.56, z: 0.98, size: 3.1 + 0.42 * pulse, turn: 4 * sway });
      const arm = { at: [-0.62 - 0.04 * pulse, 0.5, 0.92], turn: -14, twist: -36, hand: "flat", bow: 1.1, out: [0.9, -0.5, 0.35] };
      float(t, 2, [[-1.2, 1.7, 0.1], [1.3, 1.6, 0.6], [-1.45, 2.3, 0.55], [1.5, 2.4, 0.05], [-1.05, 2.9, 0.85], [1.15, 3.0, 0.35]], (i, x, y, k, size) =>
        use("heart", { x: x + 0.08 * Math.sin(k * TAU + i), y: y + k * 0.8, z: 0.1, size: (i % 2 ? 0.95 : 0.75) * size, turn: 14 * Math.sin(k * TAU + i) })
      );
      return {
        ...full({ armL: arm, armR: arm, eyes: "heart", mouth: "grin", brow: 0.8, blush: 1.5 }),
        pupil: 0.96 + 0.12 * pulse,
        up: 0.02 * pulse,
        side: 0.04 * sway,
        yaw: 12 + 4 * sway,
        roll: -2 * sway,
        headYaw: 10,
        headRoll: 7 * swing(t, 2, -0.05),
        headY: 0.02 * pulse,
        earL: 12 * pulse,
        earR: 12 * pulse,
        tail: 40 * swing(t, 0.4),
      };
    },
  },

  /** Laughs until it cries */
  laugh: {
    length: 1.6,
    pose: (t, use) => {
      const shake = swing(t, 0.2);
      const rock = swing(t, 1.6);
      const arm = { at: [-0.3, 0.34 + 0.02 * shake, 0.74], turn: -98, twist: 10, hand: "relaxed", bow: 1.15, out: [0.95, -0.35, 0.2] };
      for (const side of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const k = cycle(t, 0.8, i / 3 + (side > 0 ? 0.15 : 0));
          const [vx, vy] = [side * 0.8, 1.5 - 4 * k];
          use("tear", { x: side * (0.72 + 0.75 * k) + 0.1, y: 2.62 + 1.1 * k - 1.9 * k * k, z: 0.5, size: 1.0 * clamp(k * 6) * clamp((1 - k) * 4), turn: (Math.atan2(vx, -vy) * 180) / Math.PI });
        }
      const stamp = Math.max(0, swing(t, 0.4));
      return {
        ...full({ armL: arm, armR: arm, eyes: "squeeze", brow: 0.9, blush: 1.4 }),
        mouth: mouthOf("laugh", { down: 0.32 + 0.045 * shake, w: 0.28 + 0.01 * shake }),
        up: -0.03 + 0.028 * shake,
        tall: 0.98 + 0.022 * shake,
        yaw: 16,
        pitch: -5 + 3 * rock,
        roll: 3 * rock,
        headYaw: 10 + 4 * rock,
        headPitch: -13 + 7 * rock,
        headRoll: 8 * swing(t, 1.6, 0.18),
        headY: 0.025 * swing(t, 0.2, -0.1),
        headZ: -0.06,
        earL: 8 * shake,
        earR: -8 * shake,
        footR: { x: 0.03, y: 0.12 * stamp, z: 0.05, yaw: 14, pitch: -22 * stamp, roll: 0 },
        tail: 30 * swing(t, 0.4),
      };
    },
  },

  /** Snorts, gets red, and stamps its foot */
  angry: {
    length: 1.6,
    pose: (t, use) => {
      const s = cycle(t, 0.8);
      const foot = keys(s, [0, 0], [0.42, 1, "out"], [0.55, 0, "in"], [1, 0]);
      const hit = keys(s, [0, 0.2], [0.42, 0], [0.55, 0], [0.62, 1, "out"], [1, 0.2]);
      const shiver = swing(t, 0.1);
      const arm = { at: [-0.92, 0.3 + 0.06 * foot, 0.42], turn: 150, twist: 30, hand: "fist", bow: 1.25, out: [1, -0.1, 0.1] };
      const heat = 0.45 + 0.15 * swing(t, 0.8, 0.2);
      for (const side of [-1, 1])
        for (let i = 0; i < 4; i++) {
          // Steam out of both nostrils, when the foot hits the ground
          const k = clamp((cycle(s, 1, 0.45) - i * 0.06) / 0.62);
          if (k <= 0 || k >= 1) continue;
          const far = 1 - (1 - k) ** 2;
          use("puff", { x: 0.22 + side * (0.3 + far * (1.05 - i * 0.14)), y: 1.72 + 0.16 * far + 0.09 * Math.sin(i * 2.4) * far, z: 1.05 - 0.35 * far, size: (0.5 + 0.85 * far) * clamp((1 - k) * 2.6) * (1 - i * 0.12) });
        }
      for (let i = 0; i < 4; i++) {
        const k = clamp((s - 0.55) / 0.4);
        if (k > 0 && k < 1) use("dust", { x: 0.42 + (i - 1.5) * (0.16 + 0.34 * k), y: 0.06 + 0.12 * k, z: 0.5 + 0.1 * (i % 2), size: (0.8 + 0.5 * k) * (1 - k) ** 0.6 });
      }
      return {
        ...full({ armL: arm, armR: arm, mouth: "grit", slant: 0.42, blush: 0.4 }),
        red: heat,
        lid: 0.3,
        lidR: 0.3,
        low: 0.22,
        lowR: 0.22,
        brow: -0.55,
        browR: -0.55,
        browTilt: 27,
        pupil: 0.86,
        nose: 1 + 0.35 * hit,
        yaw: 20,
        side: 0.012 * shiver,
        up: 0.03 * foot - 0.06 * hit,
        tall: 1 + 0.03 * foot - 0.04 * hit,
        roll: -3 * foot,
        headYaw: 12,
        headPitch: 7 + 5 * hit - 5 * foot,
        headX: 0.012 * shiver,
        headY: 0.03 * foot - 0.07 * hit,
        capY: 0.05 * hit,
        earL: -52 - 10 * hit,
        earR: -52 - 10 * hit,
        footR: { x: 0.02, y: 0.26 * foot, z: 0.1 * foot, yaw: 14, pitch: -16 * foot, roll: 0 },
      };
    },
  },

  /** Thumbs up, and a wink */
  ok: {
    length: 2,
    pose: (t, use) => {
      const thumb = { at: [-1.12, 0.98, 0.72], turn: 88, twist: 0, hand: "thumb", bow: 1.05, out: [0.9, -0.3, 0.3] };
      const p = poses(
        t,
        [0, { armL: HANG, armR: HANG }],
        [0.2, { armL: { ...moveArm(HANG, 0.12, 0.2, 0.2), turn: 120, hand: "fist" }, armR: HANG, up: -0.07, tall: 0.95, yaw: 40, headY: -0.05, headRoll: 5 }, "out"],
        [0.46, { armL: thumb, armR: "hip", up: 0.03, tall: 1.04, yaw: 22, roll: -4, headYaw: 8, headRoll: -10, headY: 0.03, mouth: "grin", brow: 0.7, earL: 14, earR: 14 }, "back"],
        [0.62, { armL: moveArm(thumb, 0, -0.03), armR: "hip", yaw: 22, roll: -3, headYaw: 8, headRoll: -8, mouth: "grin", brow: 0.6, earL: 8, earR: 8 }],
        [1.55, { armL: moveArm(thumb, 0, 0.02), armR: "hip", yaw: 24, roll: -4, headYaw: 9, headRoll: -10, mouth: "grin", brow: 0.6, earL: 8, earR: 8 }],
        [1.8, { armL: moveArm(HANG, -0.05, 0.05), armR: moveArm(HANG, -0.05, 0.05), up: -0.03, tall: 0.98 }],
        [2, { armL: HANG, armR: HANG }]
      );
      const isWinking = t > 0.5 && t < 1.45;
      p.eyeR = isWinking ? "arc" : "open";
      p.lid = blink(t, 1.86);
      p.lidR = Math.max(p.lid, blink(t, 0.5), blink(t, 1.45));
      p.browR = isWinking ? 0.1 : p.brow;
      p.tail = 30 * swing(t, 0.5) * bump(t, 0.4, 1.7);
      const shine = bump(t, 0.55, 1.2);
      use("glint", { x: -1.28, y: 2.02, z: 1.15, size: 1.5 * shine, turn: 60 * (t - 0.55) });
      use("glint", { x: -1.62, y: 1.72, z: 1.0, size: 0.8 * bump(t, 0.7, 1.3), turn: -50 * (t - 0.6) });
      return p;
    },
  },

  /** Says no: shakes its head, wags a finger against it, and then will not even look */
  no: {
    length: 2.4,
    pose: (t) => {
      const shaking = rise(t, 0.04, 0.2) * (1 - rise(t, 1.38, 1.6));
      const beat = Math.sin((t - 0.04) * TAU * 2.25) * shaking;
      const proud = rise(t, 1.58, 1.8, "back") * (1 - rise(t, 2.1, 2.36));
      const lid = Math.max(0.4, rise(t, 1.55, 1.68) * (1 - rise(t, 2.12, 2.28)));
      const finger = { at: [-1.2 + 0.13 * beat, 1.12 + 0.05 * proud, 0.62], turn: 4 - 26 * beat, twist: 0, hand: "point", bow: 1.05, out: [0.9, -0.4, 0.2] };
      return {
        ...full({ armL: finger, armR: "hip" }),
        mouth: mouthOf("pout", { w: 0.1, bend: -0.035 - 0.012 * proud }),
        lid,
        lidR: lid,
        brow: 0.35 + 0.35 * proud,
        browR: 0.35 + 0.35 * proud,
        browTilt: 8,
        gazeX: -0.35 * beat, // the eyes stay with whoever it says no to
        yaw: 18,
        side: 0.015 * beat,
        up: 0.03 * proud,
        tall: 1 + 0.03 * proud,
        roll: -2,
        headYaw: 8 + 25 * beat + 14 * proud,
        headRoll: 4 * beat,
        headPitch: -9 * proud,
        headY: 0.03 * proud,
        earL: -14 - 10 * proud,
        earR: -14 - 10 * proud,
        tail: 14 * swing(t, 0.6) * shaking,
      };
    },
  },

  /** Thinks, and has an idea */
  think: {
    length: 3,
    pose: (t, use) => {
      const chin = { at: [-0.34, 1.06, 1.02], turn: -24, twist: -30, hand: "point", bow: 1.05, out: [0.8, -0.4, 0.5] };
      const belly = { at: [-0.24, 0.42, 0.74], turn: -96, twist: 8, hand: "relaxed", bow: 1.1, out: [0.95, -0.35, 0.2] };
      const finger = { at: [-1.18, 1.35, 0.55], turn: 6, twist: 0, hand: "point", bow: 1.05 };
      const thinking = { armL: belly, armR: chin, mouth: "smirk", brow: 0.1, browR: 1, yaw: 14, headYaw: 6, headRoll: 9, gazeX: 0.6, gazeY: 0.75, earL: -6, earR: 10 };
      const idea = { armL: finger, armR: HANG, mouth: "grin", brow: 1.1, up: 0.05, tall: 1.05, yaw: 26, roll: -3, headYaw: 10, headRoll: -6, headY: 0.05, pupil: 1.05, earL: 26, earR: 26, blush: 1.2 };
      const p = poses(
        t,
        [0, thinking],
        [0.75, { ...thinking, gazeX: -0.55, headRoll: 4, headYaw: 0 }],
        [1.4, { ...thinking, headRoll: 10 }],
        [1.62, { ...thinking, up: -0.07, tall: 0.94, headY: -0.06, gazeX: 0, gazeY: 0, headRoll: 3 }, "out"],
        [1.82, { ...idea }, "back"],
        [2.6, { ...idea, up: 0.01, tall: 1.01, headY: 0.01, headRoll: -8 }],
        [3, thinking]
      );
      p.lid = p.lidR = Math.max(blink(t, 0.4), blink(t, 1.6), blink(t, 2.78));
      const wonder = 1 - rise(t, 1.45, 1.6) + rise(t, 2.75, 3);
      for (const [i, [x, y, late]] of [[1.22, 1.75, 0.4], [1.42, 2.75, 0], [-1.32, 2.6, 0.65]].entries()) {
        const k = cycle(t, 1.5, late);
        use("question", { kind: i, x: x + 0.05 * Math.sin(k * TAU), y: y + 0.35 * k, z: 0.1, size: 1.25 * wonder * clamp(k * 6) * clamp((1 - k) * 4), turn: (x > 0 ? -12 : 12) + 8 * Math.sin(k * TAU) });
      }
      const light = rise(t, 1.68, 1.9, "back") * (1 - rise(t, 2.55, 2.75));
      use("bulb", { x: -1.05, y: 3.42, z: 0.3, size: 1.5 * light, turn: 8 * Math.sin(t * TAU * 1.5) * light });
      if (light > 0.5)
        for (let i = 0; i < 7; i++) {
          const angle = (i / 6) * Math.PI * 1.25 - 0.4;
          use("ray", { x: -1.05 + Math.cos(angle) * 0.62, y: 3.56 + Math.sin(angle) * 0.62, z: 0.3, turn: (angle * 180) / Math.PI, size: (0.85 + 0.15 * swing(t, 0.25, i / 2)) * light });
        }
      return p;
    },
  },

  /** Gets such a fright that the cap flies off */
  shock: {
    length: 1.8,
    pose: (t, use) => {
      const cheeks = { at: [-0.98, 1.42, 0.62], turn: -4, twist: 0, hand: "open", bow: 1.12, out: [0.95, -0.2, 0.2] };
      const scared = { armL: cheeks, armR: cheeks, eyes: "open", pupil: 0.5, gleam: 0.8, mouth: "scream", brow: 1.5, yaw: 12, headYaw: 6, up: 0.06, tall: 1.09, headY: 0.12, earL: 40, earR: 40, blush: 0.6 };
      const p = poses(
        t,
        [0, { armL: HANG, armR: HANG }],
        [0.14, { armL: moveArm(HANG, 0.05, -0.04), armR: moveArm(HANG, 0.05, -0.04), up: -0.12, tall: 0.88, headY: -0.12, mouth: "oh", yaw: 26, brow: -0.2, earL: -20, earR: -20 }, "out"],
        [0.32, scared, "back"],
        [1.3, { ...scared, tall: 1.05, headY: 0.07 }],
        [1.55, { armL: moveArm(HANG, -0.05, 0.05), armR: moveArm(HANG, -0.05, 0.05), up: -0.04, tall: 0.97, headY: -0.03, mouth: "soft" }],
        [1.8, { armL: HANG, armR: HANG }]
      );
      const fear = rise(t, 0.26, 0.36) * (1 - rise(t, 1.2, 1.4));
      const shiver = fear * swing(t, 0.1);
      p.y = fly(t, 0.16, 0.46, 0.34);
      p.side += 0.018 * shiver;
      p.headX += 0.022 * shiver;
      p.capY = fly(t, 0.18, 0.86, 0.46) + 0.05 * bump(t, 0.88, 1.02);
      p.capTurn = 24 * bump(t, 0.2, 0.86) - 7 * rise(t, 0.8, 0.86) * (1 - rise(t, 1.35, 1.55));
      p.lid = p.lidR = Math.max(blink(t, 0.12), blink(t, 1.5));
      const loud = rise(t, 0.28, 0.42, "back") * (1 - rise(t, 1.15, 1.3));
      for (const side of [-1, 1]) use("bang", { x: side * 1.32 + 0.03 * shiver, y: 2.78, z: 0.2, size: 1.7 * loud, turn: -side * 16 });
      return p;
    },
  },

  /** Begs with big wet eyes */
  please: {
    length: 2.4,
    pose: (t, use) => {
      const tilt = keys(t, [0, -1], [0.35, 1, "back"], [1.2, 1], [1.55, -1, "back"], [2.4, -1]);
      const beg = swing(t, 0.3);
      const arm = { at: [-0.13, 0.86 + 0.02 * beg, 1.06], turn: 5, twist: -78, hand: "flat", bow: 1.1, out: [0.8, -0.55, 0.45] };
      const wet = 0.5 + 0.5 * swing(t, 0.6);
      for (const side of [-1, 1]) use("glint", { x: side * 1.12 + 0.1, y: 2.75 - 0.2 * side * tilt, z: 0.9, size: 0.75 * bump(cycle(t, 1.2, side > 0 ? 0.5 : 0), 0, 0.6), turn: 40 * cycle(t, 1.2) });
      return {
        ...full({ armL: arm, armR: arm, blush: 1.5, browTilt: -24 }),
        mouth: mouthOf("pout", { w: 0.075 + 0.006 * beg, bend: -0.035 }),
        pupil: 1.13,
        gleam: 1.32 + 0.14 * wet,
        gazeY: 0.18,
        brow: 0.55,
        browR: 0.55,
        lid: blink(t, 1.38),
        lidR: blink(t, 1.38),
        yaw: 12,
        up: -0.05 + 0.012 * beg,
        tall: 0.97,
        headYaw: 8,
        headPitch: -3,
        headRoll: 9 * tilt,
        headX: 0.05 * tilt,
        headY: -0.05,
        earL: -34,
        earR: -34,
        tail: 26 * swing(t, 0.6),
        footL: { x: -0.08, y: 0, z: 0, yaw: -10, pitch: 0, roll: 0 },
        footR: { x: -0.08, y: 0, z: 0, yaw: -10, pitch: 0, roll: 0 },
      };
    },
  },

  /** Offers a bowl of tea, with a hand on its heart */
  tea: {
    length: 3,
    pose: (t, use, { torso }) => {
      const give = keys(t, [0, 0], [0.5, 0], [0.66, -0.12, "out"], [1.05, 1, "back"], [2.3, 1], [2.75, 0], [3, 0]);
      const bow = keys(t, [0, 0], [0.85, 0], [1.25, 1], [1.65, 1], [2.0, 0.1], [3, 0]);
      const bowl = { at: [-0.62 - 0.42 * give, 0.74 + 0.1 * give, 0.86 + 0.34 * give], turn: 12 + 14 * give, twist: 180, lean: 74, hand: { curl: 0.18, spread: 14, thumb: 60 }, bow: 1.1, out: [0.85, -0.5, 0.45] };
      const heart = { at: [-0.16, 0.62, 0.72], turn: -72, twist: 14, hand: "flat", bow: 1.12, out: [0.95, -0.3, 0.3] };
      const [x, y, z] = bowl.at;
      use("bowl", { parent: torso, x: x + 0.02, y: y + 0.23, z: z + 0.16, size: 1.02 });
      for (let i = 0; i < 4; i++) {
        const k = cycle(t, 1.5, i / 4);
        use("steam", { parent: torso, x: x + 0.02 + 0.07 * Math.sin(k * TAU + i * 1.7), y: y + 0.42 + 0.62 * k, z: z + 0.16, size: (0.5 + 0.75 * k) * clamp(k * 6) * clamp((1 - k) * 2.2) });
      }
      return {
        ...full({ armL: bowl, armR: heart, mouth: "smile", blush: 1.2, brow: 0.4 + 0.3 * give }),
        eyes: bow > 0.45 ? "arc" : "open",
        eyeR: bow > 0.45 ? "arc" : "open",
        lid: blink(t, 0.45),
        lidR: blink(t, 0.45),
        yaw: 14 - 4 * give,
        pitch: 2 + 9 * bow,
        up: -0.02 * bow,
        headYaw: 6,
        headPitch: 2 + 13 * bow,
        headRoll: -5 + 3 * give,
        headY: -0.05 * bow,
        headZ: 0.05 * bow,
        earL: 8 - 16 * bow,
        earR: 8 - 16 * bow,
        tail: 18 * swing(t, 1),
      };
    },
  },

  /** Reads a book, and turns a page */
  read: {
    length: 3,
    pose: (t, use, { torso }) => {
      // Three lines from left to right, and back fast
      const line = cycle(t, 1);
      const eyes = keys(line, [0, -1], [0.78, 1, "line"], [0.92, -1], [1, -1]);
      const turning = rise(t, 2.32, 2.72);
      const wow = bump(t, 1.2, 2.0);
      const arm = (extra = 0) => ({ at: [-0.64, 0.38 + 0.02 * wow, 1.04 + extra], turn: -34, twist: 30, hand: "grip", bow: 1.12, out: [0.9, -0.5, 0.35] });
      const book = use("openBook", { parent: torso, y: 0.62 + 0.02 * wow, z: 1.12, pitch: -16, size: 1.02 });
      book.userData.turn(1 - turning);
      const p = full({ armL: arm(), armR: arm(), blush: 1 });
      if (turning > 0 && turning < 1) {
        p.armR.at = [p.armR.at[0] + 0.5 * Math.sin(turning * Math.PI) * turning, p.armR.at[1] + 0.34 * Math.sin(turning * Math.PI), p.armR.at[2] - 0.4 * Math.sin(turning * Math.PI)];
        p.armR.turn += 30 * Math.sin(turning * Math.PI);
      }
      return {
        ...p,
        mouth: wow > 0.4 ? mouthOf("oh", { w: 0.07, up: 0.04, down: 0.08 }) : mouthOf("smile", {}),
        gazeX: 0.4 * eyes,
        gazeY: -0.62 + 0.1 * wow,
        lid: Math.max(0.16 - 0.16 * wow, blink(t, 2.4)),
        lidR: Math.max(0.16 - 0.16 * wow, blink(t, 2.4)),
        brow: 0.1 + 0.9 * wow,
        browR: 0.1 + 0.9 * wow,
        yaw: 12,
        up: 0.01 * swing(t, 1.5),
        headYaw: 7 + 3 * eyes,
        headPitch: 9 - 4 * wow,
        headRoll: -4 + 2 * swing(t, 3),
        headY: 0.02 * wow,
        earL: 6 + 14 * wow,
        earR: 6 + 14 * wow,
        tail: 18 * swing(t, 1.5),
      };
    },
  },
  /** Writes line after line, and starts a new page */
  write: {
    length: 3,
    pose: (t, use, { torso, right }) => {
      const done = clamp((t - 0.1) / 2.2); // of the page
      const isWriting = t > 0.1 && t < 2.3;
      const row = isWriting ? cycle(done * 5, 1) : 0;
      const along = keys(row, [0, 0], [0.82, 1, "line"], [1, 0]);
      // The page is new at the end, and the pencil goes up to its first line
      const line = Math.min(4, Math.floor(done * 5)) * (1 - rise(t, 2.45, 2.85));
      const flip = bump(t, 2.38, 2.95);
      const wiggle = isWriting && row < 0.82 ? Math.sin(t * TAU * 7) : 0;
      const pad = use("notepad", { parent: torso, x: -0.56, y: 0.6 + 0.2 * flip, z: 1.06, turn: 8 - 14 * flip, yaw: 10, pitch: -16, size: 1.12 });
      pad.userData.write(t > 2.66 || t < 0.1 ? 0 : done);
      const holds = { at: [-1.04, 0.24 + 0.2 * flip, 0.9], turn: -8, twist: -30, hand: "grip", bow: 1.08, out: [1, -0.3, 0.2] };
      // The tip of the pencil goes along the lines
      const tip = [-0.8 + 0.44 * along, 0.8 - 0.165 * line + 0.02 * wiggle];
      const away = rise(t, 2.3, 2.45) * (1 - rise(t, 2.85, 3));
      const writes = { at: [-(tip[0] + 0.5 + 0.3 * away), tip[1] + 0.14 + 0.16 * away, 1.3], turn: -78 + 14 * away, twist: 6, hand: "grip", bow: 1.1, out: [0.95, -0.35, 0.3] };
      use("pencil", { parent: right, x: 0.02, y: 0.24, z: 0.13, turn: -130, size: 0.86 });
      return {
        ...full({ armL: holds, armR: writes, blush: 1.1 }),
        mouth: flip > 0.2 ? mouthOf("grin", {}) : mouthOf("smirk", { y: 0.01 * wiggle }),
        gazeX: flip > 0.2 ? 0 : -0.55 + 0.35 * along,
        gazeY: flip > 0.2 ? 0 : -0.5 - 0.06 * line,
        lid: Math.max(0.12 * (1 - flip), blink(t, 2.4)),
        lidR: Math.max(0.12 * (1 - flip), blink(t, 2.4)),
        brow: 0.1 + 0.7 * flip,
        browR: 0.4 + 0.4 * flip,
        yaw: 8,
        up: 0.03 * flip,
        headYaw: -6 + 6 * along + 12 * flip,
        headPitch: 9 - 9 * flip,
        headRoll: -8 + 3 * along + 6 * flip,
        headY: 0.03 * flip,
        earL: 6 + 14 * flip,
        earR: 6 + 14 * flip,
        tail: 20 * swing(t, 1),
      };
    },
  },

  /** Listens to music, and nods */
  listen: {
    length: 2,
    pose: (t, use, { head }) => {
      const beat = cycle(t, 0.5);
      const nod = Math.sin(beat * Math.PI) ** 1.5;
      const side = swing(t, 2);
      use("headset", { parent: head, y: 0.02 });
      float(t, 2, [[-1.35, 2.4, 0], [1.45, 2.2, 0.5], [-1.5, 1.5, 0.62], [1.5, 1.35, 0.15]], (i, x, y, k, size) =>
        use("note", { x: x + (x > 0 ? 0.25 : -0.25) * k + 0.06 * Math.sin(k * TAU * 1.5), y: y + k * 0.7, z: 0.1, size: 1.2 * size, turn: 12 * Math.sin(k * TAU * 1.5) })
      );
      const holds = { at: [-0.98, 1.52, 0.42], turn: -24, twist: -30, hand: "flat", bow: 1.08, out: [1, 0, 0.1] };
      const snaps = { at: [-1.02, 0.72 + 0.1 * nod, 0.55], turn: 30 - 10 * nod, twist: 20, hand: "point", bow: 1.05 };
      return {
        ...full({ armL: holds, armR: snaps, eyes: "arc", mouth: "smile", hasCap: 0, brow: 0.5, blush: 1.2 }),
        up: 0.03 * nod - 0.02,
        tall: 0.98 + 0.03 * nod,
        side: 0.05 * side,
        yaw: 14 + 5 * side,
        roll: -3 * side,
        headYaw: 10 + 4 * side,
        headRoll: 8 * swing(t, 2, -0.04),
        headPitch: 7 * nod - 3,
        headY: -0.03 * nod,
        earL: -30,
        earR: -30,
        tail: 30 * swing(t, 1),
        footR: { x: 0.02, y: 0, z: 0.04, yaw: 14, pitch: -20 * nod, roll: 0 },
      };
    },
  },

  /** Speaks into a microphone, loud and clear */
  speak: {
    length: 2.4,
    pose: (t, use, { left }) => {
      // Two short words and a long one
      const loud = Math.max(bump(t, 0.1, 0.42), bump(t, 0.5, 0.82), bump(t, 0.95, 1.75) ** 0.5);
      const shape = 0.75 + 0.25 * Math.sin(t * TAU * 3.2);
      const mic = { at: [-0.52, 1.0, 1.24], turn: 74, twist: 10, hand: "fist", bow: 1.08, out: [0.95, -0.4, 0.3] };
      const wide = rise(t, 0.9, 1.15, "back") * (1 - rise(t, 1.75, 2.05));
      const free = mix(full({ armR: { at: [-0.86, 0.5, 0.55], turn: 70, twist: 40, hand: "relaxed" } }).armR, full({ armR: { at: [-1.3, 0.62, 0.6], turn: 62, hand: "open" } }).armR, wide);
      use("mic", { parent: left, x: 0.06, y: 0.2, z: 0.12, turn: -96, size: 1.05 });
      // The sound goes out to the side, one wave behind the other
      for (let i = 0; i < 3; i++) {
        const heard = clamp((loud - 0.1 - i * 0.14) * 4);
        use("ringing", { x: 0.42 + 0.24 * i + 0.03 * shape, y: 1.86 + 0.03 * i, z: 0.9, size: (0.62 + 0.36 * i) * heard, turn: 4 });
      }
      return {
        ...full({ armL: mic, armR: free, blush: 1.2 }),
        mouth: loud > 0.12 ? mouthOf("sing", { w: 0.1 + 0.06 * loud * shape, down: 0.05 + 0.17 * loud * shape, up: 0.03 + 0.03 * loud }) : mouthOf("smile", {}),
        eyes: wide > 0.5 ? "arc" : "open",
        eyeR: wide > 0.5 ? "arc" : "open",
        brow: 0.3 + 0.8 * loud,
        browR: 0.3 + 0.8 * loud,
        lid: blink(t, 2.2),
        lidR: blink(t, 2.2),
        yaw: 24,
        up: 0.03 * loud,
        tall: 1 + 0.03 * loud,
        headYaw: 16,
        headRoll: -4 + 9 * wide * Math.sin((t - 1) * 5),
        headPitch: -5 * loud,
        headY: 0.03 * loud,
        earL: 14 * loud,
        earR: 14 * loud,
        tail: 28 * swing(t, 0.8),
      };
    },
  },

  /** Waters a thirsty little tree, which stands up again */
  water: {
    length: 3,
    pose: (t, use, { left }) => {
      const pour = rise(t, 0.35, 0.65) * (1 - rise(t, 1.75, 2.0));
      const life = keys(t, [0, 0], [0.75, 0], [1.6, 1, "back"], [2.35, 1], [3, 0]);
      const joy = rise(t, 1.5, 1.7) * (1 - rise(t, 2.4, 2.7));
      const plant = use("sapling", { x: -1.52, y: 0, z: 0.72, size: 0.92 });
      plant.userData.grow(0.32 + 0.5 * life, (1 - life) * -0.34 + 0.03 * swing(t, 1) * life, (1 - life) * 62);
      const holds = { at: [-0.62 - 0.1 * pour, 1.12 + 0.12 * pour, 0.95], turn: 74 + 20 * pour, twist: 0, hand: "grip", bow: 1.08, out: [0.95, -0.35, 0.3] };
      use("can", { x: -0.9 + 0.02 * swing(t, 0.5) * pour, y: 1.62 + 0.16 * pour, z: 0.98, turn: 3 + 33 * pour, size: 0.86 });
      if (pour > 0.5)
        for (let i = 0; i < 12; i++) {
          const k = cycle(t, 0.42, i / 12);
          use("tear", { x: -1.45 - 0.14 * k + 0.035 * ((i % 3) - 1), y: 1.42 - 0.95 * k * k - 0.12 * k, z: 0.98 - 0.1 * k, size: 0.62 * clamp(k * 8), turn: -14 + 10 * k });
        }
      for (let i = 0; i < 3; i++) use("glint", { x: -1.52 + [-0.42, 0.4, 0.02][i], y: [1.05, 0.95, 1.62][i], z: 0.9, size: 0.75 * bump(t, 1.55 + i * 0.13, 2.25 + i * 0.13), turn: 50 * t });
      return {
        ...full({ armL: holds, armR: joy > 0.5 ? { at: [-1.1, 0.9, 0.5], turn: 24, hand: "open" } : HANG, blush: 1 + 0.4 * joy }),
        x: 0.5,
        mouth: joy > 0.5 ? mouthOf("grin", {}) : pour > 0.3 ? mouthOf("smile", {}) : mouthOf("pout", {}),
        eyes: joy > 0.5 ? "arc" : "open",
        eyeR: joy > 0.5 ? "arc" : "open",
        gazeX: -0.75,
        gazeY: -0.6,
        brow: 0.3 + 0.6 * joy,
        browR: 0.3 + 0.6 * joy,
        browTilt: -16 * (1 - rise(t, 0.6, 1.2) + rise(t, 2.6, 3)),
        lid: blink(t, 0.4),
        lidR: blink(t, 0.4),
        yaw: -18,
        roll: 4 * pour,
        up: 0.03 * joy,
        tall: 1 + 0.03 * joy,
        headYaw: -14,
        headPitch: 7 - 7 * joy,
        headRoll: 6 * pour - 4 * joy,
        earL: -14 + 30 * joy,
        earR: -14 + 30 * joy,
        tail: 14 * swing(t, 1) + 26 * joy * swing(t, 0.4),
      };
    },
  },

  /** Holds up a golden cup */
  trophy: {
    length: 1.6,
    pose: (t, use, { torso, isParty }) => {
      const s = cycle(t, 0.8);
      const air = fly(s, 0.22, 0.8, 0.2);
      const squash = keys(s, [0, 0.95], [0.15, 0.88, "out"], [0.28, 1.05, "out"], [0.6, 1.02], [0.88, 0.9, "out"], [1, 0.95]);
      const push = keys(s, [0, 0], [0.18, -0.04], [0.4, 0.07, "back"], [0.8, 0.03], [1, 0]);
      const side = swing(t, 1.6);
      // The arms go around the head, and the hands hold the cup above the cap
      const high = { at: [-0.43, 3.1 + push, 0.12], turn: -48, twist: -20, hand: "flat", bow: 3.5, out: [1, 0.4, 0.15] };
      const y = 0.5 + 0.93 * (2.98 + push);
      use("cup", { parent: torso, y: 3.45 + push, z: 0.14, turn: 3 * side, yaw: 14 * side, size: 1.12 });
      for (let i = 0; i < 5; i++) {
        const k = cycle(t, 0.8, i / 5);
        const angle = -0.35 + (i / 4) * (Math.PI + 0.7);
        use("glint", { x: 0.06 + Math.cos(angle) * (0.75 + 0.35 * k), y: air + y + 0.5 + Math.sin(angle) * (0.42 + 0.25 * k), z: 0.3, size: 0.95 * bump(k, 0, 0.8), turn: 40 * k });
      }
      if (isParty)
        for (let i = 0; i < 14; i++) {
          const k = cycle(t, 1.6, (i * 0.618) % 1);
          const x = (((i * 0.7548) % 1) - 0.5) * 3.9;
          use("confetti", { kind: i % 4, x: x + 0.12 * Math.sin(k * TAU + i), y: 4.5 - k * 4.5, z: (i % 3) * 0.5 - 1.0, turn: i * 50 + k * 360 * (i % 2 ? 1 : -1), pitch: k * 720 + i * 40, size: 1.05 * clamp(k * 8) * clamp((1 - k) * 8) });
        }
      return {
        ...full({ armL: high, armR: high, eyes: "arc", mouth: "laugh", brow: 0.9, blush: 1.3 }),
        y: air,
        squash,
        yaw: 8 + 8 * side,
        headYaw: 4 + 8 * side,
        headRoll: 5 * side,
        headY: -0.06,
        roll: -2 * side,
        earL: 16 * Math.sin(s * Math.PI),
        earR: 16 * Math.sin(s * Math.PI),
        tail: 40 * swing(t, 0.4),
      };
    },
  },

  /** Has finished school: throws up the hat and catches it with its head */
  grad: {
    length: 2.4,
    pose: (t, use, { head, right, isParty }) => {
      const up = fly(t, 0.3, 1.36, 1.35);
      const isOff = t > 0.3 && t < 1.36;
      const jump = fly(t, 0.26, 0.74, 0.3) + fly(t, 1.52, 1.92, 0.16);
      const squash = keys(t, [0, 1], [0.2, 0.87, "out"], [0.32, 1.09, "out"], [0.6, 1.02], [0.78, 0.9, "out"], [0.95, 1.02], [1.3, 1], [1.42, 0.88, "out"], [1.56, 1.05, "out"], [1.96, 0.93, "out"], [2.15, 1.01], [2.4, 1]);
      if (isOff) use("gradcap", { x: 0.05, y: 3.02 + up, z: 0.05, yaw: 40 + (t - 0.3) * 330, pitch: 18 * Math.sin((t - 0.3) * 6), turn: 14 * Math.sin((t - 0.3) * 5), size: 1.3 });
      else use("gradcap", { parent: head, y: 0.42 + 0.04 * bump(t, 1.36, 1.6), z: -0.06, yaw: -14, pitch: -7, size: 1.06 });
      const roll = { at: [-1.16, 1.22, 0.55], turn: 26, twist: -10, hand: "grip", bow: 1.05 };
      const wide = { at: [-1.25, 1.5, 0.4], turn: 24, hand: "open" };
      const p = poses(
        t,
        [0, { armL: "hip", armR: roll, mouth: "grin" }],
        [0.18, { armL: { at: [-0.86, 1.2, 0.5], turn: 20, hand: "open" }, armR: moveArm(roll, 0.12, -0.2), up: -0.05, headPitch: 6, headY: -0.05, mouth: "smile" }, "out"],
        [0.36, { armL: { at: [-0.95, 2.3, 0.3], turn: 4, hand: "open" }, armR: roll, mouth: "laugh", headPitch: -12, gazeY: 0.9, brow: 1 }, "out"],
        [1.22, { armL: wide, armR: roll, mouth: "laugh", headPitch: -14, gazeY: 1, brow: 1 }],
        [1.4, { armL: wide, armR: roll, mouth: "oh", headPitch: 2, headY: -0.09, up: -0.04, brow: 0.6 }, "out"],
        [1.62, { armL: "hip", armR: moveArm(roll, 0, 0.12), mouth: "laugh", brow: 0.8, headY: 0.03 }, "back"],
        [2.4, { armL: "hip", armR: roll, mouth: "grin" }]
      );
      use("diploma", { parent: right, y: 0.24, z: 0.13, turn: 62, size: 1.12 });
      if (isParty)
        for (let i = 0; i < 12; i++) {
          const k = cycle(t, 2.4, (i * 0.618) % 1);
          const x = (((i * 0.7548) % 1) - 0.5) * 3.9;
          use("confetti", { kind: i % 4, x: x + 0.12 * Math.sin(k * TAU + i), y: 4.5 - k * 4.5, z: (i % 3) * 0.5 - 1.0, turn: i * 50 + k * 360 * (i % 2 ? 1 : -1), pitch: k * 720 + i * 40, size: 1.05 * clamp(k * 8) * clamp((1 - k) * 8) });
        }
      const isGlad = t > 1.5 && t < 2.2;
      return {
        ...p,
        eyes: isGlad ? "arc" : "open",
        eyeR: isGlad ? "arc" : "open",
        lid: Math.max(blink(t, 0.16), blink(t, 1.42)),
        lidR: Math.max(blink(t, 0.16), blink(t, 1.42)),
        hasCap: 0,
        hasCurls: isOff ? 1 : 0,
        blush: 1.2,
        y: jump,
        squash,
        yaw: 16,
        headYaw: 10,
        earL: 14 * bump(t, 0.3, 1.3) - 16 * bump(t, 1.34, 1.6),
        earR: 14 * bump(t, 0.3, 1.3) - 16 * bump(t, 1.34, 1.6),
        tail: 34 * swing(t, 0.6),
      };
    },
  },

  /** Opens a present, and cannot believe what it sees */
  gift: {
    length: 3,
    pose: (t, use) => {
      const rattle = bump(t, 0.15, 0.8) * Math.sin(t * TAU * 6);
      const open = keys(t, [0, 0], [0.82, 0], [0.92, -0.06], [1.12, 1, "back"], [2.3, 1], [2.62, 0, "in"], [3, 0]);
      const wow = rise(t, 0.98, 1.14) * (1 - rise(t, 2.3, 2.5));
      const hop = bump(t, 0.9, 1.2) * 0.06 - bump(t, 2.6, 2.74) * 0.03;
      const box = use("gift", { x: 0.06 + 0.02 * rattle, y: 0.36 + hop, z: 1.35, turn: 4 * rattle, yaw: 18, size: 1.08 });
      box.userData.open(open);
      // What comes out of it
      for (let i = 0; i < 12; i++) {
        const k = clamp((t - 0.98 - (i % 4) * 0.045) / 1.35);
        if (k <= 0 || k >= 1) continue;
        const side = i % 2 ? 1 : -1;
        const angle = (0.16 + (0.62 * Math.floor(i / 2)) / 5) * Math.PI * 0.62;
        const far = 1 - (1 - k) ** 2.4;
        const name = ["star", "heart", "glint", "confetti", "star", "glint"][i % 6];
        use(name, { x: 0.06 + side * Math.cos(angle) * 1.85 * far, y: 1.0 + Math.sin(angle) * 2.75 * far - 0.55 * k * k, z: 1.2 - 1.9 * clamp(k * 2.4), size: (name === "confetti" ? 1.2 : 1.05) * clamp(k * 7) * clamp((1 - k) * 4), turn: 150 * k * side });
      }
      const holds = { at: [-0.62, 0.56 + 0.02 * rattle, 1.05], turn: 60, twist: 40, hand: "flat", bow: 1.08, out: [0.95, -0.35, 0.35] };
      const cheeks = { at: [-1.2, 1.32, 0.6], turn: 14, twist: 0, hand: "open", bow: 1.08 };
      const arm = mix(full({ armL: holds }).armL, full({ armL: cheeks }).armL, wow);
      arm.turn += 8 * wow * Math.sin(t * TAU * 4);
      return {
        ...full({ armL: arm, armR: arm, blush: 1 + 0.5 * wow, mouth: wow > 0.5 ? "laugh" : t > 0.78 && t < 1 ? "oh" : "smile" }),
        eyes: wow > 0.5 ? "star" : "open",
        eyeR: wow > 0.5 ? "star" : "open",
        pupil: wow > 0.5 ? 1.02 + 0.1 * Math.sin(t * TAU * 2.5) : 1,
        gazeY: -0.7 * (1 - wow),
        gazeX: 0.1 * (1 - wow),
        brow: 0.4 + 0.8 * wow,
        browR: 0.4 + 0.8 * wow,
        lid: Math.max(blink(t, 0.5), blink(t, 2.42)),
        lidR: Math.max(blink(t, 0.5), blink(t, 2.42)),
        up: 0.05 * wow - 0.03 * bump(t, 0.8, 1.0),
        tall: 1 + 0.05 * wow - 0.05 * bump(t, 0.8, 1.0),
        yaw: 14,
        headYaw: 8,
        headPitch: 11 * (1 - wow) - 5 * wow,
        headRoll: (1 - wow) * 5 * swing(t, 1.5) + 5 * wow * Math.sin(t * TAU * 1.2),
        headY: 0.07 * wow - 0.04 * (1 - wow),
        earL: 26 * wow,
        earR: 26 * wow,
        tail: 20 * swing(t, 1) + 30 * wow * swing(t, 0.4),
      };
    },
  },

  /** Holds the flame of the streak, and is proud of it */
  streak: {
    length: 2,
    pose: (t, use) => {
      const beat = Math.sin(cycle(t, 1) * Math.PI);
      const wave = swing(t, 2);
      const holds = { at: [-1.02, 1.16 + 0.05 * beat, 0.72], turn: 96, twist: 175, lean: 40, hand: { curl: 0.12, spread: 16, thumb: 60 }, bow: 1.06 };
      const flame = use("flame", { x: -1.1, y: 2.27 + 0.05 * beat, z: 0.95, turn: 3 * wave, size: 0.98 + 0.08 * beat });
      flame.userData.form(cycle(t, 1), 1.1);
      float(t, 1, [[-1.5, 2.9, 0], [-0.95, 3.0, 0.35], [-1.25, 3.1, 0.7]], (i, x, y, k, size) => use("glint", { x: x + 0.06 * Math.sin(k * TAU + i), y: y + 0.8 * k, z: 0.9, size: 0.5 * size, turn: 60 * k }));
      const isGlad = t > 1.05 && t < 1.8;
      return {
        ...full({ armL: holds, armR: "hip", mouth: "grin", blush: 1.4 }),
        eyes: isGlad ? "arc" : "open",
        eyeR: isGlad ? "arc" : "open",
        gazeX: -0.6 * (1 - rise(t, 0.7, 0.9) + rise(t, 1.8, 2)),
        gazeY: 0.35 * (1 - rise(t, 0.7, 0.9) + rise(t, 1.8, 2)),
        lid: blink(t, 0.78),
        lidR: blink(t, 0.78),
        brow: 0.5 + 0.4 * beat,
        browR: 0.5 + 0.4 * beat,
        up: 0.03 * beat,
        tall: 1 + 0.025 * beat,
        yaw: 18 + 3 * wave,
        roll: -3,
        headYaw: 6 + 8 * rise(t, 0.7, 0.95) * (1 - rise(t, 1.75, 2)),
        headRoll: -5 + 6 * wave,
        headY: 0.02 * beat,
        earL: 12 * beat,
        earR: 12 * beat,
        tail: 32 * swing(t, 0.5),
      };
    },
  },

  /** Lifts weights. Practice makes strong */
  strong: {
    length: 2.4,
    pose: (t, use, { torso }) => {
      const lift = keys(t, [0, 0], [0.3, -0.12], [0.75, 1, "back"], [1.65, 1], [2.05, 0], [2.4, 0]);
      const hold = rise(t, 0.7, 0.8) * (1 - rise(t, 1.6, 1.75));
      const strain = Math.max(bump(t, 0.25, 0.8), 0.6 * hold);
      const shiver = strain * swing(t, 0.1);
      const y = 1.12 + 1.42 * lift;
      const arm = { at: [-0.84, y, 0.62 - 0.12 * lift], turn: -4, twist: 0, hand: "fist", bow: 1.0, out: [1, -0.1 + 0.4 * lift, 0.1] };
      use("barbell", { parent: torso, x: 0.01 * shiver, y: y + 0.17, z: 0.76 - 0.12 * lift, turn: 2.2 * shiver + 2 * swing(t, 0.8) * hold, size: 0.98 });
      for (const side of [-1, 1])
        for (let i = 0; i < 2; i++) {
          const k = clamp((t - 0.55 - i * 0.3 - (side > 0 ? 0.12 : 0)) / 0.6);
          if (k > 0 && k < 1) use("tear", { x: side * (0.75 + 0.55 * k) + 0.06, y: 2.75 + 0.55 * k - 1.0 * k * k, z: 0.55, size: 0.8 * clamp(k * 6) * clamp((1 - k) * 4), turn: (Math.atan2(side * 0.55, -(0.55 - 2 * k)) * 180) / Math.PI });
        }
      const isProud = t > 1.0 && t < 1.62;
      const knees = keys(t, [0, 0], [0.3, 1], [0.62, 0, "out"], [2.0, 0], [2.18, 0.5], [2.4, 0]);
      return {
        ...full({ armL: arm, armR: arm, blush: 1.4 }),
        mouth: isProud ? mouthOf("grin", {}) : strain > 0.15 ? mouthOf("grit", {}) : mouthOf("smile", {}),
        eyeR: isProud ? "arc" : "open",
        eyes: isProud ? "arc" : "open",
        lid: Math.max(0.28 * strain * (isProud ? 0 : 1), blink(t, 2.1)),
        lidR: Math.max(0.28 * strain * (isProud ? 0 : 1), blink(t, 2.1)),
        slant: 0.3 * strain * (isProud ? 0 : 1),
        browTilt: isProud ? 0 : 18 * strain,
        brow: isProud ? 0.7 : -0.2 * strain + 0.2,
        browR: isProud ? 0.7 : -0.2 * strain + 0.2,
        red: 0.16 * strain,
        up: -0.13 * knees + 0.03 * lift,
        tall: 1 - 0.06 * knees + 0.03 * lift,
        side: 0.01 * shiver,
        yaw: 8,
        headYaw: 5,
        headPitch: -4 * lift,
        headRoll: 3 * swing(t, 0.8) * hold,
        headX: 0.012 * shiver,
        earL: -18 * strain + 14 * hold,
        earR: -18 * strain + 14 * hold,
        footL: { x: 0.1, y: 0, z: 0, yaw: 22, pitch: 0, roll: 0 },
        footR: { x: 0.1, y: 0, z: 0, yaw: 22, pitch: 0, roll: 0 },
      };
    },
  },
};

const NOTHING = { position: {}, rotation: {}, scale: {}, userData: new Proxy({}, { get: () => () => {} }) };
const STEPS = 120; // of the calculation, for each second

/**
 * The bell and the ears hang loosely: they swing after the body like on springs.
 * Goes round three times, so that the end fits the start.
 */
function letSwing(move, context) {
  const count = Math.round(move.length * STEPS);
  const poses_ = Array.from({ length: count }, (_, i) => move.pose(i / STEPS, () => NOTHING, { ...context, frame: Math.floor((i / STEPS) * 30) }));
  const lean = (p, high) => p.x + p.side - Math.sin(((p.roll + p.tip) * Math.PI) / 180) * high;
  const chest = poses_.map((p) => [lean(p, 1), p.y + p.up + (p.tall * p.squash - 1) * 1, p.front + Math.sin((p.pitch * Math.PI) / 180), p.yaw + p.spin]);
  const head = poses_.map((p) => [lean(p, 1.8) + p.headX, p.y + p.up + p.headY + (p.tall * p.squash - 1) * 2]);
  const push = (list, i, axis) => {
    const at = (n) => list[((n % count) + count) % count][axis];
    const jump = axis === 3 && Math.abs(at(i + 9) - at(i - 9)) > 180; // a whole turn ends here
    return jump ? 0 : ((at(i + 9) - 2 * at(i) + at(i - 9)) * STEPS * STEPS) / 81;
  };
  /** Follows its target like a weight on a spring */
  const spring = (rate, loose) => {
    let [value, speed] = [0, 0];
    const [stiff, slow] = [(TAU * rate) ** 2, 2 * loose * TAU * rate];
    return (force, target = 0) => {
      speed += (stiff * (target - value) - slow * speed + force) / STEPS;
      value += speed / STEPS;
      return value;
    };
  };
  const [side, front, ear, tuft] = [spring(2.2, 0.11), spring(2.4, 0.2), spring(3.4, 0.22), spring(3.8, 0.16)];
  const result = [];
  for (let i = 0; i < count * 3; i++) {
    const n = i % count;
    const p = poses_[n];
    const [x, y, z] = [0, 1, 2].map((axis) => clamp(push(chest, i, axis), -30, 30));
    const [hx, hy] = [0, 1].map((axis) => clamp(push(head, i, axis), -30, 30));
    const now = [side(x * 260 + clamp(push(chest, i, 3), -900, 900) * 1.1, -p.roll - p.tip), front(z * 160 - Math.abs(y) * 130, -p.pitch), ear(-hy * 190), tuft(hx * 170)];
    if (i >= count * 2) result.push([clamp(now[0], -62, 62), clamp(now[1], -58, 6), clamp(now[2], -46, 46), clamp(now[3], -26, 26)]);
  }
  return result;
}

export function prepare(bota) {
  const props = createProps(bota.scene);
  const context = { torso: bota.torso, head: bota.head, whole: bota.whole, left: bota.hands[0], right: bota.hands[1] };
  return Object.fromEntries(
    Object.entries(MOVES).map(([name, move]) => {
      let loose;
      const show = (time, options = {}) => {
        const t = cycle(time, move.length) * move.length;
        const more = { ...context, isParty: true, ...options, frame: Math.round(t * 30) };
        loose ??= letSwing(move, more);
        props.clear();
        const p = move.pose(t, props.use, more);
        const [bell, bellFront, ear, tuft] = loose[Math.min(loose.length - 1, Math.floor(t * STEPS))];
        bota.set({ ...p, bell: p.bell + bell, bellFront: p.bellFront + bellFront, earL: p.earL + ear, earR: p.earR + ear, tuft: p.tuft + tuft });
      };
      return [name, { length: move.length, show }];
    })
  );
}
