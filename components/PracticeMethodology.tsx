"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionDrawing from "@/components/SectionDrawing";

gsap.registerPlugin(ScrollTrigger);

const mono = "font-mono text-[11px] leading-none tracking-[0.08em] uppercase";
const monoSm = "font-mono text-[10px] leading-none tracking-[0.08em] uppercase";

const METRICS = [
  { value: 10, suffix: "+", label: "Years" },
  { value: 150, suffix: "+", label: "Projects" },
  { value: 100, suffix: "%", label: "Precision" },
];

const STATEMENT =
  "The structure is the architecture. Concrete stays as poured, walls are laterite cut within a day\u2019s haul, and every plan is shaded and cross-ventilated before a single fan is specified.";

const SERVICES = [
  {
    id: "01",
    title: "Building Approval Plans",
    detail: "DTCP and local-body statutory drawings, sanction files and follow-through to approval.",
  },
  {
    id: "02",
    title: "Bank Estimations",
    detail: "Detailed BOQ, structural valuation and technical reports for bank loan sanction.",
  },
  {
    id: "03",
    title: "Architectural Building Plans",
    detail: "2D floor plans, working drawings and 3D structural elevations.",
  },
  {
    id: "04",
    title: "Interior & Exterior Design & Consulting",
    detail: "Spatial planning, façade design, lighting and material selection.",
  },
  {
    id: "05",
    title: "Interior Work Execution",
    detail: "Turnkey joinery, false ceiling, flooring and site supervision.",
  },
];

const WHATSAPP_URL = "https://wa.me/919655859595";

const PHASES = [
  {
    phase: "Phase 01",
    span: "Weeks 01–06",
    title: "Geotechnical & Structural Analysis",
    items: [
      {
        name: "Soil bearing capacity",
        detail:
          "SPT bore logs and plate-load tests to 6M before footing design. Founding depth comes from the test, not a rule of thumb.",
      },
      {
        name: "RCC frame optimization",
        detail:
          "Column grid and beam depths iterated against actual loads. Steel tonnage reported per sq.ft at every revision.",
      },
      {
        name: "Passive solar orientation",
        detail:
          "Sun-path study per site. Long façades turned north–south, overhangs sized to the equinox sun.",
      },
    ],
    output: "Structural design basis report",
  },
  {
    phase: "Phase 02",
    span: "Weeks 06–14",
    title: "Material & Formwork Precision",
    items: [
      {
        name: "Board-formed concrete",
        detail:
          "Sawn-pine shuttering with the tie-rod grid set out on the drawing before the first pour.",
      },
      {
        name: "Local laterite & granite",
        detail:
          "Laterite cut within 120 km of site; granite plinths quarried and dressed in the region.",
      },
      {
        name: "MEP clash detection",
        detail:
          "Ducts, sleeves and conduits modelled into the structure and cleared before reinforcement is fixed.",
      },
    ],
    output: "Issued-for-construction drawing set",
  },
  {
    phase: "Phase 03",
    span: "Months 04–18",
    title: "Turnkey Site Execution",
    items: [
      {
        name: "Milestone-locked bar bending schedules",
        detail:
          "Each pour released only against a checked BBS and a signed reinforcement inspection.",
      },
      {
        name: "Acoustic & thermal envelope testing",
        detail:
          "Thermal imaging and sound-transmission checks at handover, recorded against design targets.",
      },
    ],
    output: "As-built set + envelope test record",
  },
];

const SITE_PHOTO =
  "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=2400&q=85";

const clamp = (v: number) => Math.min(100, Math.max(0, v));

/* ------------------------------------------------------------------ */
/* Render-to-reality comparison slider                                 */
/* ------------------------------------------------------------------ */

function ComparisonSlider() {
  const [split, setSplit] = useState(50);
  const frameRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; active: boolean } | null>(null);

  const pct = Math.round(split);
  const readout = `CAD ${pct}% / SITE ${100 - pct}%`;

  const setFromClientX = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    setSplit(clamp(((clientX - rect.left) / rect.width) * 100));
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    // Touch waits for movement so a vertical scroll that starts here doesn't jump the split.
    const isTouch = e.pointerType !== "mouse";
    drag.current = { id: e.pointerId, active: !isTouch };
    if (!isTouch) setFromClientX(e.clientX);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    drag.current.active = true;
    setFromClientX(e.clientX);
  };

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    // Focus after the gesture: the mousedown that follows pointerdown would steal it to <body>.
    if (e.type === "pointerup" && drag.current.active) {
      handleRef.current?.focus({ preventScroll: true });
    }
    drag.current = null;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    const next =
      e.key === "ArrowLeft" || e.key === "ArrowDown"
        ? split - step
        : e.key === "ArrowRight" || e.key === "ArrowUp"
          ? split + step
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? 100
              : null;
    if (next === null) return;
    e.preventDefault();
    setSplit(clamp(next));
  };

  return (
    <figure className="mt-24 md:mt-32">
      <div
        ref={frameRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="relative aspect-[4/3] cursor-ew-resize md:aspect-video touch-pan-y overflow-hidden rounded-none border border-ink/15 bg-plaster select-none"
      >
        {/* Base — completed site */}
        <Image
          src={SITE_PHOTO}
          alt="Completed two-storey residence: rendered walls, cantilevered slabs with timber soffits and a pool terrace."
          fill
          sizes="(min-width: 1440px) 1360px, 100vw"
          quality={85}
          draggable={false}
          className="object-cover"
        />

        {/* Top — CAD section, clipped to the left of the divider */}
        <div
          className="absolute inset-0 bg-plaster"
          style={{ clipPath: `inset(0% ${100 - split}% 0% 0%)` }}
        >
          {/* Swaps between a 4:3 phone sheet and the full 16:9 sheet at md. */}
          <div className="absolute inset-0 text-ink">
            <SectionDrawing />
          </div>
        </div>

        {/* Corner labels */}
        <span className={`pointer-events-none absolute top-3 left-3 bg-limestone/90 px-2 py-1.5 text-ink md:top-4 md:left-4 ${monoSm}`}>
          01 / <span className="hidden sm:inline">Architectural 3D </span>Section<span className="hidden sm:inline"> &amp; Render</span>
        </span>
        <span className={`pointer-events-none absolute top-3 right-3 bg-ink/85 px-2 py-1.5 text-limestone md:top-4 md:right-4 ${monoSm}`}>
          02 / <span className="hidden sm:inline">Completed </span>Site<span className="hidden sm:inline"> Execution</span>
        </span>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-3 left-3 bg-limestone/90 px-2 py-1.5 text-ink tabular-nums md:bottom-4 md:left-4 ${monoSm}`}
        >
          {readout}
        </span>

        {/* Divider — moved with transform, not `left` */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-full"
          style={{ transform: `translateX(${split}%)` }}
        >
          <span className="absolute inset-y-0 left-0 w-px -translate-x-1/2 bg-brass" />
          <div
            ref={handleRef}
            role="slider"
            tabIndex={0}
            aria-label="Compare CAD section with completed site"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-valuetext={readout}
            aria-orientation="horizontal"
            onKeyDown={onKeyDown}
            className={`pointer-events-auto absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-none border border-ink bg-ink px-3 py-2 whitespace-nowrap text-limestone outline-none transition-transform duration-150 active:scale-[0.98] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-brass ${monoSm}`}
          >
            {"DRAG <->"}
          </div>
        </div>
      </div>
      <figcaption className={`mt-3 flex justify-between text-stone ${mono}`}>
        <span>Courtyard house, section B-B against site photograph</span>
        <span className="hidden sm:inline">Arrow keys adjust</span>
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Practice + Methodology                                              */
/* ------------------------------------------------------------------ */

export default function PracticeMethodology() {
  const methodologyRef = useRef<HTMLElement>(null);
  const practiceRef = useRef<HTMLElement>(null);

  // Practice: scroll-scrubbed word illumination + count-up metrics.
  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-word]",
          { color: "#94a3b8" },
          {
            color: "#0f172a",
            ease: "none",
            stagger: 0.1,
            scrollTrigger: {
              trigger: "[data-statement]",
              start: "top 80%",
              end: "bottom 45%",
              scrub: 1,
            },
          },
        );

        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const target = Number(el.dataset.count);
          const counter = { v: 0 };
          gsap.to(counter, {
            v: target,
            duration: 1.6,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
            onStart: () => void (el.textContent = "0"),
            onUpdate: () => void (el.textContent = String(Math.round(counter.v))),
          });
          el.textContent = "0";
        });
      });
    }, practiceRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-phase]", {
          y: 40,
          autoAlpha: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: { trigger: "[data-phase-grid]", start: "top 80%", once: true },
        });
      });
    }, methodologyRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* Practice overview — -mt-px collapses into SelectedWorks' bottom hairline */}
      <section
        ref={practiceRef}
        id="practice"
        aria-labelledby="practice-title"
        className="-mt-px scroll-mt-20 border-t border-ink/12 py-28 md:py-40"
      >
        <div className="container-arch">
          <div className="grid grid-cols-4 gap-y-8 md:grid-cols-12">
            <p className={`col-span-4 pt-3 text-stone md:col-span-3 ${mono}`}>
              03 / Practice &amp; Execution
            </p>
            <div className="col-span-4 md:col-span-9">
              <h2 id="practice-title" className="sr-only">
                Practice
              </h2>
              {/* Words start navy in HTML (no-JS / reduced motion); GSAP scrubs slate → navy. */}
              <p
                data-statement
                className="max-w-[30ch] font-montserrat text-3xl leading-[1.12] font-semibold tracking-[-0.02em] text-navy md:text-5xl"
              >
                {STATEMENT.split(" ").map((word, i) => (
                  <span key={i} data-word>
                    {word}{" "}
                  </span>
                ))}
              </p>

              <dl className="mt-16 grid grid-cols-1 border-t border-ink/12 sm:grid-cols-3">
                {METRICS.map(({ value, suffix, label }, i) => (
                  <div
                    key={label}
                    className={`flex flex-col-reverse gap-3 border-b border-ink/12 py-6 sm:border-b-0 sm:pr-6 ${
                      i > 0 ? "sm:border-l sm:pl-6" : ""
                    }`}
                  >
                    <dt className={`text-stone ${mono}`}>{label}</dt>
                    <dd className="font-montserrat text-5xl leading-none font-extrabold tracking-[-0.03em] text-navy tabular-nums md:text-6xl">
                      <span aria-hidden="true">
                        <span data-count={value}>{value}</span>
                        <span className="text-gold">{suffix}</span>
                      </span>
                      <span className="sr-only">
                        {value}
                        {suffix}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Scope of practice — 3/9 split, hairline cell grid */}
          <div className="mt-24 grid grid-cols-4 gap-y-8 md:mt-32 md:grid-cols-12">
            <div className={`col-span-4 flex flex-col gap-3 pt-3 md:col-span-3 ${mono}`}>
              <span className="text-stone">Scope of practice</span>
              <span className="text-brass">05 verticals</span>
            </div>
            <ul className="col-span-4 grid grid-cols-1 border-t border-l border-ink/12 sm:grid-cols-2 md:col-span-9 lg:grid-cols-3">
              {SERVICES.map(({ id, title, detail }) => (
                <li
                  key={id}
                  className="flex min-h-[220px] flex-col border-r border-b border-ink/12 p-6 md:p-8"
                >
                  <span className={`text-brass ${mono}`}>{id} /</span>
                  <h3 className="mt-6 font-serif text-[1.75rem] leading-[1.02] tracking-[-0.02em] text-ink md:text-3xl">
                    {title}
                  </h3>
                  <p className="mt-auto pt-6 text-[14px] leading-[1.6] text-stone">{detail}</p>
                </li>
              ))}
              <li className="flex min-h-[220px] border-r border-b border-ink/12 bg-ink text-limestone">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex w-full flex-col p-6 transition-transform duration-150 active:scale-[0.98] focus-visible:outline-1 focus-visible:-outline-offset-4 focus-visible:outline-brass md:p-8"
                >
                  <span className={`text-brass ${mono}`}>Not sure which applies?</span>
                  <span className="mt-6 font-serif text-[1.75rem] leading-[1.02] tracking-[-0.02em] md:text-3xl">
                    Send the plot details on WhatsApp
                  </span>
                  <span className={`mt-auto pt-6 text-limestone/70 transition-colors duration-200 ease-arch group-hover:text-limestone ${mono}`}>
                    +91 96558 59595{" "}
                    <span aria-hidden="true" className="inline-block transition-transform duration-200 ease-arch group-hover:translate-x-1">
                      →
                    </span>
                    <span className="sr-only"> (opens WhatsApp in a new tab)</span>
                  </span>
                </a>
              </li>
            </ul>
          </div>

          <ComparisonSlider />
        </div>
      </section>

      {/* Methodology */}
      <section
        ref={methodologyRef}
        id="methodology"
        aria-labelledby="methodology-title"
        className="scroll-mt-20 border-t border-ink/12 py-28 md:py-40"
      >
        <div className="container-arch">
          <header className="grid grid-cols-4 gap-y-6 md:grid-cols-12">
            <p className={`col-span-4 pt-3 text-stone md:col-span-3 ${mono}`}>04 / Methodology</p>
            <h2
              id="methodology-title"
              className="col-span-4 max-w-[18ch] font-serif text-5xl leading-[0.95] tracking-[-0.03em] text-ink md:col-span-9 md:text-7xl"
            >
              Three phases, each signed off before the next begins.
            </h2>
          </header>

          <ol data-phase-grid className="mt-20 grid grid-cols-1 border-y border-ink/12 md:grid-cols-3">
            {PHASES.map(({ phase, span, title, items, output }, i) => (
              <li
                key={phase}
                data-phase
                className={`flex flex-col py-10 md:px-8 md:py-12 ${
                  i > 0 ? "border-t border-ink/12 md:border-t-0 md:border-l" : "md:pl-0"
                } ${i === PHASES.length - 1 ? "md:pr-0" : ""}`}
              >
                <div className={`flex justify-between ${mono}`}>
                  <span className="text-brass">{phase}</span>
                  <span className="text-stone">{span}</span>
                </div>
                <h3 className="mt-8 font-serif text-3xl leading-[1] tracking-[-0.02em] text-ink lg:text-4xl">
                  {title}
                </h3>

                <ul className="mt-10 flex-1">
                  {items.map(({ name, detail }, j) => (
                    <li key={name} className="border-t border-ink/12 py-5">
                      <p className={`text-ink ${mono}`}>
                        <span className="text-stone">
                          {i + 1}.{j + 1}
                        </span>{" "}
                        {name}
                      </p>
                      <p className="mt-3 text-[14px] leading-[1.6] text-stone">{detail}</p>
                    </li>
                  ))}
                </ul>

                <p className={`border-t border-ink/12 pt-5 text-stone ${mono}`}>
                  Output — <span className="text-ink">{output}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
