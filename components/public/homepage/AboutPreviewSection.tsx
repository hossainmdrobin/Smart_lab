"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { PointerEvent as ReactPointerEvent, ReactElement } from "react";

import Button from "@/components/ui/Button";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void): () => void {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getServerReducedMotionSnapshot(): boolean {
  return false;
}

function iconProps() {
  return {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
}

const PRINCIPLES: { title: string; description: string; icon: ReactElement }[] = [
  {
    title: "Methodological clarity",
    description:
      "Research questions and computational methods are defined with precision.",
    icon: (
      <svg {...iconProps()} className="h-5 w-5">
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="12" cy="12" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    title: "Reproducible analysis",
    description:
      "Analyses are structured so that results can be reproduced and checked.",
    icon: (
      <svg {...iconProps()} className="h-5 w-5">
        <path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v4h-4" />
      </svg>
    ),
  },
  {
    title: "Careful interpretation",
    description:
      "Computational results are interpreted with scientific caution.",
    icon: (
      <svg {...iconProps()} className="h-5 w-5">
        <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="3.2" />
      </svg>
    ),
  },
];

type Atom = { x: number; y: number; r: number; fill: string; stroke: string };

const ATOMS: Atom[] = [
  { x: 80, y: 210, r: 16, fill: "#0D9488", stroke: "#2DD4BF" },
  { x: 185, y: 125, r: 12, fill: "#0891B2", stroke: "#22D3EE" },
  { x: 265, y: 225, r: 22, fill: "#0E7C7B", stroke: "#5EEAD4" },
  { x: 365, y: 130, r: 13, fill: "#0369A1", stroke: "#38BDF8" },
  { x: 465, y: 215, r: 17, fill: "#065F46", stroke: "#34D399" },
  { x: 390, y: 315, r: 12, fill: "#3730A3", stroke: "#818CF8" },
  { x: 225, y: 325, r: 14, fill: "#155E75", stroke: "#22D3EE" },
  { x: 120, y: 300, r: 10, fill: "#134E4A", stroke: "#2DD4BF" },
];

const BONDS: { d: string; delay: number }[] = [
  { d: "M 80 210 Q 130 150 185 125", delay: 350 },
  { d: "M 185 125 Q 225 180 265 225", delay: 550 },
  { d: "M 80 210 Q 170 240 265 225", delay: 750 },
  { d: "M 265 225 Q 315 170 365 130", delay: 950 },
  { d: "M 365 130 Q 425 165 465 215", delay: 1150 },
  { d: "M 265 225 Q 330 280 390 315", delay: 1050 },
  { d: "M 390 315 Q 305 348 225 325", delay: 1250 },
  { d: "M 225 325 Q 170 322 120 300", delay: 1350 },
  { d: "M 120 300 Q 85 260 80 210", delay: 1450 },
  { d: "M 225 325 Q 238 275 265 225", delay: 1250 },
];

const PARTICLE_BONDS: { index: number; dur: string; accent: string }[] = [
  { index: 2, dur: "5s", accent: "#2DD4BF" },
  { index: 3, dur: "6s", accent: "#38BDF8" },
  { index: 5, dur: "7s", accent: "#818CF8" },
];

const HUB_ORBIT =
  "M 137 225 A 128 128 0 1 1 521 225 A 128 128 0 1 1 137 225";

export default function AboutPreviewSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot,
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shown = reducedMotion || inView;
  const revealTransition = reducedMotion
    ? ""
    : "transition-all duration-700 ease-out";
  const revealState = shown
    ? "translate-y-0 opacity-100"
    : "translate-y-6 opacity-0";

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (reducedMotion || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTilt({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    });
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="about-preview-heading"
      className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16"
    >
      <div className="grid items-center gap-12 md:grid-cols-2 lg:gap-16">
        <div>
          <div
            className={`${revealState} ${revealTransition}`}
            style={{ transitionDelay: "0ms" }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#0D9488]/30 bg-[#0D9488]/10 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] text-[#0E7C7B]">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#0D9488] motion-safe:animate-pulse"
              />
              ABOUT THE LABORATORY
            </span>
          </div>

          <h2
            id="about-preview-heading"
            className={`mt-5 text-3xl font-bold tracking-tight text-[#10243A] sm:text-4xl ${revealState} ${revealTransition}`}
            style={{ transitionDelay: "100ms" }}
          >
            About Our Laboratory
          </h2>
          <div
            aria-hidden="true"
            className={`mt-4 h-1 rounded-full bg-gradient-to-r from-[#0D9488] to-[#06B6D4] ${
              shown ? "w-28" : "w-0"
            } ${reducedMotion ? "" : "transition-all duration-1000 ease-out"}`}
            style={{ transitionDelay: "300ms" }}
          />

          <p
            className={`mt-5 text-lg leading-relaxed text-[#1E293B] ${revealState} ${revealTransition}`}
            style={{ transitionDelay: "200ms" }}
          >
            To investigate molecular and biological systems through
            computational methods and develop research that supports drug
            discovery and advances understanding in the life sciences.
          </p>
          <p
            className={`mt-4 text-base leading-relaxed text-[#64748B] ${revealState} ${revealTransition}`}
            style={{ transitionDelay: "300ms" }}
          >
            Our research philosophy emphasizes methodological clarity,
            reproducible analysis, and careful interpretation of computational
            results.
          </p>

          <ul className="mt-7 space-y-4">
            {PRINCIPLES.map((item, i) => (
              <li
                key={item.title}
                className={`group flex items-start gap-3.5 ${revealState} ${revealTransition}`}
                style={{ transitionDelay: `${400 + i * 120}ms` }}
              >
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#99F6E4] bg-teal-50 text-[#0E7C7B] transition-colors duration-300 group-hover:border-[#0D9488] group-hover:bg-[#0D9488] group-hover:text-white"
                >
                  {item.icon}
                </span>
                <span>
                  <span className="block text-[15px] font-semibold text-[#10243A]">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-[#64748B]">
                    {item.description}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          <div
            className={`mt-8 ${revealState} ${revealTransition}`}
            style={{ transitionDelay: "760ms" }}
          >
            <Button href="/about" variant="secondary" className="group">
              Learn More
              <span
                aria-hidden="true"
                className="ml-1.5 inline-block transition-transform duration-300 group-hover:translate-x-1"
              >
                &rarr;
              </span>
            </Button>
          </div>
        </div>

        <div
          className={`relative mt-4 md:mt-0 ${revealState} ${revealTransition}`}
          style={{ transitionDelay: "250ms" }}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        >
          <div
            aria-hidden="true"
            className="absolute -top-4 left-5 z-20 flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243A] shadow-lg"
          >
            <span
              className="h-2 w-2 rounded-full bg-[#0D9488] motion-safe:animate-pulse"
            />
            Laboratory of Algorithmic Life Sciences
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[#10243A] bg-[#0B192C] text-white shadow-[0_20px_45px_-18px_rgba(11,25,44,0.55)]">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(#0D9488_1px,transparent_1px)] [background-size:24px_24px] opacity-10"
            />
            <div
              aria-hidden="true"
              className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#06B6D4]/20 blur-3xl"
              style={
                reducedMotion
                  ? undefined
                  : {
                      transform: `translate(${-tilt.x * 14}px, ${-tilt.y * 10}px)`,
                      transition: "transform 250ms ease-out",
                    }
              }
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-[#0E7C7B]/25 blur-3xl"
              style={
                reducedMotion
                  ? undefined
                  : {
                      transform: `translate(${tilt.x * 10}px, ${tilt.y * 8}px)`,
                      transition: "transform 250ms ease-out",
                    }
              }
            />

            {!reducedMotion ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 z-10 w-1/3 bg-gradient-to-r from-transparent via-white/[0.09] to-transparent"
                style={{
                  transform: shown
                    ? "translateX(340%) skewX(-12deg)"
                    : "translateX(-140%) skewX(-12deg)",
                  transition: "transform 1600ms ease 700ms",
                }}
              />
            ) : null}

            <div className="relative flex items-center justify-between border-b border-white/10 px-5 py-4">
              <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#22D3EE]">
                MOLECULAR SYSTEMS &middot; IN SILICO
              </span>
              <span className="hidden items-center gap-1.5 font-mono text-[11px] text-slate-400 sm:flex">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse"
                />
                ANIMATED MODEL
              </span>
            </div>

            <div
              className="relative px-2 pt-2"
              style={
                reducedMotion
                  ? undefined
                  : {
                      transform: `translate3d(${tilt.x * 8}px, ${tilt.y * 6}px, 0)`,
                      transition: "transform 250ms ease-out",
                    }
              }
            >
              <svg
                viewBox="0 0 560 400"
                className="h-auto w-full"
                role="img"
                aria-label="Animated illustration of a molecular system, with atoms connected by bonds"
              >
                <defs>
                  <linearGradient
                    id="about-bond"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#2DD4BF" />
                    <stop offset="100%" stopColor="#22D3EE" />
                  </linearGradient>
                </defs>

                {/* Bonds drawing in as the section enters the viewport */}
                {BONDS.map((bond) => (
                  <path
                    key={bond.d}
                    d={bond.d}
                    pathLength={100}
                    fill="none"
                    stroke="url(#about-bond)"
                    strokeOpacity="0.8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    style={{
                      strokeDasharray: 100,
                      strokeDashoffset: shown ? 0 : 100,
                      transition: reducedMotion
                        ? undefined
                        : `stroke-dashoffset 1400ms ease ${bond.delay}ms`,
                    }}
                  />
                ))}

                {/* Rotating orbit rings around the central atom */}
                <g>
                  {!reducedMotion ? (
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from="0 265 225"
                      to="360 265 225"
                      dur="30s"
                      repeatCount="indefinite"
                    />
                  ) : null}
                  <ellipse
                    cx="265"
                    cy="225"
                    rx="112"
                    ry="44"
                    fill="none"
                    stroke="#2DD4BF"
                    strokeOpacity="0.4"
                    strokeWidth="1"
                    strokeDasharray="3 6"
                    transform="rotate(-20 265 225)"
                  />
                </g>
                <g>
                  {!reducedMotion ? (
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from="360 265 225"
                      to="0 265 225"
                      dur="42s"
                      repeatCount="indefinite"
                    />
                  ) : null}
                  <ellipse
                    cx="265"
                    cy="225"
                    rx="130"
                    ry="54"
                    fill="none"
                    stroke="#818CF8"
                    strokeOpacity="0.3"
                    strokeWidth="1"
                    strokeDasharray="3 7"
                    transform="rotate(30 265 225)"
                  />
                </g>

                {/* Particles travelling along bonds */}
                {!reducedMotion &&
                  PARTICLE_BONDS.map((p) => (
                    <g
                      key={p.index}
                      opacity={shown ? 1 : 0}
                      style={{
                        transition: "opacity 800ms ease 1400ms",
                      }}
                    >
                      <animateMotion
                        dur={p.dur}
                        begin={p.index % 2 === 0 ? "-1.2s" : "-2.6s"}
                        repeatCount="indefinite"
                        path={BONDS[p.index].d}
                      />
                      <circle r="7" fill={p.accent} opacity="0.25" />
                      <circle r="3" fill={p.accent} />
                    </g>
                  ))}

                {/* Electron orbiting the central atom */}
                {!reducedMotion ? (
                  <g opacity={shown ? 1 : 0} style={{ transition: "opacity 800ms ease 1600ms" }}>
                    <animateMotion
                      dur="12s"
                      repeatCount="indefinite"
                      path={HUB_ORBIT}
                    />
                    <circle r="6" fill="#22D3EE" opacity="0.25" />
                    <circle r="2.6" fill="#22D3EE" />
                  </g>
                ) : null}

                {/* Atoms */}
                {ATOMS.map((atom, i) => (
                  <g
                    key={`${atom.x}-${atom.y}`}
                    opacity={shown ? 1 : 0}
                    style={{
                      transition: reducedMotion
                        ? undefined
                        : `opacity 700ms ease ${600 + i * 110}ms`,
                    }}
                  >
                    <circle
                      cx={atom.x}
                      cy={atom.y}
                      r={atom.r * 2.1}
                      fill={atom.fill}
                      opacity="0.12"
                    >
                      {!reducedMotion ? (
                        <animate
                          attributeName="opacity"
                          values="0.06;0.18;0.06"
                          dur={`${3 + i * 0.4}s`}
                          begin={`${-i * 0.7}s`}
                          repeatCount="indefinite"
                        />
                      ) : null}
                    </circle>
                    <circle
                      cx={atom.x}
                      cy={atom.y}
                      r={atom.r}
                      fill={atom.fill}
                      stroke={atom.stroke}
                      strokeWidth="1.5"
                    />
                    <circle
                      cx={atom.x - atom.r * 0.35}
                      cy={atom.y - atom.r * 0.35}
                      r={atom.r * 0.28}
                      fill="#FFFFFF"
                      opacity="0.35"
                    />
                  </g>
                ))}
              </svg>
            </div>

            <div className="relative flex flex-wrap items-center justify-between gap-3 px-5 pb-5 pt-1">
              <span className="font-mono text-[11px] tracking-[0.18em] text-slate-400">
                STRUCTURE &middot; INTERACTION &middot; DYNAMICS
              </span>
              <span className="flex flex-wrap gap-2">
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300">
                  Computational methods
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300">
                  Drug discovery research
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
