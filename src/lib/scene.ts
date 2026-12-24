"use client";

import { useEffect, type RefObject } from "react";
import { useMotionOff } from "@/lib/motion-pref";

/** Small maths shared by the scroll scenes. */
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOut = (t: number) => 1 - (1 - t) ** 4;
/** How far p has got from a to b, 0 to 1. */
export const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const isPhone = () => window.innerWidth <= 700;

/** How far a tall section with a pinned stage has been scrolled, 0 to 1. */
export const pinned = (el: HTMLElement, stage: HTMLElement) => clamp(-el.getBoundingClientRect().top / (el.offsetHeight - stage.offsetHeight || 1));

/** Scroll the page to y, through Lenis when it's running. */
export function scrollPage(y: number, immediate = false) {
  const lenis = window.__lenis;
  if (lenis) lenis.scrollTo(y, immediate ? { immediate: true, force: true } : { duration: 1 });
  else window.scrollTo({ top: y, behavior: immediate ? "instant" : "smooth" });
}

type Tick = (now: number, dt: number) => void;

/**
 * One animation frame loop for the whole page. The smooth scroll goes first
 * each frame, so every scene reads the position it has just set and nothing
 * trails a frame behind. The loop stops when nothing needs it.
 */
const ticks: { fn: Tick; first: boolean }[] = [];
let raf = 0;
let last = 0;
function loop(now: number) {
  const dt = Math.min(50, now - last || 16);
  last = now;
  for (const t of [...ticks]) t.fn(now, dt);
  raf = ticks.length ? requestAnimationFrame(loop) : 0;
}
export function addTick(fn: Tick, first = false) {
  const item = { fn, first };
  if (first) ticks.unshift(item);
  else ticks.push(item);
  if (!raf) raf = requestAnimationFrame(loop);
  return () => {
    const i = ticks.indexOf(item);
    if (i >= 0) ticks.splice(i, 1);
  };
}

export type Scene = {
  /** Runs every frame while the section is near the screen. */
  tick?: Tick;
  /** Runs when the window changes size. */
  size?: () => void;
  kill?: () => void;
};

/**
 * Sets up a scroll scene on an element. It only runs while the element is
 * near the screen, and not at all with animations switched off (footer
 * switch or reduced motion), when the section's plain layout shows instead.
 */
export function useScene<T extends HTMLElement>(ref: RefObject<T | null>, setup: (el: T) => Scene | void) {
  const still = useMotionOff();
  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    const scene = setup(el);
    if (!scene) return;
    let stop: (() => void) | null = null;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !stop && scene.tick) stop = addTick(scene.tick);
        else if (!e.isIntersecting) {
          stop?.();
          stop = null;
        }
      },
      { rootMargin: "25% 0px" },
    );
    io.observe(el);
    const size = scene.size;
    if (size) window.addEventListener("resize", size);
    return () => {
      io.disconnect();
      stop?.();
      if (size) window.removeEventListener("resize", size);
      scene.kill?.();
    };
    // setup only reads refs and props that don't change while mounted
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);
}

/** Follow the pointer across an element: moves while down, and swallows the click that ends a drag. */
export function onDrag(el: HTMLElement, move: (dx: number, dy: number) => void, hold?: (down: boolean) => void) {
  let id: number | null = null;
  let x = 0;
  let y = 0;
  let moved = 0;
  const down = (e: PointerEvent) => {
    if (e.button) return;
    id = e.pointerId;
    x = e.clientX;
    y = e.clientY;
    moved = 0;
  };
  const drag = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x;
    const dy = e.clientY - y;
    x = e.clientX;
    y = e.clientY;
    moved += Math.hypot(dx, dy);
    if (moved <= 6) return;
    if (!el.hasPointerCapture(id)) {
      el.setPointerCapture(id);
      el.dataset.drag = "";
      hold?.(true);
    }
    move(dx, dy);
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = null;
    delete el.dataset.drag;
    hold?.(false);
  };
  const click = (e: MouseEvent) => {
    if (moved > 6) {
      e.preventDefault();
      e.stopPropagation();
      moved = 0;
    }
  };
  const nope = (e: Event) => e.preventDefault();
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", drag);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  el.addEventListener("click", click, true);
  el.addEventListener("dragstart", nope);
  return () => {
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", drag);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
    el.removeEventListener("click", click, true);
    el.removeEventListener("dragstart", nope);
  };
}
