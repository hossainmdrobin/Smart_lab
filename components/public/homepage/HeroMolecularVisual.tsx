"use client";

import { useState } from "react";

interface DockingPoseData {
  pose: number;
  deltaG: number;
  rmsd: number;
  ki: string;
  le: number;
  cluster: string;
  hbonds: number;
  piStack: number;
  dx: number;
  dy: number;
  rot: number;
}

const DOCKING_POSES: DockingPoseData[] = [
  { pose: 1, deltaG: -9.8, rmsd: 0.0, ki: "64.2 nM", le: 0.38, cluster: "Top Pose (Cluster 1)", hbonds: 4, piStack: 2, dx: 0, dy: 0, rot: 0 },
  { pose: 2, deltaG: -9.4, rmsd: 0.8, ki: "126.5 nM", le: 0.36, cluster: "Cluster 1 (Rank 2)", hbonds: 4, piStack: 1, dx: 2, dy: -2, rot: 4 },
  { pose: 3, deltaG: -9.1, rmsd: 1.2, ki: "208.0 nM", le: 0.35, cluster: "Cluster 2 (Rank 1)", hbonds: 3, piStack: 2, dx: -3, dy: 3, rot: -6 },
  { pose: 4, deltaG: -8.8, rmsd: 1.5, ki: "348.0 nM", le: 0.34, cluster: "Cluster 2 (Rank 2)", hbonds: 3, piStack: 1, dx: 4, dy: 2, rot: 9 },
  { pose: 5, deltaG: -8.5, rmsd: 1.8, ki: "576.0 nM", le: 0.33, cluster: "Cluster 3 (Rank 1)", hbonds: 2, piStack: 1, dx: -4, dy: -3, rot: -13 },
  { pose: 6, deltaG: -8.3, rmsd: 2.0, ki: "812.0 nM", le: 0.32, cluster: "Cluster 3 (Rank 2)", hbonds: 2, piStack: 1, dx: 3, dy: -4, rot: 15 },
  { pose: 7, deltaG: -8.1, rmsd: 2.1, ki: "1.14 µM", le: 0.31, cluster: "Cluster 4 (Rank 1)", hbonds: 2, piStack: 0, dx: -5, dy: 4, rot: -18 },
  { pose: 8, deltaG: -8.0, rmsd: 2.3, ki: "1.36 µM", le: 0.31, cluster: "Cluster 4 (Rank 2)", hbonds: 1, piStack: 1, dx: 5, dy: 4, rot: 21 },
  { pose: 9, deltaG: -7.9, rmsd: 2.4, ki: "1.61 µM", le: 0.30, cluster: "Cluster 5 (Rank 1)", hbonds: 1, piStack: 0, dx: -6, dy: -5, rot: -24 },
];

function calcMdRmsd(t: number): number {
  const base = 1.62 - 1.37 * Math.exp(-t / 3.8);
  const fluctuation =
    0.08 * Math.sin(0.42 * t) +
    0.05 * Math.cos(0.95 * t) +
    0.04 * Math.sin(1.7 * t);
  return Math.round((base + fluctuation) * 100) / 100;
}

const MD_TIME_POINTS: [number, number][] = Array.from({ length: 51 }, (_, i) => {
  const t = i * 2;
  const rmsd = calcMdRmsd(t);
  const x = 42 + (t / 100) * 266;
  const y = 94 - (rmsd / 2.5) * 78;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
});

const MD_PATH_D = MD_TIME_POINTS.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt[0]} ${pt[1]}`).join(" ");
const MD_BAND_TOP = MD_TIME_POINTS.map((pt) => `${pt[0]} ${pt[1] - 3.5}`).join(" L ");
const MD_BAND_BOTTOM = [...MD_TIME_POINTS].reverse().map((pt) => `${pt[0]} ${pt[1] + 3.5}`).join(" L ");
const MD_BAND_D = `M ${MD_BAND_TOP} L ${MD_BAND_BOTTOM} Z`;

export default function HeroMolecularVisual() {
  const [tab, setTab] = useState<"docking" | "dft" | "md">("docking");

  // Preserved state per tab
  const [dockingPose, setDockingPose] = useState(1);
  const [dftIsovalue, setDftIsovalue] = useState(0.025);
  const [mdTime, setMdTime] = useState(64.0);

  const curPose = DOCKING_POSES[dockingPose - 1] ?? DOCKING_POSES[0];
  const curMdRmsd = calcMdRmsd(mdTime);
  const curMdTemp = (300.0 + 0.5 * Math.sin(1.1 * mdTime)).toFixed(1);

  // DFT dynamic visual properties based on isovalue
  const isovalueFactor = (0.050 - dftIsovalue) / 0.040; // 1.0 (at 0.010) down to 0.0 (at 0.050)
  const dftLobeRx = 20 + isovalueFactor * 14;
  const dftLobeRy = 14 + isovalueFactor * 10;
  const dftLobeOpacity = 0.40 + (1 - isovalueFactor) * 0.45;

  // MD scrubber coordinates
  const mdScrubberX = 42 + (mdTime / 100) * 266;
  const mdScrubberY = 94 - (curMdRmsd / 2.5) * 78;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-700 bg-[#0B192C] p-6 text-slate-200 shadow-2xl backdrop-blur-md">
      {/* Workstation Top Bar */}
      <div className="flex items-center justify-between border-b border-slate-700/80 pb-3">
        <div>
          <span className="font-mono text-xs text-[#06B6D4]">LALS.COMP // WORKSTATION</span>
          <h3 className="text-sm font-semibold text-white">In Silico Analysis Engine</h3>
        </div>
        <div
          role="tablist"
          aria-label="Computational methods"
          className="flex rounded-lg bg-slate-900/90 p-1 border border-slate-700"
        >
          {(["docking", "dft", "md"] as const).map((t) => (
            <button
              key={t}
              id={`tab-${t}`}
              role="tab"
              aria-selected={tab === t}
              aria-controls="method-panel"
              onClick={() => setTab(t)}
              className={`rounded px-2.5 py-1 text-xs font-medium uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                tab === t ? "bg-[#0D9488] text-white shadow-sm" : "text-slate-400 hover:text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Main Visual Display Container */}
      <div
        id="method-panel"
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        className="relative my-5 aspect-[16/10] rounded-xl border border-slate-800 bg-slate-950/70 p-4 flex flex-col justify-between overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#0D9488_1px,transparent_1px)] [background-size:20px_20px] opacity-10"
        />

        {/* Panel Header & Metrics */}
        <div className="relative z-10 flex items-start justify-between gap-2">
          <div>
            <span className="block text-[10px] font-mono tracking-wider text-slate-400 uppercase sm:text-[11px]">
              {tab === "docking" && "Receptor-Ligand Complex"}
              {tab === "dft" && "Frontier Molecular Orbitals (FMO)"}
              {tab === "md" && "100ns All-Atom Trajectory"}
            </span>
            <div className="mt-0.5 font-mono text-base font-bold text-[#06B6D4] sm:text-lg">
              {tab === "docking" && `ΔG = ${curPose.deltaG.toFixed(1)} kcal/mol`}
              {tab === "dft" && "ΔEgap = 3.42 eV"}
              {tab === "md" && `Backbone RMSD = ${curMdRmsd.toFixed(2)} Å`}
            </div>
            <div className="text-[10px] font-mono text-slate-400 sm:text-[11px]">
              {tab === "docking" && `Est. Ki = ${curPose.ki} · LE = ${curPose.le.toFixed(2)} kcal/mol/HA`}
              {tab === "dft" && "HOMO: -5.84 eV · LUMO: -2.42 eV · μ = 2.84 D"}
              {tab === "md" && `Time: ${mdTime.toFixed(1)} ns / 100 ns · Temp: ${curMdTemp} K`}
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-teal-500/30 bg-teal-500/10 px-2 py-0.5 text-[10px] font-mono font-medium text-teal-300 sm:text-xs">
            {tab === "docking" && curPose.cluster}
            {tab === "dft" && "SCF Converged (10⁻⁸ a.u.)"}
            {tab === "md" && (mdTime >= 12 ? "Equilibrated (NPT)" : "Equilibrating (NVT)")}
          </span>
        </div>

        {/* Central Graphic Area */}
        <div className="relative z-10 my-auto flex h-28 w-full items-center justify-center">
          {tab === "docking" && (
            <svg viewBox="0 0 320 120" className="h-full w-full" aria-hidden="true">
              {/* Pocket cavity backdrop and contours */}
              <path
                d="M 36 26 C 50 96, 95 112, 160 112 C 225 112, 270 96, 284 26"
                fill="none"
                stroke="#1E293B"
                strokeWidth="1.5"
              />
              <path
                d="M 46 34 C 60 90, 100 104, 160 104 C 220 104, 260 90, 274 34"
                fill="none"
                stroke="#334155"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />

              {/* Binding pocket key residues */}
              <g className="font-mono text-[8.5px]">
                {/* Asp189 (Acidic pocket anchor) */}
                <circle cx="58" cy="50" r="3.5" fill="#F43F5E" />
                <text x="24" y="53" fill="#94A3B8">Asp189</text>

                {/* Ser195 (Catalytic serine) */}
                <circle cx="160" cy="22" r="3.5" fill="#06B6D4" />
                <text x="160" y="14" textAnchor="middle" fill="#94A3B8">Ser195</text>

                {/* His57 (Catalytic histidine) */}
                <circle cx="262" cy="50" r="3.5" fill="#F59E0B" />
                <text x="270" y="53" fill="#94A3B8">His57</text>

                {/* Gly216 (Backbone contact) */}
                <circle cx="226" cy="98" r="3.5" fill="#38BDF8" />
                <text x="234" y="106" fill="#94A3B8">Gly216</text>
              </g>

              {/* Interaction Dashed Lines */}
              {/* Asp189 to Ligand -OH */}
              <line
                x1="58"
                y1="50"
                x2={98 + curPose.dx}
                y2={66 + curPose.dy}
                stroke="#06B6D4"
                strokeWidth="1.4"
                strokeDasharray="3 3"
                opacity={curPose.hbonds >= 2 ? 0.9 : 0.4}
              />
              <rect
                x="68"
                y="52"
                width="24"
                height="11"
                rx="2"
                fill="#0F172A"
                stroke="#0284C7"
                strokeWidth="0.7"
              />
              <text x="80" y="60.5" textAnchor="middle" fill="#38BDF8" className="font-mono text-[7px] font-bold">
                {(2.1 + curPose.rmsd * 0.25).toFixed(1)} Å
              </text>

              {/* Ser195 to Ligand =O */}
              <line
                x1="160"
                y1="22"
                x2={174 + curPose.dx}
                y2={46 + curPose.dy}
                stroke="#06B6D4"
                strokeWidth="1.4"
                strokeDasharray="3 3"
                opacity={curPose.hbonds >= 1 ? 0.9 : 0.4}
              />
              <rect
                x="156"
                y="28"
                width="24"
                height="11"
                rx="2"
                fill="#0F172A"
                stroke="#0284C7"
                strokeWidth="0.7"
              />
              <text x="168" y="36.5" textAnchor="middle" fill="#38BDF8" className="font-mono text-[7px] font-bold">
                {(1.9 + curPose.rmsd * 0.2).toFixed(1)} Å
              </text>

              {/* His57 to Ligand Ring / Heterocycle (π-π / aromatic) */}
              {curPose.piStack >= 1 && (
                <>
                  <line
                    x1="262"
                    y1="50"
                    x2={204 + curPose.dx}
                    y2={70 + curPose.dy}
                    stroke="#F59E0B"
                    strokeWidth="1.4"
                    strokeDasharray="3 3"
                    opacity={0.85}
                  />
                  <rect
                    x="224"
                    y="53"
                    width="24"
                    height="11"
                    rx="2"
                    fill="#0F172A"
                    stroke="#D97706"
                    strokeWidth="0.7"
                  />
                  <text x="236" y="61.5" textAnchor="middle" fill="#FBBF24" className="font-mono text-[7px] font-bold">
                    {(2.8 + curPose.rmsd * 0.3).toFixed(1)} Å
                  </text>
                </>
              )}

              {/* Gly216 to Ligand heterocycle */}
              {curPose.hbonds >= 3 && (
                <line
                  x1="226"
                  y1="98"
                  x2={204 + curPose.dx}
                  y2={94 + curPose.dy}
                  stroke="#38BDF8"
                  strokeWidth="1.4"
                  strokeDasharray="3 3"
                  opacity={0.8}
                />
              )}

              {/* Skeletal Ligand Structure */}
              <g
                transform={`translate(${curPose.dx}, ${curPose.dy}) rotate(${curPose.rot}, 160, 66)`}
                style={{ transition: "transform 300ms cubic-bezier(0.16, 1, 0.3, 1)" }}
              >
                {/* Aromatic core ring */}
                <polygon
                  points="126,66 134,52 150,52 158,66 150,80 134,80"
                  fill="#0B192C"
                  stroke="#E2E8F0"
                  strokeWidth="2"
                />
                <circle cx="142" cy="66" r="7" fill="none" stroke="#64748B" strokeWidth="1" strokeDasharray="2.5 2.5" />

                {/* -OH substituent */}
                <line x1="126" y1="66" x2="108" y2="66" stroke="#E2E8F0" strokeWidth="2" />
                <circle cx="104" cy="66" r="3.5" fill="#F43F5E" />
                <text x="96" y="62" fill="#F43F5E" className="font-mono text-[7px] font-bold">OH</text>

                {/* Linker to carbonyl */}
                <line x1="158" y1="66" x2="174" y2="66" stroke="#E2E8F0" strokeWidth="2" />
                <line x1="172" y1="66" x2="172" y2="48" stroke="#E2E8F0" strokeWidth="1.5" />
                <line x1="176" y1="66" x2="176" y2="48" stroke="#E2E8F0" strokeWidth="1.5" />
                <circle cx="174" cy="46" r="3.5" fill="#F43F5E" />

                {/* Amide bond */}
                <line x1="174" y1="66" x2="188" y2="76" stroke="#E2E8F0" strokeWidth="2" />
                <circle cx="188" cy="76" r="3.5" fill="#38BDF8" />

                {/* Heterocyclic tail */}
                <polygon
                  points="188,76 204,70 214,82 204,94 192,88"
                  fill="#0B192C"
                  stroke="#E2E8F0"
                  strokeWidth="1.8"
                />
                <circle cx="204" cy="70" r="2.5" fill="#38BDF8" />
                <circle cx="214" cy="82" r="2.5" fill="#38BDF8" />
              </g>
            </svg>
          )}

          {tab === "dft" && (
            <svg viewBox="0 0 320 120" className="h-full w-full" aria-hidden="true">
              <defs>
                <radialGradient id="dft-cyan-grad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.9" />
                  <stop offset="65%" stopColor="#06B6D4" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#0891B2" stopOpacity="0.15" />
                </radialGradient>
                <radialGradient id="dft-amber-grad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.9" />
                  <stop offset="65%" stopColor="#F59E0B" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#D97706" stopOpacity="0.15" />
                </radialGradient>
              </defs>

              {/* Energy Axis (eV) */}
              <line x1="30" y1="16" x2="30" y2="108" stroke="#475569" strokeWidth="1.5" />
              <line x1="26" y1="20" x2="30" y2="20" stroke="#475569" strokeWidth="1.5" />
              <line x1="26" y1="62" x2="30" y2="62" stroke="#475569" strokeWidth="1.5" />
              <line x1="26" y1="104" x2="30" y2="104" stroke="#475569" strokeWidth="1.5" />
              <text x="24" y="22" textAnchor="end" fill="#64748B" className="font-mono text-[7px]">-1 eV</text>
              <text x="24" y="64" textAnchor="end" fill="#64748B" className="font-mono text-[7px]">-4 eV</text>
              <text x="24" y="106" textAnchor="end" fill="#64748B" className="font-mono text-[7px]">-7 eV</text>

              {/* Auxiliary LUMO+1 Level */}
              <line x1="42" y1="20" x2="128" y2="20" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
              <text x="42" y="16" fill="#64748B" className="font-mono text-[7px]">LUMO+1 (-1.15 eV)</text>

              {/* LUMO Level (-2.42 eV) */}
              <line x1="40" y1="36" x2="132" y2="36" stroke="#06B6D4" strokeWidth="2.5" />
              <text x="40" y="30" fill="#06B6D4" className="font-mono text-[8.5px] font-bold">LUMO</text>
              <text x="132" y="30" textAnchor="end" fill="#94A3B8" className="font-mono text-[8.5px]">-2.42 eV</text>
              <rect x="74" y="32" width="24" height="8" fill="none" stroke="#06B6D4" strokeWidth="1" strokeDasharray="2 2" rx="1" />
              <text x="86" y="38" textAnchor="middle" fill="#67E8F9" className="font-mono text-[6px]">EMPTY</text>

              {/* HOMO Level (-5.84 eV) */}
              <line x1="40" y1="88" x2="132" y2="88" stroke="#0D9488" strokeWidth="2.5" />
              <text x="40" y="100" fill="#2DD4BF" className="font-mono text-[8.5px] font-bold">HOMO</text>
              <text x="132" y="100" textAnchor="end" fill="#94A3B8" className="font-mono text-[8.5px]">-5.84 eV</text>

              {/* Paired electron spins (↑↓) in HOMO */}
              {/* Spin up ↑ */}
              <path d="M 80 84 L 80 73 M 78 76 L 80 73 L 82 76" stroke="#22D3EE" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              {/* Spin down ↓ */}
              <path d="M 92 73 L 92 84 M 90 81 L 92 84 L 94 81" stroke="#2DD4BF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

              {/* Auxiliary HOMO-1 Level */}
              <line x1="42" y1="104" x2="128" y2="104" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
              <text x="42" y="113" fill="#64748B" className="font-mono text-[7px]">HOMO-1 (-6.71 eV)</text>

              {/* Double-headed Energy Gap Indicator */}
              <line x1="144" y1="40" x2="144" y2="84" stroke="#38BDF8" strokeWidth="1.5" />
              <polygon points="144,36 141.5,41 146.5,41" fill="#38BDF8" />
              <polygon points="144,88 141.5,83 146.5,83" fill="#38BDF8" />

              <rect x="146" y="53" width="58" height="17" rx="3" fill="#0F172A" stroke="#0284C7" strokeWidth="1" />
              <text x="175" y="65" textAnchor="middle" fill="#38BDF8" className="font-mono text-[8px] font-bold">
                ΔE = 3.42 eV
              </text>

              {/* Spatial Frontier Orbital Isosurface Display */}
              <g className="transition-all duration-300 ease-out">
                {/* Positive Wave Function Phase (+) Lobe */}
                <ellipse
                  cx="256"
                  cy={62 - dftLobeRy * 0.85}
                  rx={dftLobeRx}
                  ry={dftLobeRy}
                  fill="url(#dft-cyan-grad)"
                  opacity={dftLobeOpacity}
                  stroke="#22D3EE"
                  strokeWidth="1.4"
                />
                <text
                  x="256"
                  y={65 - dftLobeRy * 0.85}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  className="font-mono text-[11px] font-extrabold select-none pointer-events-none"
                >
                  +
                </text>

                {/* Negative Wave Function Phase (−) Lobe */}
                <ellipse
                  cx="256"
                  cy={62 + dftLobeRy * 0.85}
                  rx={dftLobeRx}
                  ry={dftLobeRy}
                  fill="url(#dft-amber-grad)"
                  opacity={dftLobeOpacity}
                  stroke="#FBBF24"
                  strokeWidth="1.4"
                />
                <text
                  x="256"
                  y={65 + dftLobeRy * 0.85}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  className="font-mono text-[11px] font-extrabold select-none pointer-events-none"
                >
                  −
                </text>

                {/* Nodal Plane (ψ = 0) */}
                <line x1="212" y1="62" x2="300" y2="62" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
                <text x="256" y="60" textAnchor="middle" fill="#94A3B8" className="font-mono text-[6.5px]">
                  Nodal Plane (ψ=0)
                </text>

                {/* Molecular Core Frame */}
                <line x1="238" y1="62" x2="274" y2="62" stroke="#E2E8F0" strokeWidth="2" />
                <circle cx="238" cy="62" r="3" fill="#38BDF8" stroke="#0F172A" strokeWidth="1" />
                <circle cx="274" cy="62" r="3" fill="#38BDF8" stroke="#0F172A" strokeWidth="1" />
              </g>
            </svg>
          )}

          {tab === "md" && (
            <svg viewBox="0 0 320 120" className="h-full w-full" aria-hidden="true">
              {/* Plot Background Grid & Ticks */}
              <line x1="42" y1="18" x2="308" y2="18" stroke="#1E293B" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="42" y1="49" x2="308" y2="49" stroke="#1E293B" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="42" y1="80" x2="308" y2="80" stroke="#1E293B" strokeWidth="1" strokeDasharray="3 3" />

              {/* Y-Axis Labels */}
              <text x="38" y="21" textAnchor="end" fill="#64748B" className="font-mono text-[7.5px]">2.5 Å</text>
              <text x="38" y="52" textAnchor="end" fill="#64748B" className="font-mono text-[7.5px]">1.5 Å</text>
              <text x="38" y="83" textAnchor="end" fill="#64748B" className="font-mono text-[7.5px]">0.5 Å</text>

              {/* Axes lines */}
              <line x1="42" y1="14" x2="42" y2="94" stroke="#475569" strokeWidth="1.2" />
              <line x1="42" y1="94" x2="308" y2="94" stroke="#475569" strokeWidth="1.2" />

              {/* X-Axis Time Ticks & Labels */}
              <text x="42" y="105" textAnchor="middle" fill="#64748B" className="font-mono text-[7.5px]">0ns</text>
              <text x="108" y="105" textAnchor="middle" fill="#64748B" className="font-mono text-[7.5px]">25ns</text>
              <text x="175" y="105" textAnchor="middle" fill="#64748B" className="font-mono text-[7.5px]">50ns</text>
              <text x="241" y="105" textAnchor="middle" fill="#64748B" className="font-mono text-[7.5px]">75ns</text>
              <text x="308" y="105" textAnchor="middle" fill="#64748B" className="font-mono text-[7.5px]">100ns</text>

              {/* Stable Plateau reference line (~1.62 Å) */}
              <line x1="85" y1="43.5" x2="308" y2="43.5" stroke="#0D9488" strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />
              <text x="306" y="40" textAnchor="end" fill="#2DD4BF" className="font-mono text-[7px]" opacity="0.8">
                Plateau ~1.62 Å
              </text>

              {/* Confidence / Variance Envelope */}
              <path d={MD_BAND_D} fill="#0D9488" fillOpacity="0.15" />

              {/* Main Simulation Trajectory Curve */}
              <path
                d={MD_PATH_D}
                fill="none"
                stroke="#06B6D4"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Interactive Scrubber Line */}
              <line
                x1={mdScrubberX}
                y1="14"
                x2={mdScrubberX}
                y2="94"
                stroke="#2DD4BF"
                strokeWidth="1.4"
                strokeDasharray="2 2"
              />

              {/* Dynamic Tracking Node at (t, RMSD) */}
              <circle
                cx={mdScrubberX}
                cy={mdScrubberY}
                r="6"
                fill="#06B6D4"
                fillOpacity="0.25"
                stroke="#22D3EE"
                strokeWidth="1"
              />
              <circle
                cx={mdScrubberX}
                cy={mdScrubberY}
                r="3"
                fill="#FFFFFF"
                stroke="#06B6D4"
                strokeWidth="1.5"
              />

              {/* Floating Readout Flag */}
              <g
                transform={`translate(${
                  mdScrubberX > 245 ? mdScrubberX - 70 : mdScrubberX < 85 ? mdScrubberX + 6 : mdScrubberX - 32
                }, ${mdScrubberY < 32 ? mdScrubberY + 8 : mdScrubberY - 20})`}
              >
                <rect width="64" height="15" rx="3" fill="#0F172A" stroke="#0D9488" strokeWidth="0.8" />
                <text x="32" y="10.5" textAnchor="middle" fill="#5EEAD4" className="font-mono text-[7.5px] font-bold">
                  {curMdRmsd.toFixed(2)} Å @ {mdTime.toFixed(0)}ns
                </text>
              </g>
            </svg>
          )}
        </div>

        {/* Dynamic Interactive Slider Controls */}
        <div className="relative z-10 border-t border-slate-800/80 pt-2">
          {tab === "docking" && (
            <>
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>Conformational Pose Rank</span>
                <span className="text-slate-200">Pose {dockingPose} / 9 (RMSD {curPose.rmsd.toFixed(1)} Å)</span>
              </div>
              <input
                type="range"
                min="1"
                max="9"
                step="1"
                value={dockingPose}
                onChange={(e) => setDockingPose(parseInt(e.target.value, 10))}
                aria-label="Conformational Pose Rank"
                className="mt-1.5 w-full accent-[#0D9488] cursor-pointer"
              />
            </>
          )}

          {tab === "dft" && (
            <>
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>Isovalue Cutoff (|ψ|²)</span>
                <span className="text-slate-200">{dftIsovalue.toFixed(3)} e/Bohr³</span>
              </div>
              <input
                type="range"
                min="0.010"
                max="0.050"
                step="0.002"
                value={dftIsovalue}
                onChange={(e) => setDftIsovalue(parseFloat(e.target.value))}
                aria-label="Electron Density Isovalue"
                className="mt-1.5 w-full accent-[#0D9488] cursor-pointer"
              />
            </>
          )}

          {tab === "md" && (
            <>
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>Trajectory Timeline (0–100 ns)</span>
                <span className="text-slate-200">{mdTime.toFixed(1)} ns / 100.0 ns</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="0.5"
                value={mdTime}
                onChange={(e) => setMdTime(parseFloat(e.target.value))}
                aria-label="Trajectory Simulation Time"
                className="mt-1.5 w-full accent-[#0D9488] cursor-pointer"
              />
            </>
          )}
        </div>
      </div>

      {/* Domain-Specific Footer Metrics Grid */}
      <div className="grid grid-cols-3 gap-2 border-t border-slate-700/80 pt-3 font-mono text-[11px] text-slate-400">
        {tab === "docking" && (
          <>
            <div className="rounded bg-slate-900/60 p-2 border border-slate-800">
              <span className="block text-[10px] text-slate-500">ENGINE</span>
              <span className="text-white truncate block">AutoDock Vina v1.2</span>
            </div>
            <div className="rounded bg-slate-900/60 p-2 border border-slate-800">
              <span className="block text-[10px] text-slate-500">GRID BOX</span>
              <span className="text-white truncate block">24 × 24 × 24 Å</span>
            </div>
            <div className="rounded bg-slate-900/60 p-2 border border-slate-800">
              <span className="block text-[10px] text-slate-500">INTERACTIONS</span>
              <span className="text-[#06B6D4] truncate block">
                {curPose.hbonds} H-Bonds · {curPose.piStack} π-π
              </span>
            </div>
          </>
        )}

        {tab === "dft" && (
          <>
            <div className="rounded bg-slate-900/60 p-2 border border-slate-800">
              <span className="block text-[10px] text-slate-500">FUNCTIONAL</span>
              <span className="text-white truncate block">B3LYP / 6-311+G(d,p)</span>
            </div>
            <div className="rounded bg-slate-900/60 p-2 border border-slate-800">
              <span className="block text-[10px] text-slate-500">SOLVATION</span>
              <span className="text-white truncate block">SMD (Water)</span>
            </div>
            <div className="rounded bg-slate-900/60 p-2 border border-slate-800">
              <span className="block text-[10px] text-slate-500">SCF STATUS</span>
              <span className="text-[#06B6D4] truncate block">Converged (16 cycles)</span>
            </div>
          </>
        )}

        {tab === "md" && (
          <>
            <div className="rounded bg-slate-900/60 p-2 border border-slate-800">
              <span className="block text-[10px] text-slate-500">ENGINE</span>
              <span className="text-white truncate block">GROMACS 2024</span>
            </div>
            <div className="rounded bg-slate-900/60 p-2 border border-slate-800">
              <span className="block text-[10px] text-slate-500">FORCE FIELD</span>
              <span className="text-white truncate block">CHARMM36m + TIP3P</span>
            </div>
            <div className="rounded bg-slate-900/60 p-2 border border-slate-800">
              <span className="block text-[10px] text-slate-500">ENSEMBLE</span>
              <span className="text-[#06B6D4] truncate block">NPT (300K, 1.013 bar)</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
