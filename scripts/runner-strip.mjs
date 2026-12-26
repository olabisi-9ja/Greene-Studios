/**
 * Draws the runner's stride as a strip of still frames, side by side, for the
 * loading screen (src/components/brand/runnerStrip.ts). CSS steps through it,
 * so he runs from the first paint: no script, no waiting for one.
 * Run again after changing the logo or the run cycle: npm run runner:strip
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "typescript";

const FRAMES = 16;
const dir = mkdtempSync(join(tmpdir(), "strip-"));
for (const f of ["runnerPath.ts", "runnerShape.ts", "LogoRig.tsx"]) {
  const js = ts.transpileModule(readFileSync(`src/components/brand/${f}`, "utf8"), { compilerOptions: { module: "ESNext", target: "ES2022", jsx: "react-jsx" } }).outputText;
  writeFileSync(join(dir, f.replace(/\.tsx?$/, ".mjs")), js.replace(/from "(\.\/\w+)"/g, 'from "$1.mjs"').replace(/^import .*"react(\/jsx-runtime)?";$/gm, "").replace(/^const LogoRig = [\s\S]*/m, "export { outline };"));
}
writeFileSync(
  join(dir, "go.mjs"),
  `import { runRig, outline, REST } from "./LogoRig.mjs";
   import { SHADOW_D, HELD_D, JOINT } from "./runnerShape.mjs";
   const N = ${FRAMES}, W = 900;
   const P = [300, 500];
   const turn = (deg, [cx, cy]) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return ([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
   // each outline: its transforms worked in, then only the points that matter, on a whole-number grid
   const map = (d, fns) => d.split(/(?=M)/).filter(Boolean).map((sub) => {
     const cubic = sub.includes("C");
     const n = (sub.match(/-?[\\d.]+/g) ?? []).map(Number);
     let pts = [];
     if (cubic) for (let i = 2; i + 5 < n.length; i += 6) { const [a, b, c, e, f, g, h, j] = n.slice(i - 2, i + 6); for (let k = 0; k < 6; k++) { const t = k / 6, u = 1 - t; pts.push([u*u*u*a + 3*u*u*t*c + 3*u*t*t*f + t*t*t*h, u*u*u*b + 3*u*u*t*e + 3*u*t*t*g + t*t*t*j]); } }
     else for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i], n[i + 1]]);
     pts = pts.map((p) => fns.reduce((q, f) => f(q), p));
     const keep = (a) => { if (a.length < 3) return a; const [p, q] = [a[0], a.at(-1)]; const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let m = 0, at = 0; for (let i = 1; i < a.length - 1; i++) { const d = L === 1 ? Math.hypot(a[i][0] - p[0], a[i][1] - p[1]) : Math.abs((q[0] - p[0]) * (p[1] - a[i][1]) - (p[0] - a[i][0]) * (q[1] - p[1])) / L; if (d > m) { m = d; at = i; } } return m < 1.6 ? [p, q] : [...keep(a.slice(0, at + 1)).slice(0, -1), ...keep(a.slice(at))]; };
     const half = pts.length >> 1;
     pts = [...keep(pts.slice(0, half + 1)).slice(0, -1), ...keep([...pts.slice(half), pts[0]]).slice(0, -1)].map(([x, y]) => [Math.round(x), Math.round(y)]);
     let [px, py] = pts[0], out = "M" + px + " " + py + "l";
     let first = true;
     for (const [x, y] of pts.slice(1)) { const dx = x - px, dy = y - py; if (!dx && !dy) continue; out += (first || dx < 0 ? "" : " ") + dx + (dy < 0 ? "" : " ") + dy; px = x; py = y; first = false; }
     return out + "z";
   }).join("");
   const frames = [];
   for (let i = 0; i < N; i++) {
     const r = runRig(REST + i / N), o = outline(r), bob = ([x, y]) => [x, y + r.bob], at = ([x, y]) => [x + i * W + 100, y + 60];
     const lean = turn(r.lean, P);
     frames.push([
       map(SHADOW_D, [([x, y]) => [280 + (x - 280) * r.shadow, y], at]),
       map(o.backLeg, [bob, at]), map(o.frontLeg, [bob, at]), map(o.torso, [bob, at]), map(o.head, [lean, bob, at]),
     ].filter(Boolean).concat("H" + map(HELD_D, [turn(r.frontArm, JOINT.shoulderFront), lean, bob, at])));
   }
   process.stdout.write(JSON.stringify(frames));`,
);
const frames = JSON.parse(execFileSync(process.execPath, [join(dir, "go.mjs")], { encoding: "utf8", maxBuffer: 1e8 }));
rmSync(dir, { recursive: true });
const solid = frames.flatMap((f) => f.filter((d) => !d.startsWith("H")));
const held = frames.flatMap((f) => f.filter((d) => d.startsWith("H")).map((d) => d.slice(1)));
writeFileSync(
  "src/components/brand/runnerStrip.ts",
  `// Made by scripts/runner-strip.mjs: the runner's stride, ${FRAMES} frames side by side.
export const STRIP_FRAMES = ${FRAMES};
export const STRIP_VIEWBOX = "0 0 ${900 * FRAMES} 800";
/** bodies (they overlap, so filled whole), then what he holds (with the nib's hole) */
export const STRIP_BODY = "${solid.join("")}";
export const STRIP_HELD = "${held.join("")}";
`,
);
console.log(`runner strip: ${FRAMES} frames, ${Math.round((solid.join("").length + held.join("").length) / 1024)} KB`);
