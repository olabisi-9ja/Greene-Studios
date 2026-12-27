"use client";

import { useEffect, useRef, useState } from "react";
import BrandLottie from "@/components/brand/BrandLottie";
import { useMotionOff } from "@/lib/motion-pref";
import { HERO_WORDS as WORDS } from "@/lib/hero-words";
import { easeInOut, span, useScene } from "@/lib/scene";

/**
 * Hero, after Hello Monday: a clean page, an illustration, and a word that
 * comes round with a line of its own (lib/hero-words). Each word has its own
 * animation, recoloured to the theme. Each picture mounts one word before its
 * turn and then stays, so they cross-fade without ever blinking empty and the
 * later ones don't weigh on the first load; only the one showing plays.
 *
 * On scroll it stays put and draws back into the middle of the screen while
 * the row of projects (components/scenes/Marquee) slides up over it. Once
 * it has gone, its animations and its clock stop until you come back up.
 */
const HOLD = 3.6; // seconds per word

export default function Hero() {
  const [job, setJob] = useState(0);
  const still = useMotionOff();
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLElement>(null);

  useScene(root, (el) => {
    const body = el.firstElementChild as HTMLElement;
    let was = -1;
    return {
      tick: () => {
        const p = span(window.scrollY / el.offsetHeight, 0.06, 0.85);
        if (p === was) return;
        was = p;
        const e = easeInOut(p);
        body.style.transform = `scale(${(1 - e * 0.55).toFixed(4)})`;
        body.style.opacity = (1 - span(p, 0.35, 1)).toFixed(3);
        body.style.visibility = p === 1 ? "hidden" : "";
        setGone(p === 1);
      },
      kill: () => body.removeAttribute("style"),
    };
  });

  useEffect(() => {
    if (still || gone) return;
    let raf = 0;
    let last = performance.now();
    let clock = job * HOLD;
    const tick = (now: number) => {
      clock += Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      setJob(Math.floor(clock / HOLD) % WORDS.length);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // the clock restarts from the current word when motion is turned back on
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, gone]);

  // how far round the words have come: everything up to the next word is
  // mounted. The next picture is built once the browser is idle after the
  // first paint, not during the page load.
  const [reach, setReach] = useState(0);
  useEffect(() => {
    if (job > 0) {
      setReach((r) => Math.max(r, Math.min(job + 1, WORDS.length - 1)));
      return;
    }
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(() => setReach((r) => Math.max(r, 1)), { timeout: 2500 });
    return () => cancel(id);
  }, [job]);

  const { word, line } = WORDS[job];

  return (
    <section ref={root} className="g-hero min-h-[100svh]">
      <div className="g-hero-body flex min-h-[100svh] flex-col items-center justify-center px-5 pb-28 pt-24 text-center will-change-transform sm:px-8">
      <div className="g-hero-art grid w-[min(560px,92vw,calc((100svh-33rem)*4/3))] min-w-[180px] text-[var(--logo)]">
        {WORDS.map((w, i) => (i > reach && i !== job ? null : (
          <div
            key={w.slug}
            className={`col-start-1 row-start-1 transition-opacity duration-500 ${i === job ? "opacity-100" : "opacity-0"}`}
            aria-hidden="true"
          >
            <BrandLottie name={`hero-${w.slug}`} paused={i !== job || gone} eager className="aspect-[4/3] w-full" />
          </div>
        )))}
      </div>

      <div className="g-hero-words flex w-full flex-col items-center">
      <h1 className="mt-6 max-w-[30ch] text-balance text-title font-semibold leading-[1.15] tracking-[-0.03em]">
        We help ambitious internet products look and feel as good as they actually are.
      </h1>
      <p className="mt-4 text-base text-[var(--brand-text-secondary)]">We design and build</p>
      {/* clipped top and bottom for the roll-in only, never sideways, so the
          tight tracking can't shave the last letter */}
      <div className="mt-1 h-[1.3em] pr-[0.08em] whitespace-nowrap text-display font-semibold leading-[1.3] tracking-[-0.045em] [overflow:visible_clip]">
        <span className="sr-only">{WORDS.map((w) => w.word.toLowerCase()).join(", ")}.</span>
        <span key={word} aria-hidden="true" className={`block ${still ? "" : "fx-roll-in"}`}>
          {word}
        </span>
      </div>
      <p key={line} aria-hidden="true" className={`mt-2 min-h-[3.2em] max-w-[34ch] text-base leading-snug sm:text-title ${still ? "" : "fx-fade-up"}`}>
        {line}
      </p>
      </div>
      </div>
    </section>
  );
}
