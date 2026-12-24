"use client";

import { useRef } from "react";
import Pic from "@/components/ui/Pic";
import { IMAGE_DIMS } from "@/lib/image-dims";
import { clamp, useScene } from "@/lib/scene";

/** Screens of the site in one row. On big screens it travels sideways as you scroll past; on small ones you swipe it. */
export default function Reel({ images, name }: { images: string[]; name: string }) {
  const root = useRef<HTMLElement>(null);
  useScene(root, (el) => {
    const row = el.querySelector<HTMLElement>("ul")!;
    let x = 0;
    return {
      tick: () => {
        if (window.innerWidth <= 900) {
          row.style.transform = "";
          return;
        }
        const r = el.getBoundingClientRect();
        const p = clamp((window.innerHeight - r.top) / (window.innerHeight + r.height));
        x += (-p * Math.max(0, row.scrollWidth - el.clientWidth) - x) * 0.12;
        row.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      },
      kill: () => (row.style.transform = ""),
    };
  });
  return (
    <section ref={root} className="g-reel" aria-label={`Inside ${name}`} tabIndex={0}>
      <ul>
        {images.map((src) => {
          const [w, h] = IMAGE_DIMS[src];
          return (
            <li key={src} style={{ aspectRatio: `${w} / ${h}` }}>
              <Pic src={src} alt={`${name}, a screen from the site`} sizes={`(max-width: 900px) ${Math.round((w / h) * 62)}vw, ${Math.round((w / h) * 34)}vw`} className="h-full w-full" />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
