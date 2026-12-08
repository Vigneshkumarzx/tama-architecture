---
name: emil-motion
description: High-craft motion design, weighty architectural physics, and snappy micro-interactions inspired by Emil Kowalski.
---

# Emil Kowalski Motion & Interaction Rules

Motion in an architectural website must feel like heavy limestone, raw concrete, and precision-engineered steel—never floaty, bouncy, or decorative.

## 1. Easing & Timing Discipline
- **Banned Easings:** Never use default `ease`, `ease-in-out`, or exaggerated spring bounces (`elastic`, `back.out` with high overshoot).
- **UI Micro-interactions (Hover, Focus, Modals):**
  - Duration: `200ms` to `350ms`.
  - Curve: `cubic-bezier(0.22, 1, 0.36, 1)` (fast initial response, smooth deceleration).
- **Architectural Scroll Reveals (Curtains, Masks, Typography):**
  - Duration: `900ms` to `1300ms`.
  - GSAP Ease: `power3.out` or `expo.out`.

## 2. Physical Micro-Interactions
- **Tactile Press:** Every clickable button or link must have `active:scale-[0.98]` with `transition-transform duration-150`.
- **Masked Line Reveals:** Headings do not fade in from `opacity: 0`. Wrap lines in `overflow-hidden` containers and translate Y from `105%` to `0%`.
- **Curtain Image Reveals:** Reveal architectural photography using `clip-path: inset(100% 0% 0% 0%)` animating to `inset(0% 0% 0% 0%)` while simultaneously scaling the inner image down from `1.08` to `1.0`.

## 3. Scroll Choreography (Lenis + ScrollTrigger)
- **Lenis Setup:** Configure Lenis with `lerp: 0.08` and `smoothWheel: true` for inertial weight.
- **Scrubbing:** When linking scroll to blueprint-to-reality transitions, use `scrub: 1` (1-second catch-up smoothing) instead of `scrub: true` so mouse-wheel steps feel fluid.
- **Interruptibility:** Never lock user scroll unexpectedly. Pinned horizontal sections must have clear progress indicators and smooth exit transitions.
