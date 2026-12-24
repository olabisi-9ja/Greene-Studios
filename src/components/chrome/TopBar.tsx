"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { IconMoon, IconSun, IconClover, IconBone } from "@/components/icons/GreeneIcons";
import Runner from "@/components/brand/Runner";
import { useAtmosphere, type VisualMode } from "@/lib/context/AtmosphereContext";
import LiquidTip, { LiquidFilter } from "@/components/chrome/LiquidTip";

/** Tapping the switch steps through the themes in this order. */
const THEMES: { mode: VisualMode; name: string; Icon: typeof IconMoon }[] = [
  { mode: "dark", name: "Moon", Icon: IconMoon },
  { mode: "light", name: "Sun", Icon: IconSun },
  { mode: "studio", name: "Studio", Icon: IconClover },
  { mode: "raw", name: "Raw", Icon: IconBone },
];

/**
 * Top of every page: the running mark (left), the wordmark (centre) and one
 * theme switch (right) that steps moon → sun → studio → raw. No bar behind
 * them: the mark and the switch are solid like the dock's buttons, the
 * wordmark is bare text at the top of the page and slips away once you scroll,
 * so it never sits on top of a picture or a coloured sheet. The two buttons
 * are always in place, ringed in the page colour to stand off anything.
 */
export default function TopBar() {
  const { effectiveMode, setMode } = useAtmosphere();
  // over a dark full-bleed hero the brand green lifts so it stays readable
  const [overDark, setOverDark] = useState(false);
  const [past, setPast] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    const on = () => {
      const hero = document.querySelector("[data-dark-hero]");
      setPast(window.scrollY > window.innerHeight * 1.1);
      setOverDark(Boolean(hero && hero.getBoundingClientRect().bottom > 70));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [pathname]);
  const i = Math.max(0, THEMES.findIndex((t) => t.mode === effectiveMode));
  const current = THEMES[i];
  const next = THEMES[(i + 1) % THEMES.length];

  return (
    <header className={`pointer-events-none fixed inset-x-0 top-0 z-50 ${overDark ? "[--logo:#5fbf8a]" : ""}`}>
      <div className="relative flex items-center justify-between gap-4 px-4 py-3 sm:px-8 sm:py-4">
        <LiquidFilter />
        <span className="pointer-events-auto">
        <LiquidTip label="Home" side="down" align="start">
        <Link href="/" aria-label="Greene Studios, home" className="grid size-12 place-items-center rounded-full bg-[var(--logo)] text-[var(--brand-bg)] shadow-[0_0_0_2px_var(--brand-bg),0_6px_16px_-8px_rgba(0,0,0,0.5)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-90 sm:size-14">
          <span data-slot="logo" className="block">
          <Runner mode="scroll" className="h-8 w-auto sm:h-9" title="Greene Studios" />
          </span>
        </Link>
        </LiquidTip>
        </span>

        <Link href="/" data-slot="wordmark" className={`wordmark wordmark-float absolute left-1/2 top-1/2 -translate-x-1/2 text-[1.45rem] leading-none transition-[translate,opacity] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] sm:text-[2.1rem] ${past ? "pointer-events-none -translate-y-[220%] opacity-0" : "pointer-events-auto -translate-y-1/2"}`} aria-hidden="true" tabIndex={-1}>
          Greene
        </Link>

        <span className="pointer-events-auto">
        <LiquidTip label={`Switch to ${next.name}`} side="down" align="end">
        <button
          type="button"
          onClick={() => setMode(next.mode)}
          data-tour="theme"
          aria-label={`Theme: ${current.name}. Switch to ${next.name}.`}
          className="grid size-12 place-items-center rounded-full bg-[var(--logo)] text-[var(--brand-bg)] shadow-[0_0_0_2px_var(--brand-bg),0_6px_16px_-8px_rgba(0,0,0,0.5)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-90 sm:size-14"
        >
          <current.Icon className="size-5 sm:size-6" />
        </button>
        </LiquidTip>
        </span>
      </div>
    </header>
  );
}
