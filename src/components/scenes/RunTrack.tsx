"use client";

import { useRef } from "react";
import LogoRig, { mixRig, POSTURE, REST, runRig, type LogoRigHandle, type Rig } from "@/components/brand/LogoRig";
import { CLOVER } from "@/components/scenes/clover";
import { clamp, mix, useScene } from "@/lib/scene";

const AT = [6, 17, 27, 39, 52, 61, 74, 85, 94]; // where the clovers grow, % across

/**
 * The runner crosses the foot of the section as you scroll, bending the
 * clovers it passes, and waves when you stop.
 */
export default function RunTrack() {
  const root = useRef<HTMLDivElement>(null);
  const fig = useRef<LogoRigHandle>(null);

  useScene(root, (el) => {
    const runner = el.querySelector<HTMLElement>("[data-runner]")!;
    const clovers = [...el.querySelectorAll<HTMLElement>("[data-clover]")];
    let x: number | null = null;
    let phase = REST;
    let body: Rig = runRig(REST);
    return {
      tick: (now, dt) => {
        const w = el.offsetWidth;
        const goal = mix(-0.2, 0.62, clamp((window.innerHeight - el.getBoundingClientRect().top) / (window.innerHeight * 0.9))) * w;
        x ??= goal;
        const dx = (goal - x) * Math.min(1, dt * 0.006);
        x += dx;
        phase += dx / (runner.offsetWidth * 1.55);
        const speed = clamp((Math.abs(dx) / dt) * 3.2);
        body = mixRig(body, speed > 0.05 ? runRig(phase, 1) : POSTURE.wave(now / 1000), 0.16);
        fig.current?.apply(body);
        runner.style.transform = `translateX(${x.toFixed(1)}px)`;
        const mid = x + runner.offsetWidth / 2;
        clovers.forEach((c, i) => {
          const d = (c.offsetLeft - mid) / 110;
          c.style.transform = `rotate(${(Math.exp(-d * d) * Math.sign(d || 1) * 34 + Math.sin(now / 900 + i) * 3).toFixed(2)}deg)`;
        });
      },
    };
  });

  return (
    <div ref={root} className="g-track" aria-hidden="true">
      {AT.map((x, i) => (
        <span key={x} data-clover="" className="g-clover" style={{ left: `${x}%`, height: `${14 + ((i * 37) % 22)}%` }}>
          <svg viewBox="0 0 100 220">
            <path d={CLOVER} fill="currentColor" />
            <path d="M50 60C54 120 46 170 50 220" fill="none" stroke="currentColor" strokeWidth="7" />
          </svg>
        </span>
      ))}
      <div data-runner="" className="g-track-runner">
        <LogoRig ref={fig} className="h-auto w-full" />
      </div>
    </div>
  );
}
