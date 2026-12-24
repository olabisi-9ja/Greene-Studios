"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Marks things as seen the first time they come on screen; scenes.css does
 * the moving. One observer for the page, watching for anything that carries
 * data-rise (headings, word by word), data-in (fades up), data-open (pictures
 * that wipe open) or data-odo (numbers that roll).
 */
const WATCHED = "[data-rise],[data-in],[data-open],[data-odo]";

export default function Reveals() {
  const pathname = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          // also anything already scrolled past (a link to the middle of a page)
          if (!e.isIntersecting && e.boundingClientRect.bottom > 0) continue;
          (e.target as HTMLElement).dataset.seen = "";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const watch = (root: ParentNode) => root.querySelectorAll<HTMLElement>(WATCHED).forEach((el) => !("seen" in el.dataset) && io.observe(el));
    const main = document.getElementById("main");
    if (!main) return;
    watch(main);
    // lists that change on the page (work filters) bring new things in
    const mo = new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => n instanceof HTMLElement && watch(n.parentElement ?? n))));
    mo.observe(main, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);
  return null;
}
