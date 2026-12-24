"use client";

import { useRef } from "react";
import { clamp, useScene } from "@/lib/scene";

const Lines = () => (
  <>
    Design <br className="sm:hidden" />
    and code, <br />
    one team.
  </>
);

/**
 * The same three lines, designed on one side and built on the other. The
 * divider follows the pointer (or a finger), and wipes across as it arrives.
 */
export default function Split() {
  const root = useRef<HTMLElement>(null);
  useScene(root, (el) => {
    let x = 0.96;
    let goal: number | null = null;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || e.pressure) goal = clamp((e.clientX - el.getBoundingClientRect().left) / el.offsetWidth, 0.02, 0.98);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    return {
      tick: () => {
        const r = el.getBoundingClientRect();
        const arrive = clamp((window.innerHeight - r.top) / (window.innerHeight + r.height * 0.2));
        x += ((goal ?? 0.98 - 0.48 * arrive) - x) * 0.07;
        el.style.setProperty("--x", `${(x * 100).toFixed(2)}%`);
      },
      kill: () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerdown", move);
        el.style.removeProperty("--x");
      },
    };
  });
  return (
    <section ref={root} className="g-split" aria-label="Design and code, one team">
      <div className="g-split-side g-split-design" aria-hidden="true">
        <div className="g-grid12">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <p>
          <Lines />
          <span className="g-frame">
            <u />
            <u />
            <u />
            <u />
          </span>
        </p>
      </div>
      <div className="g-split-side g-split-code" aria-hidden="true">
        <p>
          <small>&lt;h1&gt;</small>
          <Lines />
          <small>&lt;/h1&gt;</small>
        </p>
      </div>
      <div className="g-split-bar" aria-hidden="true" />
    </section>
  );
}
