"use client";

import { useEffect, useRef } from "react";
import LogoRig, { type LogoRigHandle, REST } from "./LogoRig";

/**
 * The Greene runner, animated as a body (see LogoRig.tsx): feet plant and push
 * off, knees fold in the swing, hips dip on landing and lift in flight,
 * the free arm pumps against the legs, the clover hand rides the motion.
 *
 * He runs while the page scrolls, faster when the scroll is faster, and when
 * scrolling stops he slows down and settles on the logo's own stride (back leg
 * pushing off, front knee driven up). He's small and stays in his place, so he
 * runs even when the device asks for less motion (many phones do in battery
 * saver); the site's own animations switch (html.still) holds him.
 * The loading screen has its own: see runnerStrip.ts.
 */
const BASE_RATE = 1.3; // strides per second at an easy scroll

export default function Runner({
  className = "",
  title = "Greene Studios",
}: {
  className?: string;
  title?: string;
}) {
  const fig = useRef<LogoRigHandle>(null);

  useEffect(() => {
    let phase = REST;
    const draw = () => fig.current?.pose(phase);
    draw();

    let raf = 0;
    let last = performance.now();
    let vel = 0; // strides per second
    let lastScrollAt = -1e9;
    let lastY = window.scrollY;
    let push = 0; // scroll speed, px per frame, smoothed
    let goal: number | null = null; // the rest stride we're coasting into

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const running = now - lastScrollAt < 140;

      if (running) {
        goal = null;
        const target = BASE_RATE + Math.min(push, 60) * 0.035;
        vel += (target - vel) * Math.min(1, dt * 6);
        phase += vel * dt;
      } else {
        // coast to the next rest stride: a critically damped spring on phase
        if (goal === null) goal = phase + ((((REST - phase) % 1) + 1) % 1);
        const k = 30;
        const acc = k * (goal - phase) - 2 * Math.sqrt(k) * vel;
        vel += acc * dt;
        phase += vel * dt;
        if (Math.abs(goal - phase) < 0.0015 && Math.abs(vel) < 0.02) {
          phase = goal;
          vel = 0;
          goal = null;
          draw();
          raf = 0;
          return;
        }
      }
      push *= 0.88;
      draw();
      raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (document.documentElement.classList.contains("still")) return;
      const y = window.scrollY;
      push = Math.max(push, Math.abs(y - lastY));
      lastY = y;
      lastScrollAt = performance.now();
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return <LogoRig ref={fig} className={className} title={title} />;
}
