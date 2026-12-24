import { CLOVER } from "@/components/scenes/clover";

/**
 * The theme switch as a clover: the next theme opens out of the button in the
 * shape of the studio's clover, turning as it grows until it fills the screen.
 *
 * Runs inside a View Transition, clipping the new page's snapshot.
 */

// the clover's outline around its own centre, one unit from middle to edge
const POINTS = CLOVER.slice(1, -1)
  .split("L")
  .map((p) => p.split(" ").map((v) => (Number(v) - 50) / 48));

function clover(x: number, y: number, r: number, turn: number) {
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  return `polygon(${POINTS.map(([u, v]) => `${(x + (u * c - v * s) * r).toFixed(1)}px ${(y + (u * s + v * c) * r).toFixed(1)}px`).join(",")})`;
}

const DURATION = 1100;

type ViewTransition = { ready: Promise<void>; finished: Promise<void> };
type DocWithVT = Document & { startViewTransition?: (cb: () => void) => ViewTransition };

/**
 * Switch the theme. `apply` must change it synchronously (wrap state updates
 * in flushSync). Falls back to a plain switch without the View Transitions
 * API or with animations off.
 */
export function sweepTheme(apply: () => void) {
  const doc = document as DocWithVT;
  const root = document.documentElement;
  // every colour transition on the page (hundreds of elements) would start at
  // once and be restyled each frame, starving the sweep; the theme changes in
  // one step underneath instead
  const still = () => root.classList.add("theme-switching");
  const settle = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));

  // a hidden page never renders, so a transition there would hold the switch
  // back until the tab is shown again
  if (!doc.startViewTransition || document.hidden || !root.classList.contains("motion")) {
    still();
    apply();
    settle();
    return;
  }

  const b = document.querySelector('[data-tour="theme"]')?.getBoundingClientRect();
  const x = b ? b.left + b.width / 2 : window.innerWidth / 2;
  const y = b ? b.top + b.height / 2 : 0;
  // big enough that the notches between the leaves clear the far corner too
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) / 0.33;

  const t = doc.startViewTransition(() => {
    still();
    apply();
  });
  // held at the end until the transition is over, then cancelled: left alive
  // it would apply to the next switch and jump it straight to the end
  let sweep: Animation | undefined;
  t.ready
    .then(() => {
      sweep = root.animate(
        { clipPath: [0, 0.02, 0.12, 0.4, 1].map((k, i) => clover(x, y, Math.max(1, reach * k), i * 0.35)) },
        { duration: DURATION, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards", pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {});
  t.finished
    .catch(() => {})
    .finally(() => {
      sweep?.cancel();
      settle();
    });
}
