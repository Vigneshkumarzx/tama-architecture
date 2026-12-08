"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { CATEGORIES, projects, type Category } from "@/data/projects";

type Filter = "All" | Category;
const FILTERS: readonly Filter[] = ["All", ...CATEGORIES];
const filterLabel = (f: Filter) => (f === "All" ? "All works" : f);

const mono = "font-mono text-[11px] leading-none tracking-[0.08em] uppercase";

/**
 * Asymmetric 2-column rhythm on the 12-col grid, repeating every 4 cards:
 *  [ 7 · 16:10 ][ 5 · 4:3 ↓ ]
 *  [ 5 · 4:3   ][ 7 · 16:10 ↓ ]   (↓ = dropped for a staggered editorial edge)
 */
const LAYOUT = [
  { span: "md:col-span-7", aspect: "aspect-[16/10]", drop: "", sizes: "(min-width: 768px) 58vw, 100vw" },
  { span: "md:col-span-5", aspect: "aspect-[4/3]", drop: "md:mt-28", sizes: "(min-width: 768px) 42vw, 100vw" },
  { span: "md:col-span-5", aspect: "aspect-[4/3]", drop: "", sizes: "(min-width: 768px) 42vw, 100vw" },
  { span: "md:col-span-7", aspect: "aspect-[16/10]", drop: "md:mt-28", sizes: "(min-width: 768px) 58vw, 100vw" },
] as const;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function SelectedWorks({ id = "works" }: { id?: string }) {
  const [filter, setFilter] = useState<Filter>("All");
  const visible = filter === "All" ? projects : projects.filter((p) => p.category === filter);

  const tabsRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const firstRender = useRef(true);

  // Sliding gold underline: transform-only (translateX + scaleX of a 100px bar).
  useIsoLayoutEffect(() => {
    const place = () => {
      const tabs = tabsRef.current;
      const bar = indicatorRef.current;
      const active = tabs?.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!tabs || !bar || !active) return;
      bar.style.transform = `translateX(${active.offsetLeft}px) scaleX(${active.offsetWidth / 100})`;
      bar.style.opacity = "1";
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [filter]);

  // Cards rise in when the filter changes (not on first paint).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-work-card]",
          { y: 28, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.7, ease: "power3.out", stagger: 0.07 },
        );
      });
    }, gridRef);
    return () => ctx.revert();
  }, [filter]);

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="-mt-px scroll-mt-20 border-y border-ink/12 py-28 md:py-40"
    >
      <div className="container-arch">
        {/* Header — 3/9 split */}
        <header className="grid grid-cols-4 gap-y-6 md:grid-cols-12">
          <p className={`col-span-4 pt-3 text-stone md:col-span-3 ${mono}`}>02 / Selected Works</p>
          <div className="col-span-4 md:col-span-9">
            <h2
              id={`${id}-title`}
              className="max-w-[14ch] font-serif text-5xl leading-[0.95] tracking-[-0.03em] text-ink md:text-7xl"
            >
              Built Archive &amp; Structural Commissions
            </h2>
            <p className="mt-6 max-w-[48ch] text-[14px] leading-[1.6] text-stone">
              Six commissions across Coimbatore, Tiruppur, Erode and the Nilgiris, from a 4,850
              sq.ft courtyard house to a 52,000 sq.ft fabric processing unit.
            </p>
          </div>
        </header>

        {/* Filter bar */}
        <div className="mt-16 flex flex-col gap-4 border-b border-slate-200 sm:flex-row sm:items-end sm:justify-between md:mt-20">
          <div
            ref={tabsRef}
            role="group"
            aria-label="Filter projects by category"
            className="relative -mb-px flex gap-6 overflow-x-auto sm:gap-10"
          >
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={(e) => {
                  setFilter(f);
                  e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
                }}
                className={`min-h-11 shrink-0 pb-3 font-montserrat text-[12px] font-bold tracking-[0.14em] whitespace-nowrap uppercase transition-[color,transform] duration-200 ease-arch active:scale-[0.98] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                  filter === f ? "text-navy" : "text-slate-400 hover:text-navy"
                }`}
              >
                {filterLabel(f)}
              </button>
            ))}
            <span
              ref={indicatorRef}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-[100px] origin-left bg-gold opacity-0 transition-transform duration-300 ease-arch"
            />
          </div>
          <p className={`pb-3 text-stone tabular-nums ${mono}`} aria-live="polite">
            {String(visible.length).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}{" "}
            projects
          </p>
        </div>

        {/* Editorial grid */}
        <ul
          ref={gridRef}
          className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 md:mt-16 md:grid-cols-12 md:gap-x-10 md:gap-y-20"
        >
          {visible.map((project, i) => {
            const L = LAYOUT[i % LAYOUT.length];
            return (
              <li key={project.id} data-work-card className={`${L.span} ${L.drop}`}>
                <Link
                  href={`/works/${project.slug}`}
                  className="group block rounded-none border border-slate-200 bg-white transition-transform duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                >
                  <div className={`relative ${L.aspect} overflow-hidden bg-plaster`}>
                    <Image
                      src={project.image.src}
                      alt={project.image.alt}
                      fill
                      sizes={L.sizes}
                      quality={85}
                      className="scale-100 object-cover transition-transform duration-500 ease-arch group-hover:scale-105 group-focus-visible:scale-105"
                    />
                    <span className={`absolute top-0 left-0 bg-navy px-3 py-2.5 text-white ${mono}`}>
                      {project.id} / {project.category}
                    </span>
                  </div>

                  <div className="border-t border-slate-200 px-5 py-5 md:px-6">
                    <div className="flex items-start justify-between gap-6">
                      <h3 className="font-montserrat text-lg leading-tight font-bold tracking-tight text-navy md:text-xl">
                        {project.title}
                      </h3>
                      <span
                        aria-hidden="true"
                        className="pt-0.5 font-montserrat text-lg font-bold text-gold transition-transform duration-300 ease-arch group-hover:translate-x-1.5"
                      >
                        →
                      </span>
                    </div>
                    <dl className={`mt-4 flex flex-wrap gap-x-5 gap-y-2 text-stone ${mono}`}>
                      <div className="flex gap-2">
                        <dt className="sr-only">Location</dt>
                        <dd>{project.location}</dd>
                      </div>
                      <div className="flex gap-2 border-l border-slate-200 pl-5">
                        <dt className="sr-only">Area</dt>
                        <dd className="text-navy tabular-nums">{project.area}</dd>
                      </div>
                      <div className="flex w-full gap-2 border-t border-slate-200 pt-3">
                        <dt className="text-slate-400">Structure</dt>
                        <dd className="text-navy">{project.structuralSystem}</dd>
                      </div>
                    </dl>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
