"use client";

import { Fragment, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_TOP = ["Architectural Precision", "Structural Integrity", "Turnkey Execution"];
const DEFAULT_BOTTOM = ["Residential", "Commercial", "Approval Plans", "Interior Design"];

/** Enough repeats that a ±25% shift never exposes either end at 1920px. */
const REPEATS = 4;

const rowText =
  "font-montserrat text-4xl leading-[1.05] font-extrabold tracking-[-0.03em] whitespace-nowrap uppercase md:text-7xl";

function Row({ words, hollow }: { words: readonly string[]; hollow?: boolean }) {
  return (
    <>
      {Array.from({ length: REPEATS }, (_, r) => (
        <Fragment key={r}>
          {words.map((w) => (
            <Fragment key={`${r}-${w}`}>
              <span
                className={hollow ? "text-transparent" : "text-navy"}
                style={hollow ? { WebkitTextStroke: "1.5px var(--color-navy)" } : undefined}
              >
                {w}
              </span>
              <span
                className={`px-[0.35em] ${hollow ? "text-gold" : "text-navy"}`}
                style={hollow ? { WebkitTextStroke: "0" } : undefined}
              >
                ·
              </span>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </>
  );
}

/**
 * Two oversized rows scrubbed to scroll in opposite directions (scrub: 1).
 * Decorative and repeated, so the band is hidden from assistive tech; the
 * one readable copy of the phrase lives in the sr-only paragraph.
 */
export default function KineticTypographyBand({
  top = DEFAULT_TOP,
  bottom = DEFAULT_BOTTOM,
}: {
  top?: readonly string[];
  bottom?: readonly string[];
}) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const scrollTrigger = {
          trigger: rootRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        };
        gsap.fromTo("[data-kinetic-row='top']", { xPercent: 0 }, { xPercent: -25, ease: "none", scrollTrigger });
        // x: 0 clears the px offset GSAP would parse from the inline translateX(-25%).
        gsap.fromTo("[data-kinetic-row='bottom']", { x: 0, xPercent: -25 }, { xPercent: 0, ease: "none", scrollTrigger });
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className="overflow-hidden border-y border-ink/12 py-14 md:py-20">
      <p className="sr-only">
        {top.join(", ")}. {bottom.join(", ")}.
      </p>
      <div aria-hidden="true" className="flex flex-col gap-2 md:gap-4">
        <div data-kinetic-row="top" className={`flex w-max will-change-transform ${rowText}`}>
          <Row words={top} />
        </div>
        <div
          data-kinetic-row="bottom"
          className={`flex w-max will-change-transform ${rowText}`}
          style={{ transform: "translateX(-25%)" }}
        >
          <Row words={bottom} hollow />
        </div>
      </div>
    </section>
  );
}
