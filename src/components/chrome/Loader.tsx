"use client";

import { useEffect, useRef, useState } from "react";
import { STRIP_BODY, STRIP_FRAMES, STRIP_HELD, STRIP_VIEWBOX } from "@/components/brand/runnerStrip";
import { preloadLottie } from "@/components/brand/BrandLottie";
import { HERO_FIRST } from "@/lib/hero-words";

/** On the home page the loader holds until the hero's first picture is in (the next one follows in the background). */
const HERO_LOTTIES = HERO_FIRST.slice(0, 1);

const SEEN = "greene:loaded";

/**
 * Loading screen: the runner, running, and a counter. No wordmark.
 * He's a strip of drawn frames stepped along by CSS, so he runs from the first
 * paint, however long a slow phone takes to load and start the script. He
 * also runs when the device asks for less motion (many phones do in battery
 * saver): he's small and stays in one place. The site's own animations
 * switch does stop him.
 * It waits for the type and, on the home page, the hero's first picture, so
 * the hero is complete the moment it shows (at least 1.2s, at most 3s).
 *
 * When the page has loaded the counter reaches 100, then the runner flies
 * up and shrinks into its place in the top bar (measured, so it lands
 * exactly), while the screen behind fades. The top bar's own logo and
 * wordmark stay hidden until the hand-off, so there is never two of
 * anything. Plays once per browser session.
 */
export default function Loader() {
  const [phase, setPhase] = useState<"show" | "fly" | "gone">("show");
  const count = useRef<HTMLSpanElement>(null);
  const mark = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN) === "1";
    } catch {
      /* storage blocked: just play it */
    }
    const root = document.documentElement;
    if (seen) {
      root.classList.remove("is-loading");
      root.classList.add("loader-done");
      setPhase("gone");
      return;
    }
    root.classList.add("is-loading");

    const started = performance.now();
    // ready once the type is in (not every picture on the page: those load
    // lazily, as they're needed)
    let pageLoaded = false;
    document.fonts.ready.then(() => (pageLoaded = true));
    let heroReady = window.location.pathname !== "/";
    if (!heroReady) {
      Promise.allSettled(HERO_LOTTIES.map(preloadLottie)).then(() => (heroReady = true));
    }
    let shown = 0;
    let raf = 0;
    // never hold anyone longer than this, whatever is still on its way
    const failsafe = setTimeout(() => {
      pageLoaded = true;
      heroReady = true;
    }, 3000);

    const step = (now: number) => {
      const t = (now - started) / 1000;
      // creep towards 90 while assets arrive, then run home once loaded (and at least 1.2s in)
      const target = pageLoaded && heroReady && t > 1.2 ? 100 : 90 * (1 - Math.exp(-t * 1.4));
      shown += (target - shown) * 0.12;
      if (target === 100 && 100 - shown < 0.6) shown = 100;
      if (count.current) count.current.textContent = `${Math.floor(shown)}`.padStart(2, "0");
      if (shown >= 100) {
        fly();
        return;
      }
      raf = requestAnimationFrame(step);
    };

    const toSlot = (el: HTMLElement | null, slot: string) => {
      const target = document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
      if (!el || !target) return;
      const a = el.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      const s = b.height / a.height;
      const dx = b.left + b.width / 2 - (a.left + a.width / 2);
      const dy = b.top + b.height / 2 - (a.top + a.height / 2);
      el.style.transform = `translate(${dx}px, ${dy}px) scale(${s})`;
    };

    let t1: ReturnType<typeof setTimeout>;
    const fly = () => {
      setPhase("fly");
      requestAnimationFrame(() => {
        toSlot(mark.current, "logo");
      });
      try {
        sessionStorage.setItem(SEEN, "1");
      } catch {
        /* ignore */
      }
      t1 = setTimeout(() => {
        root.classList.remove("is-loading");
        root.classList.add("loader-done");
        setPhase("gone");
      }, 950);
    };

    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(failsafe);
      clearTimeout(t1);
    };
  }, []);

  if (phase === "gone") return null;
  const flying = phase === "fly";
  const move = "transition-transform duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)] origin-center will-change-transform";

  return (
    <div role="status" data-loader aria-label="Loading Greene Studios" className="fixed inset-0 z-[200]">
      <div
        className={`absolute inset-0 bg-[var(--brand-bg)] transition-opacity duration-500 ${flying ? "opacity-0 delay-500" : ""}`}
      />
      <div className="relative grid h-full place-items-center">
        <div className="flex flex-col items-center">
          <div ref={mark} className={`text-[var(--logo)] ${move}`}>
            <div className="g-strip" style={{ "--n": STRIP_FRAMES } as React.CSSProperties} aria-hidden="true">
              <svg viewBox={STRIP_VIEWBOX} fill="currentColor">
                <path d={STRIP_BODY} />
                <path d={STRIP_HELD} fillRule="evenodd" />
              </svg>
            </div>
          </div>
          <span
            className={`mt-6 font-mono text-sm tabular-nums text-[var(--brand-text-secondary)] transition-opacity duration-300 ${flying ? "opacity-0" : ""}`}
          >
            <span ref={count}>00</span>%
          </span>
        </div>
      </div>
    </div>
  );
}
