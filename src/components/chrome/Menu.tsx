"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import LogoRig, { mixRig, POSTURE, REST, runRig, type LogoRigHandle, type Rig } from "@/components/brand/LogoRig";
import { BRAND } from "@/lib/data";
import { addTick } from "@/lib/scene";
import { useMotionOff } from "@/lib/motion-pref";

type Pose = "stand" | "carry" | "type" | "look" | "paint" | "read" | "wave";

const MAIN: { label: string; href: string; pose: Pose }[] = [
  { label: "Work", href: "/work", pose: "carry" },
  { label: "Services", href: "/services", pose: "type" },
  { label: "Pricing", href: "/pricing", pose: "look" },
  { label: "Studio", href: "/studio", pose: "paint" },
  { label: "Journal", href: "/journal", pose: "read" },
  { label: "Start a project", href: "/contact", pose: "wave" },
];
const ALSO = [
  { label: "Home", href: "/" },
  { label: "Gallery", href: "/gallery" },
  { label: "Team", href: "/team" },
  { label: "Start here", href: "/start" },
  { label: "Blueprint", href: "/blueprint" },
  { label: "Map", href: "/map" },
];

const poseAt = (pose: Pose, t: number): Rig => (pose === "carry" ? POSTURE.carry(REST + t * 0.9) : POSTURE[pose](t));

/**
 * The whole site on one sheet, opening in a circle out of the menu button. The
 * runner stands to the side and acts out whichever page you're pointing at.
 */
export default function Menu({ open, close }: { open: boolean; close: () => void }) {
  const fig = useRef<LogoRigHandle>(null);
  const pose = useRef<Pose>("stand");
  const [ready, setReady] = useState(false);
  const still = useMotionOff();

  // the figure is only drawn once the menu has been opened
  useEffect(() => {
    if (open) setReady(true);
  }, [open]);

  useEffect(() => {
    if (!open || !ready) return;
    let body: Rig = POSTURE.stand(0.5);
    fig.current?.apply(body);
    if (still) return;
    return addTick((now) => {
      body = mixRig(body, poseAt(pose.current, now / 1000), 0.12);
      fig.current?.apply(body);
    });
  }, [open, ready, still]);

  const act = (p: Pose) => ({ onPointerEnter: () => (pose.current = p), onFocus: () => (pose.current = p) });

  return (
    <nav id="site-menu" className="g-menu" data-open={open ? "" : undefined} aria-label="Menu" inert={!open} data-lenis-prevent="">
      <ul className="g-menu-main" onPointerLeave={() => (pose.current = "stand")}>
        {MAIN.map((l, i) => (
          <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
            <Link href={l.href} onClick={close} {...act(l.pose)}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
      <ul className="g-menu-also">
        {ALSO.map((l) => (
          <li key={l.href}>
            <Link href={l.href} onClick={close}>
              {l.label}
            </Link>
          </li>
        ))}
        <li>
          <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
        </li>
      </ul>
      <div className="g-menu-who" aria-hidden="true">
        {ready && <LogoRig ref={fig} className="h-auto w-full" />}
      </div>
    </nav>
  );
}
