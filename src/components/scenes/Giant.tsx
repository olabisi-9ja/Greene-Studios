"use client";

import { useRef } from "react";
import { clamp, mix, useScene } from "@/lib/scene";

const LETTERS = [..."Greene"];
const REST = 600;
const THIN = 250;
const BOLD = 900;

/**
 * The name across the foot of every page. Letters swell as the pointer comes
 * near and thin out as it leaves; on touch screens a slow wave runs through
 * them. Each letter is placed with a transform from widths measured up front,
 * so the page is never laid out again while they change.
 */
export default function Giant() {
  const root = useRef<HTMLParagraphElement>(null);

  useScene(root, (el) => {
    const letters = [...el.querySelectorAll<HTMLElement>("span")];
    const hover = window.matchMedia("(hover: hover)").matches;
    const weights = letters.map(() => REST);
    const stops = [THIN, REST, BOLD];
    let widths: number[][] = [];
    let mx = -1e4, my = -1e4;

    const size = () => {
      delete el.dataset.live;
      letters.forEach((l) => (l.style.transform = ""));
      const at = stops.map((w) => {
        letters.forEach((l) => l.style.setProperty("--wt", String(w)));
        return letters.map((l) => l.getBoundingClientRect().width);
      });
      widths = letters.map((_, i) => at.map((row) => row[i]));
      el.dataset.live = "";
    };
    size();
    let alive = true;
    document.fonts?.ready.then(() => alive && size());

    const wide = (i: number, w: number) =>
      w < REST ? mix(widths[i][0], widths[i][1], (w - THIN) / (REST - THIN)) : mix(widths[i][1], widths[i][2], (w - REST) / (BOLD - REST));
    const move = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };
    window.addEventListener("pointermove", move, { passive: true });

    return {
      size,
      tick: (now, dt) => {
        const box = el.getBoundingClientRect();
        if (box.top > window.innerHeight || box.bottom < 0) return;
        const was = letters.map((_, i) => wide(i, weights[i]));
        let x = box.left + (box.width - was.reduce((a, b) => a + b, 0)) / 2;
        letters.forEach((_, i) => {
          const d = hover ? Math.hypot(mx - (x + was[i] / 2), (my - (box.top + box.height / 2)) * 0.8) / (window.innerWidth * 0.24) : 1 + Math.sin(now / 700 + i * 0.8);
          x += was[i];
          weights[i] += (mix(BOLD, THIN, clamp(d / 1.6)) - weights[i]) * Math.min(1, dt * 0.0055);
        });
        const ws = letters.map((_, i) => wide(i, weights[i]));
        let left = (box.width - ws.reduce((a, b) => a + b, 0)) / 2;
        letters.forEach((l, i) => {
          l.style.setProperty("--wt", weights[i].toFixed(0));
          l.style.transform = `translateX(${left.toFixed(2)}px)`;
          left += ws[i];
        });
      },
      kill: () => {
        alive = false;
        window.removeEventListener("pointermove", move);
        delete el.dataset.live;
        letters.forEach((l) => l.removeAttribute("style"));
      },
    };
  });

  return (
    <p ref={root} className="g-giant-name" aria-hidden="true">
      {LETTERS.map((c, i) => (
        <span key={i}>{c}</span>
      ))}
    </p>
  );
}
