"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useChromeHidden } from "@/lib/hooks/useChromeHidden";

/** Three places: home, the work, and starting a project. Everything else is in the menu. */
const LINKS = [
  {
    href: "/",
    label: "Home",
    icon: (
      <path d="M4 10.4 10.9 4.6a1.7 1.7 0 0 1 2.2 0L20 10.4V19a1.8 1.8 0 0 1-1.8 1.8H15.2v-4.6a1.2 1.2 0 0 0-1.2-1.2h-4a1.2 1.2 0 0 0-1.2 1.2v4.6H5.8A1.8 1.8 0 0 1 4 19Z" />
    ),
  },
  {
    href: "/work",
    label: "Work",
    icon: (
      <>
        <rect x="3.5" y="8" width="13" height="12" rx="1.8" />
        <path d="M7.5 8V5.8A1.8 1.8 0 0 1 9.3 4h9.4a1.8 1.8 0 0 1 1.8 1.8v8.4a1.8 1.8 0 0 1-1.8 1.8h-2.2" />
      </>
    ),
  },
  {
    href: "/contact",
    label: "Start a project",
    icon: (
      <>
        <path d="M20.5 3.5 3.5 10.2l6.6 3.7 3.7 6.6Z" />
        <path d="m10.1 13.9 4.4-4.4" />
      </>
    ),
  },
];

/**
 * Three solid pills. Each opens out to show its name under the pointer or the
 * keyboard, and the current page's icon is filled in. They step aside while
 * you scroll down and come back the moment you scroll up.
 */
export default function DockNav() {
  const hidden = useChromeHidden();
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" data-tour="dock" className="g-dock" data-tuck={hidden ? "" : undefined}>
      {LINKS.map(({ href, label, icon }) => {
        const on = href === "/" ? pathname === "/" : Boolean(pathname?.startsWith(href));
        return (
          <Link key={href} href={href} aria-label={label} aria-current={on ? "page" : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {icon}
            </svg>
            <span aria-hidden="true">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
