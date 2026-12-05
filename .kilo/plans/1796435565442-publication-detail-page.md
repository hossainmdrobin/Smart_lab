# Plan: Dedicated publication detail page

## Goal
Create a dedicated page for each publication at `/publications/[id]` (following existing convention, matching `/people/[id]` pattern).

## Files to change/create
1. Create `src/lib/services/publications.ts` with `getPublicationsDirectoryData` and `getPublicationDetailData`.
2. Create `app/publications/[id]/page.tsx` mirroring `app/people/[id]/page.tsx`, rendering full publication details (title, authors, journal, year, volume/issue/pages, DOI, publisher link, abstract, repository/dataset URLs) with notFound handling and metadata.

## Approach
- Reuse existing `Publication` model and `Setting` model.
- Filter published, non-deleted.
- Render details with back link to `/publications`.

## Validation
- Run tsc --noEmit and npm run lint.
