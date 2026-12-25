import { RUNNER_D } from "./runnerPath";

/**
 * The runner's outline, made bendable.
 *
 * The drawn logo is cut into four closed outlines that overlap inside the
 * body (torso with the clover arm, head with the curled arm, and a whole leg
 * each), and every point knows how much of each joint's turn it follows. Near a
 * joint that share eases from 0 to 1, so the outline sweeps round the joint in
 * an arc: knees, ankles, neck and shoulders stay round at any angle, with no
 * seams to open.
 */

type P = readonly [number, number];
type Shape = { n: number; x: Float64Array; y: Float64Array; w: Float64Array[]; soft: Float64Array[] };
export type Turn = { at: P; deg: number };

// the subpaths of RUNNER_D, in the order they're drawn
const SUB = RUNNER_D.split(/(?=M)/);
export const SHADOW_D = SUB[0];
export const BODY_D = SUB[1];
export const HEAD_D = SUB[2];
/** Pen nib (with its hole) and clover: what the hand holds. */
export const HELD_D = SUB.slice(3).join("");

export const JOINT = {
  backHip: [284, 505],
  backKnee: [187, 571],
  backAnkle: [91, 562],
  frontHip: [322, 494],
  frontKnee: [434, 522],
  frontAnkle: [487, 608],
  shoulderBack: [318, 371],
  shoulderFront: [380, 383],
  neck: [350, 344],
} as const satisfies Record<string, P>;

/** A drawn outline as points: close together on tight curves, further apart on long ones. */
function sample(d: string): P[] {
  const nums = (d.match(/-?[\d.]+/g) ?? []).map(Number);
  const out: P[] = [];
  for (let i = 2; i + 5 < nums.length; i += 6) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = nums.slice(i - 2, i + 6);
    const len = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2);
    const n = Math.max(2, Math.ceil(len / 5));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const u = 1 - t;
      const b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      out.push([b[0] * x0 + b[1] * x1 + b[2] * x2 + b[3] * x3, b[0] * y0 + b[1] * y1 + b[2] * y2 + b[3] * y3]);
    }
  }
  return out;
}

const near = (pts: P[], [x, y]: P) => {
  let best = 0;
  pts.forEach((p, i) => {
    if (Math.hypot(p[0] - x, p[1] - y) < Math.hypot(pts[best][0] - x, pts[best][1] - y)) best = i;
  });
  return best;
};

/** The outline from the point nearest a round to the point nearest b. */
function run(pts: P[], a: P, b: P): P[] {
  const i = near(pts, a);
  const j = near(pts, b);
  return i <= j ? pts.slice(i, j + 1) : [...pts.slice(i), ...pts.slice(0, j + 1)];
}

/** The arc of a circle from a to b, turning clockwise on screen: the hidden round end of a limb. */
function cap(c: P, a: P, b: P): P[] {
  const a0 = Math.atan2(a[1] - c[1], a[0] - c[0]);
  let a1 = Math.atan2(b[1] - c[1], b[0] - c[0]);
  while (a1 <= a0) a1 += 2 * Math.PI;
  const r0 = Math.hypot(a[0] - c[0], a[1] - c[1]);
  const r1 = Math.hypot(b[0] - c[0], b[1] - c[1]);
  const n = 12;
  return Array.from({ length: n - 1 }, (_, k) => {
    const t = (k + 1) / n;
    const r = r0 + (r1 - r0) * t;
    return [c[0] + r * Math.cos(a0 + (a1 - a0) * t), c[1] + r * Math.sin(a0 + (a1 - a0) * t)] as const;
  });
}

const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** How far past a joint's bend the outline may relax. */
const RELAX = 25;
/** The hips keep their bulk: they hide the tops of the legs. */
const GIVE = 0.15;
/** Rounds of relaxing: more is smoother. */
const ROUNDS = 60;

/**
 * A closed shape with one weight list per joint. `up` and `down` are where a
 * weight rises to 1 and falls back to 0 along the outline: [middle, half-length].
 */
type Ramp = { up: [P, number]; down: [P, number]; give?: number };
function shape(pts: P[], ramps: Ramp[]): Shape {
  const along = [0];
  for (let i = 1; i < pts.length; i++) along.push(along[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const w = ramps.map(({ up, down }) => {
    const u = along[near(pts, up[0])];
    const v = along[near(pts, down[0])];
    const rise = (s: number) => ease((s - u + up[1]) / (2 * up[1]));
    const fall = (s: number) => ease((v + down[1] - s) / (2 * down[1]));
    // a stretch that runs over the outline's start is on at both ends
    return Float64Array.from(along, (s) => (u < v ? rise(s) * fall(s) : Math.max(rise(s), fall(s))));
  });
  const total = along[along.length - 1];
  const soft = ramps.map(({ up, down, give = 1 }) =>
    Float64Array.from(along, (s) =>
      give * Math.max(
        ...[up, down].map(([p, half]) => {
          const d = Math.abs(s - along[near(pts, p)]);
          return ease((half + RELAX - Math.min(d, total - d)) / RELAX);
        }),
      ),
    ),
  );
  return { n: pts.length, x: Float64Array.from(pts, (p) => p[0]), y: Float64Array.from(pts, (p) => p[1]), w, soft };
}

function build() {
  const body = sample(BODY_D);
  const head = sample(HEAD_D);

  // points on a hip's disc, square to its thigh: where the hidden round end starts and stops
  const f0: P = [326, 476];
  const f1: P = [318, 511];
  const b0: P = [287, 527];
  const b1: P = [257, 483];

  return {
    /** joints, in turning order: ankle, knee, hip (the hip turns everything) */
    frontLeg: shape(
      [f0, ...run(body, [374.6, 471.1], [333, 517.6]), f1, ...cap(JOINT.frontHip, f1, f0)],
      [
        { up: [[515.5, 583.4], 14], down: [[459.3, 622.8], 22] },
        { up: [[475.1, 496.9], 44], down: [[412.7, 552.1], 40] },
      ],
    ),
    backLeg: shape(
      [b0, ...run(body, [273, 556.4], [225.3, 507.4]), b1, ...cap(JOINT.backHip, b1, b0)],
      [
        { up: [[83.7, 585], 18], down: [[88.2, 526.7], 24] },
        { up: [[206.5, 601.9], 40], down: [[170.4, 538.7], 40] },
      ],
    ),
    /**
     * Everything between the limbs: from the belly down over the front thigh,
     * back along the underside, over the back thigh and up to the shoulder and
     * arm. It reaches halfway down both thighs and stretches with them, so the
     * hips have no seam. Turns: the arm, front hip, back hip, then the lean.
     */
    torso: shape(
      [...run(body, [363.1, 446.3], [408.1, 478.5]), ...run(body, [385.6, 529.8], [239, 574.6]), ...run(body, [203.6, 526.6], [365.8, 442.3])],
      [
        { up: [[388, 360], 26], down: [[394, 408], 12] },
        { up: [[335.4, 478.7], 16], down: [[322, 516.8], 30], give: GIVE },
        { up: [[290.7, 541.4], 30], down: [[244.9, 477.2], 34], give: GIVE },
        { up: [[244.9, 477.2], 34], down: [[335.4, 478.7], 16], give: GIVE },
      ],
    ),
    /** the head's turn, then the curled arm's */
    head: shape(rotateTo(head, [345, 372]), [
      { up: [[318, 330], 12], down: [[374, 340], 22] },
      { up: [[318, 393], 24], down: [[300, 346], 16] },
    ]),
  };
}

/** Start the closed outline at the point nearest p. */
function rotateTo(pts: P[], p: P): P[] {
  const i = near(pts, p);
  return [...pts.slice(i), ...pts.slice(0, i)];
}

let shapes: ReturnType<typeof build> | null = null;
export type Part = keyof ReturnType<typeof build>;

const f = (v: number) => Math.round(v * 10) / 10;

/** Lets each point drift towards the middle of its neighbours, by its own share. */
function relax(X: number[], Y: number[], slack: Float64Array, n: number) {
  for (let r = 0; r < ROUNDS; r++) {
    const x0 = X[0];
    const y0 = Y[0];
    let ax = X[n - 1];
    let ay = Y[n - 1];
    for (let i = 0; i < n; i++) {
      const cx = X[i];
      const cy = Y[i];
      const k = slack[i];
      if (k) {
        const bx = i + 1 < n ? X[i + 1] : x0;
        const by = i + 1 < n ? Y[i + 1] : y0;
        X[i] = cx + k * ((ax + bx) / 2 - cx);
        Y[i] = cy + k * ((ay + by) / 2 - cy);
      }
      ax = cx;
      ay = cy;
    }
  }
}

/** A part's outline with its joints turned (degrees, clockwise), innermost joint first. `whole` turns all of it, last. */
export function bend(part: Part, turns: Turn[], whole?: Turn): string {
  shapes ??= build();
  const { n, x, y, w, soft } = shapes[part];
  const X = new Array<number>(n);
  const Y = new Array<number>(n);
  const rad = turns.map((t) => (t.deg * Math.PI) / 180);
  // The drawn curves suit the drawn pose: straighten a knee and they'd ripple.
  // So near a turned joint the outline is let go slack, more the further it's turned.
  const slack = new Float64Array(n);
  turns.forEach((t, j) => {
    const k = 0.5 * Math.min(1, Math.abs(t.deg) / 40);
    if (k > 0.01) for (let i = 0; i < n; i++) slack[i] = Math.max(slack[i], k * soft[j][i]);
  });
  const wc = whole ? Math.cos((whole.deg * Math.PI) / 180) : 1;
  const ws = whole ? Math.sin((whole.deg * Math.PI) / 180) : 0;
  for (let i = 0; i < n; i++) {
    let px = x[i];
    let py = y[i];
    for (let j = 0; j < turns.length; j++) {
      const k = w[j][i];
      if (!k || !rad[j]) continue;
      const c = Math.cos(rad[j] * k);
      const s = Math.sin(rad[j] * k);
      const [cx, cy] = turns[j].at;
      const dx = px - cx;
      const dy = py - cy;
      px = cx + dx * c - dy * s;
      py = cy + dx * s + dy * c;
    }
    X[i] = px;
    Y[i] = py;
  }
  if (turns.some((t) => Math.abs(t.deg) > 1)) relax(X, Y, slack, n);
  if (whole) {
    for (let i = 0; i < n; i++) {
      const dx = X[i] - whole.at[0];
      const dy = Y[i] - whole.at[1];
      X[i] = whole.at[0] + dx * wc - dy * ws;
      Y[i] = whole.at[1] + dx * ws + dy * wc;
    }
  }
  // one smooth curve through the middles of the sides
  let d = `M${f((X[n - 1] + X[0]) / 2)} ${f((Y[n - 1] + Y[0]) / 2)}`;
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    d += `Q${f(X[i])} ${f(Y[i])} ${f((X[i] + X[k]) / 2)} ${f((Y[i] + Y[k]) / 2)}`;
  }
  return `${d}Z`;
}
