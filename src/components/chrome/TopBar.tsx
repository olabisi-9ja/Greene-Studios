"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Runner from "@/components/brand/Runner";
import Menu from "@/components/chrome/Menu";
import { CLOVER } from "@/components/scenes/clover";
import { useAtmosphere, type VisualMode } from "@/lib/context/AtmosphereContext";

/** Tapping the clover steps through the themes in this order. */
const THEMES: { mode: VisualMode; name: string }[] = [
  { mode: "studio", name: "Studio green" },
  { mode: "light", name: "Sun" },
  { mode: "dark", name: "Moon" },
  { mode: "raw", name: "Raw" },
];

/**
 * Top of every page: the running mark (home), the wordmark, the menu, and the
 * theme clover hanging under the menu button. No bar behind them. The three discs are always there; the
 * wordmark is bare text and slips away as soon as you scroll, so it never sits
 * on a picture or a coloured sheet.
 */
export default function TopBar() {
  const { effectiveMode, setMode } = useAtmosphere();
  const pathname = usePathname();
  const [past, setPast] = useState(false);
  // on a project page the wordmark takes that project's text colour
  const [ink, setInk] = useState("");
  const [open, setOpen] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    setOpen(false);
    setInk(document.querySelector<HTMLElement>(".g-case-top")?.style.getPropertyValue("--pt") ?? "");
    const on = () => setPast(window.scrollY > 90);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [pathname]);

  // while the menu is open the page behind it is out of reach
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const behind = document.querySelectorAll<HTMLElement>("main, footer, .g-dock");
    root.classList.add("menu-open");
    behind.forEach((e) => (e.inert = true));
    window.__lenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      burger.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.classList.remove("menu-open");
      behind.forEach((e) => (e.inert = false));
      window.__lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const i = Math.max(0, THEMES.findIndex((t) => t.mode === effectiveMode));
  const next = THEMES[(i + 1) % THEMES.length];

  return (
    <header className="g-top" data-menu={open ? "" : undefined} data-past={past ? "" : undefined}>
      <div className="g-top-bar">
        <Link href="/" aria-label="Greene Studios, home" className="g-disc" onClick={close}>
          <span data-slot="logo" className="block">
            <Runner mode="scroll" className="h-[33px] w-auto" title="Greene Studios" />
          </span>
        </Link>

        <Link href="/" data-slot="wordmark" className="wordmark g-top-name" style={ink && !open ? { color: ink } : undefined} aria-hidden="true" tabIndex={-1}>
          Greene
        </Link>

        <div className="g-tools">
          <button
            ref={burger}
            type="button"
            onClick={() => setOpen(!open)}
            data-tour="menu"
            aria-label={open ? "Close menu" : "Menu"}
            aria-expanded={open}
            aria-controls="site-menu"
            className="g-disc g-burger"
          >
            <i />
            <i />
          </button>
          <button
            type="button"
            onClick={() => setMode(next.mode)}
            data-tour="theme"
            aria-label={`Theme: ${THEMES[i].name}. Switch to ${next.name}.`}
            className="g-disc g-disc-theme"
          >
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <path d={CLOVER} />
            </svg>
          </button>
        </div>
      </div>
      <Menu open={open} close={close} />
    </header>
  );
}
