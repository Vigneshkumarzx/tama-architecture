"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useLenis } from "@/components/SmoothScrollProvider";

const RING_SRC =
  "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/f14add82-809a-41e1-a456-f47b8e57984b.webp";

/* Measured from the 1446×1685 asset (alpha scan). */
const RING_ASPECT = 1685 / 1446;
const SHACKLE = { x: 0.4938, y: 0.1424 }; // top of the shackle, fraction of the image box
const PIVOT = { x: 0.5, y: 0.28 }; // where the chains converge — pendulum origin
const ATTRACT = { x: 0.5, y: 0.66 }; // ring centre used for pointer distance

/* Pendulum tuning */
const MAX_PULL_X = 32; // px
const MAX_PULL_Y = MAX_PULL_X * 0.45;
const MAX_TILT = 3.5; // deg
const SMOOTH_MS = 140;

/* Touch devices: idle sway + tap kick */
const IDLE_PERIOD_MS = 4800;
const IDLE_SWAY_DEG = 1.2;
const IDLE_SWAY_X = 5; // px
const KICK_DEG = 3.2;
const KICK_X = 18; // px
const KICK_PERIOD_MS = 1500;
const KICK_DECAY_MS = 1100;
const KICK_LIFE_MS = 4500;
const CABLE_ABOVE = 48; // px the cable runs up past the hero's top edge (hidden behind the navbar)

const plex = "font-plex text-[11px] leading-[1.5] tracking-[0.08em] uppercase";

const HEADLINE = ["Engineered in section.", "Built in precision."];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Cable from a fixed anchor above the hero's top edge down to the shackle,
 * re-solved for the ring's current pendulum transform. Coordinates are in the
 * assembly box (the cable's and ring's shared parent). Size is fixed at rest;
 * per-frame changes are transform-only (rotate + scaleY).
 */
function layoutCable(
  ring: HTMLElement | null,
  cable: HTMLElement | null,
  hero: HTMLElement | null,
  tx: number,
  ty: number,
  rotDeg: number,
) {
  if (!ring || !cable || !hero) return;
  const w = ring.offsetWidth;
  const h = w * RING_ASPECT;
  const r = (rotDeg * Math.PI) / 180;

  // Shackle after `translate(tx,ty) rotate(r)` about PIVOT.
  const vx = (SHACKLE.x - PIVOT.x) * w;
  const vy = (SHACKLE.y - PIVOT.y) * h;
  const sx = ring.offsetLeft + PIVOT.x * w + tx + vx * Math.cos(r) - vy * Math.sin(r);
  const sy = ring.offsetTop + PIVOT.y * h + ty + vx * Math.sin(r) + vy * Math.cos(r);

  // Fixed anchor straight above the resting shackle, hidden past the hero's top edge.
  // offsetTop ignores transforms, so the entrance slide doesn't skew the anchor.
  let assemblyTop = 0;
  for (let el: HTMLElement | null = ring.parentElement; el && el !== hero; el = el.offsetParent as HTMLElement | null) {
    assemblyTop += el.offsetTop;
  }
  const ax = ring.offsetLeft + SHACKLE.x * w;
  const ay = -assemblyTop - CABLE_ABOVE;
  const restLen = ring.offsetTop + SHACKLE.y * h - ay;

  if (cable.dataset.restLen !== String(restLen)) {
    cable.dataset.restLen = String(restLen);
    cable.style.left = `${ax}px`;
    cable.style.top = `${ay}px`;
    cable.style.height = `${restLen}px`;
  }

  const dx = sx - ax;
  const dy = sy - ay;
  const angle = -Math.atan2(dx, dy); // CSS rotate is clockwise; a downward line swings right with a negative angle
  cable.style.transform = `translateX(-50%) rotate(${angle}rad) scaleY(${Math.hypot(dx, dy) / restLen})`;
}

export default function Hero() {
  const lenis = useLenis();
  const rootRef = useRef<HTMLElement>(null);
  const assemblyRef = useRef<HTMLDivElement>(null); // entrance (GSAP y/opacity)
  const ringRef = useRef<HTMLDivElement>(null); // pendulum (rAF transform)
  const cableRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);

  /* ---------------- Entrance ---------------- */
  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          animate: "(prefers-reduced-motion: no-preference)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const fades = gsap.utils.toArray<HTMLElement>("[data-hero-enter]");
          const lines = gsap.utils.toArray<HTMLElement>("[data-hero-line]");
          const meta = fades.filter((el) => el !== assemblyRef.current);

          if (context.conditions?.reduceMotion) {
            gsap.set(fades, { autoAlpha: 1, y: 0 });
            gsap.set(lines, { y: 0, yPercent: 0 });
            return;
          }
          gsap
            .timeline()
            .fromTo(
              assemblyRef.current,
              { autoAlpha: 0, y: -24 },
              { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out" },
            )
            .fromTo(
              meta,
              { autoAlpha: 0, y: 8 },
              { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.08 },
              0.2,
            )
            // y: 0 clears the px offset GSAP parses from the stylesheet's translateY(105%)
            .fromTo(
              lines,
              { y: 0, yPercent: 105 },
              { yPercent: 0, duration: 1.05, ease: "power3.out", stagger: 0.09 },
              0.3,
            );
        },
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  /* ---------------- Pendulum ----------------
   * mouse (hover + fine pointer): magnet-follows the cursor, settles to rest.
   * touch (phones/tablets): gentle idle sway + tap-to-swing kick + finger drag follow;
   *   runs only while the hero is on screen.
   * reduced motion: static.
   */
  useEffect(() => {
    const ring = ringRef.current;
    const cable = cableRef.current;
    const shadow = shadowRef.current;
    const hero = rootRef.current;
    if (!ring || !hero) return;

    const rest = () => layoutCable(ring, cable, hero, 0, 0, 0);
    rest();
    const resizeObserver = new ResizeObserver(rest);
    resizeObserver.observe(ring);
    resizeObserver.observe(hero); // flow above the ring can shift (fonts, wrapping)

    const fineQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let teardown: (() => void) | null = null;

    const setup = (mode: "mouse" | "touch") => {
      const cur = { x: 0, y: 0, r: 0 };
      const target = { x: 0, y: 0, r: 0 };
      let pointer: { x: number; y: number } | null = null;
      let raf = 0;
      let last = 0;
      let visible = true;
      let kick: { start: number; dir: number } | null = null;

      const ringCentre = () => {
        const box = ring.parentElement!.getBoundingClientRect(); // not affected by the pendulum
        const w = ring.offsetWidth;
        return {
          w,
          cx: box.left + ring.offsetLeft + ATTRACT.x * w,
          cy: box.top + ring.offsetTop + ATTRACT.y * w * RING_ASPECT,
        };
      };

      const computeTarget = (now: number) => {
        target.x = target.y = target.r = 0;

        if (pointer) {
          const { w, cx, cy } = ringCentre();
          const dx = pointer.x - cx;
          const dy = pointer.y - cy;
          const falloff = 1 - smoothstep(0.55 * w, 1.0 * w, Math.hypot(dx, dy));
          const nx = clamp(dx / w, -1, 1);
          const ny = clamp(dy / w, -1, 1);
          target.x += MAX_PULL_X * nx * falloff;
          target.y += MAX_PULL_Y * ny * falloff;
          target.r += -MAX_TILT * nx * falloff; // pointer right → bottom swings right
        }

        if (mode === "touch") {
          // Idle sway: slow, small, always on so the ring reads as suspended.
          const sway = Math.sin((now / IDLE_PERIOD_MS) * Math.PI * 2);
          target.x += IDLE_SWAY_X * sway;
          target.r += -IDLE_SWAY_DEG * sway;

          // Tap kick: damped oscillation toward the tapped side.
          if (kick) {
            const t = now - kick.start;
            if (t > KICK_LIFE_MS) {
              kick = null;
            } else {
              const a = kick.dir * Math.exp(-t / KICK_DECAY_MS) * Math.cos((t / KICK_PERIOD_MS) * Math.PI * 2);
              target.x += KICK_X * a;
              target.r += -KICK_DEG * a;
            }
          }
        }
      };

      const apply = () => {
        ring.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) rotate(${cur.r}deg)`;
        if (shadow) shadow.style.transform = `translateX(${cur.x * 0.85}px) scaleX(${1 - cur.y / 220})`;
        layoutCable(ring, cable, hero, cur.x, cur.y, cur.r);
      };

      const tick = (now: number) => {
        const dt = last ? Math.min(now - last, 64) : 16;
        last = now;
        computeTarget(now);
        const k = 1 - Math.exp(-dt / SMOOTH_MS); // frame-rate independent
        cur.x += (target.x - cur.x) * k;
        cur.y += (target.y - cur.y) * k;
        cur.r += (target.r - cur.r) * k;
        apply();

        // Mouse mode stops once settled; touch mode keeps swaying while visible.
        const settled =
          mode === "mouse" &&
          !pointer &&
          Math.abs(cur.x) < 0.05 &&
          Math.abs(cur.y) < 0.05 &&
          Math.abs(cur.r) < 0.005;
        if (settled || !visible) {
          if (settled) {
            ring.style.transform = "";
            if (shadow) shadow.style.transform = "";
            rest();
          }
          raf = 0;
          last = 0;
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      const wake = () => {
        if (!raf && visible) raf = requestAnimationFrame(tick);
      };

      const cleanups: (() => void)[] = [];
      const on = <K extends keyof WindowEventMap>(
        target: Window | Document | HTMLElement,
        type: K | string,
        fn: (e: never) => void,
        opts?: AddEventListenerOptions,
      ) => {
        target.addEventListener(type, fn as EventListener, opts);
        cleanups.push(() => target.removeEventListener(type, fn as EventListener, opts));
      };

      if (mode === "mouse") {
        on(window, "pointermove", (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          pointer = { x: e.clientX, y: e.clientY };
          wake();
        }, { passive: true });
        const release = () => {
          pointer = null; // swing back to rest
          wake();
        };
        on(document, "mouseout", (e: globalThis.MouseEvent) => {
          if (!e.relatedTarget) release(); // left the viewport
        });
        on(window, "blur", release);
      } else {
        // Touch: tap kicks the ring toward the tapped side; dragging pulls it.
        on(hero, "pointerdown", (e: PointerEvent) => {
          if (e.pointerType === "mouse") return;
          const { cx } = ringCentre();
          kick = { start: performance.now(), dir: e.clientX >= cx ? 1 : -1 };
          pointer = { x: e.clientX, y: e.clientY };
          wake();
        }, { passive: true });
        on(hero, "pointermove", (e: PointerEvent) => {
          if (e.pointerType === "mouse" || !pointer) return;
          pointer = { x: e.clientX, y: e.clientY };
        }, { passive: true });
        const lift = () => {
          pointer = null;
        };
        on(hero, "pointerup", lift);
        on(hero, "pointercancel", lift); // browser took over for scrolling

        // Only animate while the hero is on screen.
        const io = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          wake();
        });
        io.observe(hero);
        cleanups.push(() => io.disconnect());
        wake();
      }

      return () => {
        cleanups.forEach((fn) => fn());
        cancelAnimationFrame(raf);
        ring.style.transform = "";
        if (shadow) shadow.style.transform = "";
        rest();
      };
    };

    const sync = () => {
      teardown?.();
      teardown = reduceQuery.matches ? null : setup(fineQuery.matches ? "mouse" : "touch");
    };
    sync();
    fineQuery.addEventListener("change", sync);
    reduceQuery.addEventListener("change", sync);

    return () => {
      fineQuery.removeEventListener("change", sync);
      reduceQuery.removeEventListener("change", sync);
      resizeObserver.disconnect();
      teardown?.();
    };
  }, []);

  const scrollToWorks = (e: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("works");
    if (!target) return;
    e.preventDefault();
    if (lenis) {
      // #works' scroll-mt-20 already clears the 80px navbar; Lenis honours scroll-margin.
      lenis.scrollTo(target, { duration: 1.4 });
    } else {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    }
  };

  return (
    <section
      ref={rootRef}
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-navy bg-[radial-gradient(ellipse_70%_60%_at_50%_38%,#1e293b_0%,#0f172a_70%)] text-white"
    >
      {/* 12-col drafting hairlines */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="container-arch h-full">
          <div className="grid h-full grid-cols-4 border-r border-white/[0.06] md:grid-cols-12">
            {Array.from({ length: 12 }, (_, i) => (
              <div
                key={i}
                className={`h-full border-l border-white/[0.06] ${i >= 4 ? "hidden md:block" : ""}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Beam clamp at the header edge — the cable hangs from here */}
      <span
        aria-hidden="true"
        className="absolute top-0 left-1/2 z-10 h-2 w-10 -translate-x-1/2 bg-slate-500"
      />

      {/* Everything below is in normal flow, so nothing can overlap on short screens. */}
      <div className="container-arch flex min-h-[calc(100svh-5rem)] flex-col pt-6 pb-8 md:pt-8 md:pb-10">
        {/* Corner details — top row on tablet/desktop; on phones they sit under the slogan */}
        <div
          className={`order-3 mt-8 flex flex-col gap-1 text-slate-400 sm:order-1 sm:mt-0 sm:flex-row sm:justify-between sm:gap-6 ${plex}`}
        >
          <p data-hero-enter>
            01 / Structural &amp; Architectural Practice · Annur · Coimbatore
          </p>
          <p data-hero-enter className="sm:text-right">
            Est. 2016 · <span className="tabular-nums">11.2333° N, 77.1000° E</span>
          </p>
        </div>

        {/* Ring stage */}
        <div className="order-1 flex flex-1 flex-col items-center justify-center sm:order-2 sm:pt-4">
          <div
            ref={assemblyRef}
            data-hero-enter
            className="@container relative w-[min(300px,80vw,calc((100svh-22rem)*0.86))] will-change-transform sm:w-[min(460px,85vw,calc((100svh-26rem)*0.86))] lg:w-[min(560px,85vw,calc((100svh-26rem)*0.86))]"
          >
            <div
              aria-hidden="true"
              ref={cableRef}
              className="absolute w-[3px] origin-top bg-[linear-gradient(90deg,#334155,#cbd5e1_45%,#475569)]"
            />

            {/* Company name behind the ring — at chain height so it reads through the chains.
                Phones size it to the ring (cqw); wider screens run it across the page. */}
            <div aria-hidden="true" className="absolute inset-x-0 top-2 aspect-[1446/1685]">
              <p className="absolute top-[40%] left-1/2 w-max -translate-x-1/2 -translate-y-1/2 bg-[linear-gradient(180deg,#f5e26a_0%,#c59b27_55%,#8a6116_100%)] bg-clip-text text-center font-montserrat leading-[0.88] font-extrabold tracking-[-0.02em] whitespace-nowrap text-transparent uppercase opacity-90 sm:top-[34%]">
                <span className="block text-[31cqw] sm:inline sm:text-[min(7.2vw,104px)]">Tama</span>
                <span className="block text-[11cqw] sm:ml-[0.3em] sm:inline sm:text-[min(7.2vw,104px)]">
                  Architectures
                </span>
              </p>
            </div>

            <div
              aria-hidden="true"
              ref={ringRef}
              className="relative mt-2 w-full select-none will-change-transform"
              style={{ transformOrigin: `${PIVOT.x * 100}% ${PIVOT.y * 100}%` }}
            >
              <Image
                src={RING_SRC}
                alt=""
                width={1446}
                height={1685}
                sizes="(min-width: 1024px) 560px, (min-width: 640px) 460px, 80vw"
                quality={85}
                preload
                loading="eager"
                fetchPriority="high"
                draggable={false}
                className="pointer-events-none h-auto w-full select-none"
              />
            </div>

            {/* Grounded floor shadow */}
            <div
              aria-hidden="true"
              ref={shadowRef}
              className="mx-auto mt-4 h-5 w-[70%] rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.55),rgba(0,0,0,0.18)_55%,transparent_72%)] sm:mt-6 sm:h-6"
            />
          </div>

          <p
            data-hero-enter
            className="mt-4 flex max-w-full items-center gap-3 font-serif text-[22px] whitespace-nowrap text-white/90 italic sm:mt-5 sm:gap-4 sm:text-3xl lg:text-4xl"
          >
            <span aria-hidden="true" className="h-px w-6 shrink-0 bg-gold sm:w-12" />
            From imagination to reality
            <span aria-hidden="true" className="h-px w-6 shrink-0 bg-gold sm:w-12" />
          </p>
        </div>
        <p className="sr-only">
          A riveted steel ring hangs from chains, with construction workers standing on its rim.
        </p>

        {/* Headline + scroll cue */}
        <div className="order-4 mt-8 flex flex-col gap-6 sm:order-3 sm:mt-10 sm:flex-row sm:items-end sm:justify-between">
          <h1
            id="hero-title"
            className="font-montserrat text-3xl leading-[1.02] font-extrabold tracking-[-0.03em] text-white uppercase sm:text-5xl"
          >
            {HEADLINE.map((line) => (
              <span key={line} className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
                <span data-hero-line className="block will-change-transform">
                  {line}
                </span>
              </span>
            ))}
          </h1>

          <a
            href="#works"
            onClick={scrollToWorks}
            data-hero-enter
            className={`group inline-flex min-h-11 shrink-0 items-center gap-3 self-start text-white transition-transform duration-150 active:scale-[0.98] focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-gold sm:self-auto ${plex}`}
          >
            <span
              aria-hidden="true"
              className="h-px w-10 origin-left bg-gold transition-transform duration-300 ease-arch group-hover:scale-x-150"
            />
            Scroll to explore works
            <span
              aria-hidden="true"
              className="text-gold transition-transform duration-300 ease-arch group-hover:translate-y-0.5"
            >
              ↓
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
