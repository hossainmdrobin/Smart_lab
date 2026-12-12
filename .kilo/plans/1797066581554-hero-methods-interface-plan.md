# Plan: Distinct Computational Interfaces for Hero Section Tabs (Docking, DFT, MD)

## Goal
Transform the interactive workstation visual (`HeroMolecularVisual.tsx`) on the right side of the hero section so that each tab (**Docking**, **DFT**, **MD**) renders a scientifically accurate, visually distinct, and interactive interface specific to its computational domain, rather than sharing a generic affinity slider and placeholder curve.

## Affected Files
- `components/public/homepage/HeroMolecularVisual.tsx` (primary component)

---

## Detailed Specifications per Interface

### 1. Docking Tab (Molecular Docking & Ligand Binding)
- **Domain Focus:** Receptor-ligand active site binding, scoring functions, and pose clustering.
- **Header & Metrics:**
  - Subtitle: `RECEPTOR-LIGAND COMPLEX`
  - Badge: `Top Pose (Cluster 1)`
  - Primary Metric: `ΔG = -9.8 kcal/mol` (Binding Affinity)
  - Secondary Metrics: Estimated `Ki = 64.2 nM`, Ligand Efficiency `LE = 0.38 kcal/mol/HA`
- **Central Graphic (SVG):**
  - Active site binding pocket cavity contour with surrounding key amino acid residues (`Asp189`, `Ser195`, `His57`, `Gly216`).
  - Skeletal ligand structure positioned in the catalytic pocket.
  - Dashed interaction lines representing hydrogen bonds (cyan) and hydrophobic/π-π contacts (amber) with distance callouts (`2.1 Å`, `2.8 Å`).
- **Interactive Control:**
  - Pose rank selector / slider (Poses 1 to 9), updating the binding energy `ΔG` (-9.8 down to -7.9 kcal/mol), RMSD to pose 1 (0.0 to 2.4 Å), and active interaction count.
- **Footer Metrics:**
  - `ENGINE`: AutoDock Vina v1.2
  - `GRID BOX`: 24 × 24 × 24 Å
  - `INTERACTIONS`: 4 H-Bonds · 2 π-π

---

### 2. DFT Tab (Density Functional Theory & Quantum Electronic Structure)
- **Domain Focus:** Quantum electronic structure, molecular orbitals, electron density, and band gap reactivity.
- **Header & Metrics:**
  - Subtitle: `FRONTIER MOLECULAR ORBITALS (FMO)`
  - Badge: `SCF Converged (10⁻⁸ a.u.)`
  - Primary Metric: `ΔEgap = 3.42 eV` (HOMO-LUMO Energy Gap)
  - Secondary Metrics: `HOMO = -5.84 eV`, `LUMO = -2.42 eV`, `Dipole μ = 2.84 D`
- **Central Graphic (SVG):**
  - Molecular orbital energy level diagram:
    - High-energy unoccupied LUMO line (`-2.42 eV`) with unoccupied orbital indicators.
    - Low-energy occupied HOMO line (`-5.84 eV`) with paired electron spin arrows (`↑↓`).
    - Double-headed vertical gap indicator with `ΔE = 3.42 eV` callout.
    - Schematic orbital lobes (electron density isosurfaces in cyan and amber representing wave function phases).
- **Interactive Control:**
  - Isovalue / Electron density cutoff slider (ranging `0.010` to `0.050 e/Bohr³`), dynamically updating the orbital isovalue and visual contour opacity/radius.
- **Footer Metrics:**
  - `FUNCTIONAL`: B3LYP / 6-311+G(d,p)
  - `SOLVATION`: SMD (Water)
  - `SCF STATUS`: Converged (16 cycles)

---

### 3. MD Tab (Molecular Dynamics Simulation & Trajectory Dynamics)
- **Domain Focus:** Time-dependent structural stability, conformational fluctuations, and thermodynamic equilibration over a 100 ns trajectory.
- **Header & Metrics:**
  - Subtitle: `100ns ALL-ATOM TRAJECTORY`
  - Badge: `Equilibrated (NPT)`
  - Primary Metric: `Backbone RMSD = 1.64 Å` (Current conformational deviation)
  - Secondary Metrics: `Time = 64.0 ns / 100 ns`, `System Temp = 300.2 K`
- **Central Graphic (SVG):**
  - Time-series trajectory line graph:
    - X-axis: Time (0 to 100 ns).
    - Y-axis: Backbone RMSD (0 to 3.0 Å).
    - Realistic simulation curve showing steep relaxation/equilibration phase (0–15 ns) settling into a stable fluctuation plateau (~1.5–1.8 Å).
    - Semi-transparent confidence/variance band.
    - Interactive vertical scrubber line and tracking node at the current simulation timestamp.
- **Interactive Control:**
  - Trajectory playback/time slider (0 to 100 ns), allowing the user to scrub through the simulation timeline; the current timestamp, RMSD reading, and graph marker track smoothly with the slider.
- **Footer Metrics:**
  - `ENGINE`: GROMACS 2024
  - `FORCE FIELD`: CHARMM36m + TIP3P
  - `ENSEMBLE`: NPT (300K, 1.013 bar)

---

## Technical & UX Constraints
1. **Zero Layout Shift (CLS = 0):** Keep the visual container height and aspect ratio identical across all three tabs so switching tabs is instant and stable without content jumping.
2. **Accessibility & WCAG 2.2 AA:**
   - All sliders have accessible labels (`aria-label`) and visible focus outlines.
   - Contrast ratio for text and graphics meets WCAG AA standards against the dark `#0B192C` slate background.
   - Keyboard accessible tab switching and slider controls.
3. **No External Dependencies:** Implement using pure React state, inline SVG, and existing Tailwind CSS 4 utility classes.
4. **Tone & Accuracy:** Strictly adhere to academic, non-hyperbolic computational chemistry and biophysics nomenclature per `01-project-context.md`.

---

## Verification Plan
1. **Type Checking:** Run `npx tsc --noEmit` to ensure TypeScript strict mode compliance.
2. **Linting:** Run `npm run lint` to verify zero ESLint errors.
3. **Interactive Testing:**
   - Verify clicking `DOCKING`, `DFT`, and `MD` toggles to their respective unique interfaces.
   - Test interaction controls (Docking pose selector, DFT isovalue slider, MD trajectory scrubber) and ensure smooth metric updates.
   - Verify responsive behavior on mobile and desktop viewports.
