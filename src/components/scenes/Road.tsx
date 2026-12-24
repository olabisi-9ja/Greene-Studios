"use client";

import { useRef } from "react";
import LogoRig, { mixRig, POSTURE, REST, runRig, type LogoRigHandle, type Rig } from "@/components/brand/LogoRig";
import { isPhone, mix, pinned, useScene } from "@/lib/scene";

/** The road to the studio: the years go by sideways as you scroll while the runner keeps pace, and stands when you stop. */
export default function Road({ title, steps }: { title: string; steps: { year: string; title: string; body: string }[] }) {
  const root = useRef<HTMLElement>(null);
  const fig = useRef<LogoRigHandle>(null);
  useScene(root, (el) => {
    const pin = el.querySelector<HTMLElement>("[data-pin]")!;
    const list = el.querySelector<HTMLElement>("ol")!;
    const runner = el.querySelector<HTMLElement>("[data-runner]")!;
    let x: number | null = null;
    let phase = REST;
    let body: Rig = runRig(REST);
    return {
      tick: (now, dt) => {
        const w = pin.offsetWidth;
        const far = (list.lastElementChild as HTMLElement).offsetLeft - w * (isPhone() ? 0 : 0.1);
        const goal = mix(w * 0.12, -far, pinned(el, pin));
        x ??= goal;
        const dx = (goal - x) * Math.min(1, dt * 0.007);
        x += dx;
        list.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
        phase -= dx / (runner.offsetWidth * 1.55);
        body = mixRig(body, Math.abs(dx) > 0.6 ? runRig(phase, 1) : POSTURE.stand(now / 1000), 0.18);
        fig.current?.apply(body);
      },
      kill: () => (list.style.transform = ""),
    };
  });
  return (
    <section ref={root} className="g-road" aria-label={title}>
      <div className="g-road-pin" data-pin="">
        <h2 className="text-display font-semibold leading-[0.98] tracking-[-0.045em]">{title}</h2>
        <ol>
          {steps.map((s) => (
            <li key={s.year}>
              <b>{s.year}</b>
              <h3 className="text-title font-semibold tracking-[-0.03em]">{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="g-road-ground" aria-hidden="true" />
        <div data-runner="" className="g-road-runner" aria-hidden="true">
          <LogoRig ref={fig} className="h-auto w-full" />
        </div>
      </div>
    </section>
  );
}
