"use client";

import { useRef, useState } from "react";
import Pic from "@/components/ui/Pic";
import { IMAGE_DIMS } from "@/lib/image-dims";
import { PRINTS } from "@/lib/prints";

type Print = (typeof PRINTS)[number];

/** Print designs side by side, as designed. Pressing one opens it full size. */
export default function Prints() {
  const box = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Print | null>(null);

  const piece = (p: Print) => (
    <button
      key={p.src}
      type="button"
      className="g-print"
      data-small={p.small}
      aria-label={`${p.name}, see it full size`}
      onClick={() => {
        setOpen(p);
        box.current?.showModal();
      }}
    >
      <Pic src={p.src} alt="" sizes={p.small ? "(max-width: 900px) 46vw, 20vw" : "(max-width: 900px) 46vw, 21vw"} className="block h-auto w-full" />
      <span>{p.name}</span>
    </button>
  );

  return (
    <div className="g-prints">
      {PRINTS.filter((p) => !p.small).map(piece)}
      <div>{PRINTS.filter((p) => p.small).map(piece)}</div>
      <dialog ref={box} className="g-print-box" aria-label={open?.name} data-lenis-prevent="" onClick={() => box.current?.close()} onClose={() => setOpen(null)}>
        {open && (
          <>
            <Pic
              src={open.src}
              alt={open.name}
              sizes="(max-width: 700px) 92vw, 62vh"
              priority
              style={{ aspectRatio: IMAGE_DIMS[open.src].join(" / ") }}
            />
            <button type="button" autoFocus>
              Close
            </button>
          </>
        )}
      </dialog>
    </div>
  );
}
