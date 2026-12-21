"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/site";
import { useReducedMotion } from "@/lib/useReducedMotion";

const Letters = dynamic(() => import("./LetterRadialIntro").then((m) => m.LetterRadialIntro));
const Stars = dynamic(() => import("./SiteBackground").then((m) => m.SiteBackground));

export function IntroScreen() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const modal = dialog.current;
    if (!modal || !open || reduced) return;
    modal.showModal();
    const dismiss = () => modal.close();
    const timer = window.setTimeout(dismiss, 3000);
    window.addEventListener("keydown", dismiss);
    window.addEventListener("wheel", dismiss);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("wheel", dismiss);
      modal.close();
    };
  }, [open, reduced]);

  return (
    <>
      <button
        type="button"
        className="py-3 hover:underline motion-reduce:hidden"
        onClick={() => setOpen(true)}
      >
        Play intro
      </button>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={() => dialog.current?.close()}
        className="m-auto h-dvh max-h-none w-full max-w-none bg-black text-white"
        aria-label="Devansh Dubey introduction"
      >
        {open && !reduced && (
          <div className="relative isolate flex h-full flex-col items-center justify-center gap-6">
            <Stars />
            <div aria-hidden>
              <Letters
                letters={SITE.name.toUpperCase().replace(" ", "").split("")}
                stageSize={260}
                letterSize={48}
              />
            </div>
            <p className="font-serif text-4xl">{SITE.name}</p>
            <p>{SITE.role}</p>
            <button type="button" className="p-3 underline">
              Skip intro →
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
