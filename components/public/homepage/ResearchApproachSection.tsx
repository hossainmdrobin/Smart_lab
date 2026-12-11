"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { ReactElement } from "react";

const STAGE_DURATION_MS = 2600;
const CENTER = 350;
const ORBIT_RADIUS = 294;

function polar(radius: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(rad),
    y: CENTER + radius * Math.sin(rad),
  };
}

function fmt(n: number): number {
  return Math.round(n * 10) / 10;
}

type Stage = {
  title: string;
  description: string;
  accent: string;
  icon: ReactElement;
};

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

const STAGES: Stage[] = [
  {
    title: "Scientific Questions",
    description:
      "Research begins with a focused question about a molecular or biological system, defining what needs to be investigated and why it matters.",
    accent: "#22D3EE",
    icon: (
      <svg {...iconProps()} className="h-6 w-6 lg:h-7 lg:w-7">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m15.5 15.5 4.8 4.8" />
        <path d="M9.4 9.2a1.5 1.5 0 1 1 2.1 1.4c-.6.2-1 .7-1 1.4" />
        <circle cx="10.5" cy="14.6" r="0.4" fill="currentColor" />
      </svg>
    ),
  },
  {
    title: "Molecular System Investigation",
    description:
      "The structure and properties of the molecular system are examined carefully to establish a sound basis for computational study.",
    accent: "#2DD4BF",
    icon: (
      <svg {...iconProps()} className="h-6 w-6 lg:h-7 lg:w-7">
        <path d="M7.6 7.8 10 11.5M13.5 10.8l2.2-1.4M11.5 14.8l1 2.4M14.5 15.5l2.3.6" />
        <circle cx="5.8" cy="6.2" r="2.4" />
        <circle cx="17.4" cy="7.8" r="2.1" />
        <circle cx="12" cy="12" r="2.6" />
        <circle cx="13.2" cy="18.2" r="2.3" />
        <circle cx="18.4" cy="16.4" r="1.8" />
      </svg>
    ),
  },
  {
    title: "Computational Modeling",
    description:
      "Mathematical and physical models represent the molecular system, allowing hypotheses to be explored and tested in silico.",
    accent: "#38BDF8",
    icon: (
      <svg {...iconProps()} className="h-6 w-6 lg:h-7 lg:w-7">
        <path d="M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Z" />
        <path d="M12 12 20 7.5M12 12 4 7.5M12 12v9" />
      </svg>
    ),
  },
  {
    title: "Molecular Interaction Analysis",
    description:
      "Interactions between molecules are analysed to understand binding behaviour and the mechanisms that govern molecular function.",
    accent: "#818CF8",
    icon: (
      <svg {...iconProps()} className="h-6 w-6 lg:h-7 lg:w-7">
        <circle cx="8.5" cy="12" r="4.8" />
        <circle cx="15.5" cy="12" r="4.8" />
        <circle cx="8.5" cy="12" r="0.5" fill="currentColor" />
        <circle cx="15.5" cy="12" r="0.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    title: "Simulation & Data Analysis",
    description:
      "Simulations produce trajectories and data, which are analysed for patterns in dynamics, energies, and molecular behaviour.",
    accent: "#34D399",
    icon: (
      <svg {...iconProps()} className="h-6 w-6 lg:h-7 lg:w-7">
        <path d="M3 12h3.5l1.8-5.5 3.4 11 2.2-5.5H21" />
        <path d="M4 20.5h16" opacity="0.55" />
      </svg>
    ),
  },
  {
    title: "Research Interpretation",
    description:
      "Results are interpreted and assessed with care. The conclusions refine understanding and give rise to the next scientific question.",
    accent: "#A78BFA",
    icon: (
      <svg {...iconProps()} className="h-6 w-6 lg:h-7 lg:w-7">
        <path d="M12 3a6 6 0 0 1 3.9 10.6c-.6.5-.9 1-.9 2.4H9c0-1.4-.3-1.9-.9-2.4A6 6 0 0 1 12 3Z" />
        <path d="M9.8 18.5h4.4M10.6 21h2.8" />
      </svg>
    ),
  },
];

type Pt = { x: number; y: number };

const NODE_POINTS: Pt[] = STAGES.map((_, i) =>
  polar(ORBIT_RADIUS, -90 + i * 60),
);

const SEGMENTS: { d: string; mid: Pt; midAngle: number }[] = STAGES.map(
  (_, i) => {
    const from = NODE_POINTS[i];
    const to = NODE_POINTS[(i + 1) % STAGES.length];
    const midAngle = -90 + i * 60 + 30;
    return {
      d: `M ${fmt(from.x)} ${fmt(from.y)} A ${ORBIT_RADIUS} ${ORBIT_RADIUS} 0 0 1 ${fmt(to.x)} ${fmt(to.y)}`,
      mid: polar(ORBIT_RADIUS, midAngle),
      midAngle,
    };
  },
);

const INNER_ORBIT_PATH = `M ${CENTER - 178} ${CENTER} A 178 178 0 1 1 ${CENTER + 178} ${CENTER} A 178 178 0 1 1 ${CENTER - 178} ${CENTER}`;

type SegmentState = "current" | "completed" | "upcoming" | "dim";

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

export default function ResearchApproachSection() {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot,
  );

  useEffect(() => {
    if (reducedMotion || hovered !== null) return;
    const id = window.setInterval(
      () => setActive((a) => (a + 1) % STAGES.length),
      STAGE_DURATION_MS,
    );
    return () => window.clearInterval(id);
  }, [reducedMotion, hovered]);

  const display = hovered ?? active;
  const stage = STAGES[display];

  function segmentState(i: number): SegmentState {
    if (hovered !== null) {
      if (i === hovered || i === (hovered + STAGES.length - 1) % STAGES.length) {
        return "current";
      }
      return "dim";
    }
    if (reducedMotion) return "completed";
    if (i === active) return "current";
    if (i < active) return "completed";
    return "upcoming";
  }

  const segmentOpacity: Record<SegmentState, number> = {
    current: 1,
    completed: 0.85,
    upcoming: 0.16,
    dim: 0.3,
  };

  return (
    <section
      aria-labelledby="research-approach-heading"
      className="relative overflow-hidden bg-[#0B192C] text-white"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(#0D9488_1px,transparent_1px)] [background-size:26px_26px] opacity-[0.07]"
      />
      <div
        aria-hidden="true"
        className="absolute -left-40 top-0 h-96 w-96 rounded-full bg-[#0E7C7B]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#06B6D4]/15 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] text-teal-300">
            RESEARCH APPROACH
          </span>
          <h2
            id="research-approach-heading"
            className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl"
          >
            An Iterative Cycle of Molecular Research
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            Each investigation follows a continuous cycle — findings from one
            stage inform the next, and interpretation leads back to new
            scientific questions.
          </p>
        </div>

        {/* Desktop / tablet orbital workflow */}
        <div
          className="relative mx-auto mt-10 hidden aspect-square w-full max-w-[720px] md:block"
          role="group"
          aria-label="Circular research workflow with six stages"
          onMouseLeave={() => setHovered(null)}
        >
          <svg
            viewBox="0 0 700 700"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="ra-center-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#0D9488" stopOpacity="0.35" />
                <stop offset="60%" stopColor="#06B6D4" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
              </radialGradient>
              {STAGES.map((s, i) => {
                const from = NODE_POINTS[i];
                const to = NODE_POINTS[(i + 1) % STAGES.length];
                return (
                  <linearGradient
                    key={s.title}
                    id={`ra-seg-${i}`}
                    gradientUnits="userSpaceOnUse"
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                  >
                    <stop offset="0%" stopColor={s.accent} />
                    <stop
                      offset="100%"
                      stopColor={STAGES[(i + 1) % STAGES.length].accent}
                    />
                  </linearGradient>
                );
              })}
            </defs>

            {/* Inner decorative orbits */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={178}
              fill="none"
              stroke="#2DD4BF"
              strokeOpacity="0.18"
              strokeWidth="1"
              strokeDasharray="2 7"
            />
            <circle
              cx={CENTER}
              cy={CENTER}
              r={232}
              fill="none"
              stroke="#38BDF8"
              strokeOpacity="0.1"
              strokeWidth="1"
              strokeDasharray="2 9"
            />

            {/* Base tracks */}
            {SEGMENTS.map((seg) => (
              <path
                key={`track-${seg.d}`}
                d={seg.d}
                fill="none"
                stroke="#E2E8F0"
                strokeOpacity="0.14"
                strokeWidth="2"
                strokeDasharray="3 7"
                strokeLinecap="round"
              />
            ))}

            {/* Progress overlays */}
            {SEGMENTS.map((seg, i) => {
              const state = segmentState(i);
              return (
                <path
                  key={`seg-${seg.d}`}
                  d={seg.d}
                  fill="none"
                  stroke={`url(#ra-seg-${i})`}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity={segmentOpacity[state]}
                  style={{
                    transition: "opacity 600ms ease",
                  }}
                >
                  {state === "current" && !reducedMotion ? (
                    <animate
                      attributeName="opacity"
                      values="0.55;1;0.55"
                      dur="2.6s"
                      repeatCount="indefinite"
                    />
                  ) : null}
                </path>
              );
            })}

            {/* Direction arrowheads at segment midpoints */}
            {SEGMENTS.map((seg, i) => (
              <polygon
                key={`arrow-${seg.d}`}
                points="-7,-4.5 6,0 -7,4.5"
                fill={STAGES[i].accent}
                opacity={segmentOpacity[segmentState(i)]}
                transform={`translate(${fmt(seg.mid.x)} ${fmt(seg.mid.y)}) rotate(${fmt(seg.midAngle + 90)})`}
              />
            ))}

            {/* Flowing particles along each segment */}
            {!reducedMotion &&
              SEGMENTS.map((seg, i) =>
                [0, 1].map((p) => (
                  <g key={`particle-${i}-${p}`}>
                    <animateMotion
                      dur="2.6s"
                      begin={`${-(i * 0.45 + p * 1.3)}s`}
                      repeatCount="indefinite"
                      path={seg.d}
                    />
                    <circle
                      r="7"
                      fill={STAGES[i].accent}
                      opacity={
                        segmentState(i) === "current"
                          ? 0.28
                          : segmentState(i) === "dim"
                            ? 0.08
                            : 0.18
                      }
                    />
                    <circle
                      r="3"
                      fill={STAGES[(i + 1) % STAGES.length].accent}
                      opacity={
                        segmentState(i) === "current"
                          ? 1
                          : segmentState(i) === "dim"
                            ? 0.3
                            : 0.6
                      }
                    />
                  </g>
                )),
              )}

            {/* Centre molecular visualisation */}
            <circle cx={CENTER} cy={CENTER} r="118" fill="url(#ra-center-glow)" />
            <g>
              {!reducedMotion ? (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from="0 350 350"
                  to="360 350 350"
                  dur="36s"
                  repeatCount="indefinite"
                />
              ) : null}
              <ellipse
                cx={CENTER}
                cy={CENTER}
                rx="150"
                ry="58"
                fill="none"
                stroke="#2DD4BF"
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeDasharray="3 6"
                transform="rotate(-24 350 350)"
              />
            </g>
            <g>
              {!reducedMotion ? (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from="360 350 350"
                  to="0 350 350"
                  dur="48s"
                  repeatCount="indefinite"
                />
              ) : null}
              <ellipse
                cx={CENTER}
                cy={CENTER}
                rx="168"
                ry="70"
                fill="none"
                stroke="#818CF8"
                strokeOpacity="0.25"
                strokeWidth="1"
                strokeDasharray="3 7"
                transform="rotate(32 350 350)"
              />
            </g>
            {!reducedMotion ? (
              <g>
                <animateMotion
                  dur="14s"
                  repeatCount="indefinite"
                  path={INNER_ORBIT_PATH}
                />
                <circle r="6" fill="#22D3EE" opacity="0.25" />
                <circle r="2.6" fill="#22D3EE" />
              </g>
            ) : null}

            <g stroke="#2DD4BF" strokeOpacity="0.55" strokeWidth="3">
              <line x1="350" y1="350" x2="296" y2="312" />
              <line x1="350" y1="350" x2="404" y2="316" />
              <line x1="350" y1="350" x2="322" y2="400" />
              <line x1="350" y1="350" x2="396" y2="394" />
              <line x1="350" y1="350" x2="350" y2="288" />
            </g>
            <circle cx="350" cy="350" r="24" fill="#0E7C7B" stroke="#5EEAD4" strokeWidth="2" />
            <circle cx="296" cy="312" r="14" fill="#0D9488" stroke="#2DD4BF" strokeWidth="1.5" />
            <circle cx="404" cy="316" r="12" fill="#0369A1" stroke="#38BDF8" strokeWidth="1.5" />
            <circle cx="322" cy="400" r="16" fill="#065F46" stroke="#34D399" strokeWidth="1.5" />
            <circle cx="396" cy="394" r="13" fill="#3730A3" stroke="#818CF8" strokeWidth="1.5" />
            <circle cx="350" cy="288" r="10" fill="#155E75" stroke="#22D3EE" strokeWidth="1.5" />
            <text
              x={CENTER}
              y={452}
              textAnchor="middle"
              fill="#94A3B8"
              fontSize="12"
              letterSpacing="3"
              fontFamily="ui-monospace, monospace"
            >
              MOLECULAR SYSTEM
            </text>
          </svg>

          {/* Nodes */}
          {STAGES.map((s, i) => {
            const pt = NODE_POINTS[i];
            const isDisplay = i === display;
            const isPast = hovered === null && !reducedMotion && i < active;
            return (
              <button
                key={s.title}
                type="button"
                aria-label={`Stage ${i + 1}: ${s.title}`}
                aria-current={isDisplay ? "step" : undefined}
                onMouseEnter={() => setHovered(i)}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                onClick={() => setActive(i)}
                className="group absolute z-10 flex w-36 flex-col items-center gap-2 rounded-2xl px-2 py-1 focus-visible:outline-none lg:w-44"
                style={{
                  left: `${(pt.x / 700) * 100}%`,
                  top: `${(pt.y / 700) * 100}%`,
                  transform: `translate(-50%, -50%) scale(${isDisplay ? 1.07 : 1})`,
                  transition: "transform 500ms ease",
                }}
              >
                <span className="relative">
                  {isDisplay && !reducedMotion ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full border motion-safe:animate-ping"
                      style={{ borderColor: s.accent, opacity: 0.5 }}
                    />
                  ) : null}
                  <span
                    className="relative flex h-14 w-14 items-center justify-center rounded-full border bg-[#0E2238]/95 shadow-lg backdrop-blur lg:h-16 lg:w-16"
                    style={{
                      color: s.accent,
                      borderColor: isDisplay ? s.accent : "rgba(255,255,255,0.16)",
                      boxShadow: isDisplay
                        ? `0 0 0 2px ${s.accent}55, 0 0 34px ${s.accent}66`
                        : isPast
                          ? `0 0 18px ${s.accent}33`
                          : "0 10px 24px rgba(2,6,17,0.45)",
                      opacity: isPast ? 0.85 : 1,
                      transition: "border-color 500ms ease, box-shadow 500ms ease, opacity 500ms ease",
                    }}
                  >
                    {s.icon}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute -right-3 -top-2 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold"
                    style={{
                      backgroundColor:
                        isDisplay || isPast ? s.accent : "#1E3A52",
                      color:
                        isDisplay || isPast ? "#0B192C" : "#94A3B8",
                      transition: "background-color 500ms ease, color 500ms ease",
                    }}
                  >
                    {i + 1}
                  </span>
                </span>
                <span
                  className={`text-center text-sm font-semibold leading-snug lg:text-[15px] ${
                    isDisplay ? "text-white" : "text-slate-300 group-hover:text-white"
                  }`}
                  style={{
                    textShadow: "0 2px 10px rgba(2,6,17,0.9)",
                    transition: "color 400ms ease",
                  }}
                >
                  {s.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Stage detail panel (desktop) */}
        <div className="mx-auto mt-8 hidden max-w-2xl md:block">
          <div
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-center backdrop-blur"
            aria-label={`Stage ${display + 1} of 6: ${stage.title}`}
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1"
              style={{
                backgroundColor: stage.accent,
                transition: "background-color 600ms ease",
              }}
            />
            <p
              className="font-mono text-xs font-semibold tracking-[0.25em]"
              style={{
                color: stage.accent,
                transition: "color 600ms ease",
              }}
            >
              STAGE {String(display + 1).padStart(2, "0")} / 06
            </p>
            <h3 className="mt-2 text-xl font-bold text-white">{stage.title}</h3>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {stage.description}
            </p>
            <div className="mt-5 flex items-center justify-center gap-2">
              {STAGES.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  aria-label={`Show stage ${i + 1}: ${s.title}`}
                  aria-current={i === display ? "step" : undefined}
                  onMouseEnter={() => setHovered(i)}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered(null)}
                  onClick={() => setActive(i)}
                  className="flex h-6 items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B192C]"
                >
                  <span
                    aria-hidden="true"
                    className="block h-2 rounded-full"
                    style={{
                      width: i === display ? "2rem" : "0.5rem",
                      backgroundColor:
                        i === display ? s.accent : "rgba(255,255,255,0.18)",
                      transition: "width 500ms ease, background-color 500ms ease",
                    }}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile vertical workflow */}
        <ol
          className="relative mx-auto mt-10 max-w-xl md:hidden"
          aria-label="Research workflow stages"
        >
          <span
            aria-hidden="true"
            className="absolute bottom-6 left-[27px] top-6 w-0.5 -translate-x-1/2 rounded bg-white/10"
          />
          <span
            aria-hidden="true"
            className="absolute left-[27px] top-6 w-0.5 -translate-x-1/2 rounded bg-gradient-to-b from-[#22D3EE] via-[#0D9488] to-[#A78BFA]"
            style={{
              height:
                reducedMotion || hovered !== null
                  ? `${(display / (STAGES.length - 1)) * 100}%`
                  : `calc((100% - 3rem) * ${display / (STAGES.length - 1)})`,
              maxHeight: "calc(100% - 3rem)",
              transition: reducedMotion
                ? undefined
                : "height 700ms ease",
            }}
          />
          {STAGES.map((s, i) => {
            const isDisplay = i === display;
            return (
              <li key={s.title} className="relative pb-4 last:pb-0">
                <button
                  type="button"
                  aria-label={`Stage ${i + 1}: ${s.title}`}
                  aria-current={isDisplay ? "step" : undefined}
                  onMouseEnter={() => setHovered(i)}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered(null)}
                  onClick={() => setActive(i)}
                  className="flex w-full items-start gap-4 rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55C6D8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B192C]"
                >
                  <span
                    aria-hidden="true"
                    className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border bg-[#0E2238]"
                    style={{
                      color: s.accent,
                      borderColor: isDisplay ? s.accent : "rgba(255,255,255,0.16)",
                      boxShadow: isDisplay
                        ? `0 0 24px ${s.accent}55`
                        : undefined,
                      transition:
                        "border-color 500ms ease, box-shadow 500ms ease",
                    }}
                  >
                    {s.icon}
                  </span>
                  <span
                    className="flex-1 rounded-xl border p-4"
                    style={{
                      borderColor: isDisplay
                        ? `${s.accent}88`
                        : "rgba(255,255,255,0.10)",
                      backgroundColor: isDisplay
                        ? "rgba(255,255,255,0.06)"
                        : "rgba(255,255,255,0.02)",
                      transition:
                        "border-color 500ms ease, background-color 500ms ease",
                    }}
                  >
                    <span
                      className="font-mono text-[11px] font-semibold tracking-[0.2em]"
                      style={{ color: s.accent }}
                    >
                      STAGE {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="mt-1 block font-semibold text-white">
                      {s.title}
                    </span>
                    <span className="mt-1.5 block text-sm leading-relaxed text-slate-300">
                      {s.description}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <p className="mx-auto mt-10 flex max-w-xl items-center justify-center gap-2 text-center text-sm text-slate-400">
          <svg {...iconProps()} className="h-4 w-4 shrink-0 text-teal-300">
            <path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v4h-4" />
          </svg>
          Research Interpretation informs new Scientific Questions — the cycle
          repeats.
        </p>
      </div>
    </section>
  );
}
