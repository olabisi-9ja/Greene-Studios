"use client";

import { useSyncExternalStore } from "react";

/**
 * The visitor's "animations off" setting. Looping animations (illustrations,
 * the hero's rotating word, the logo marquee) stop when it's on. It starts
 * on for anyone whose device asks for reduced motion, and the footer switch
 * changes it (remembered per browser). Meets WCAG 2.2.2: anything that moves
 * for more than five seconds can be paused.
 */
const KEY = "greene-motion";
const EVENT = "greene-motion";

function read(): boolean {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "off") return true;
    if (saved === "on") return false;
  } catch {
    /* storage blocked: fall back to the device setting */
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * html.motion is what the scroll scenes' CSS (app/scenes.css) hangs on. The
 * script in app/layout sets it before first paint; from then on it changes
 * here, before anything re-renders, so scenes measure the right layout.
 */
function mark() {
  document.documentElement.classList.toggle("motion", !read());
  let off = false;
  try {
    off = localStorage.getItem(KEY) === "off";
  } catch {
    /* storage blocked: nothing saved */
  }
  // switched off here, by hand: the logo's runner stops too
  document.documentElement.classList.toggle("still", off);
}

export function setMotionOff(off: boolean) {
  try {
    localStorage.setItem(KEY, off ? "off" : "on");
  } catch {
    /* applies for this page view only */
  }
  mark();
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onDevice = () => {
    mark();
    cb();
  };
  window.addEventListener(EVENT, cb);
  mq.addEventListener("change", onDevice);
  return () => {
    window.removeEventListener(EVENT, cb);
    mq.removeEventListener("change", onDevice);
  };
}

/** True when looping animations should stay still. False during server render. */
export function useMotionOff(): boolean {
  return useSyncExternalStore(subscribe, read, () => false);
}
