# Plan: Fix Research Approach flowchart (SVG arrows/layout)

## Goal
Correct the imperfect `ResearchApproachSection` SVG diagram by replacing node positions and edge routing so arrows point in the correct direction and no edges cross nodes awkwardly.

## Scope
- File: `components/public/homepage/ResearchApproachSection.tsx`
- No other files.

## Design decisions
- Keep SVG diagram, fix layout.
- Use a central hub: "Simulation and data analysis" (D) receives from three approaches (Molecular system investigation, Computational modeling, Molecular interaction analysis) and feeds "Research interpretation" and "Scientific questions".
- Node size: width 220, height 88. ViewBox 900x400.
- Node positions (top-left):
  - A Molecular system investigation: (70, 60)
  - B Computational modeling: (340, 60)
  - C Molecular interaction analysis: (610, 60)
  - D Simulation and data analysis: (340, 200)
  - E Research interpretation: (70, 320)
  - F Scientific questions: (610, 320)
- Edges (center to center) with arrowheads oriented to travel direction:
  - A(180,104) -> D(450,244)
  - B(450,104) -> D(450,244)
  - C(720,104) -> D(450,244)
  - D(450,244) -> E(180,364)
  - D(450,244) -> F(720,364)
- Arrowhead polygons placed at target ends, pointing along incoming direction.

## Validation
- `tsc --noEmit`, `npm run lint`.
- Visual check of SVG in browser (manual).

## Risks
- None significant; purely presentational.
