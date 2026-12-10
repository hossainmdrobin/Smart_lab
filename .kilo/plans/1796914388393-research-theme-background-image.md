# Plan: Customizable background image for Research Theme

## Goal
Add a `background_image` field to the Research Theme model that lets CMS users select an image from the media library or upload a new one, and render that image centered (cover, center) as the background of each research theme card on the homepage Research Areas section.

## Decisions
- **Storage**: `backgroundImage` is an optional `mongoose.Schema.Types.ObjectId` ref to `Media` on `ResearchTheme`, consistent with `Project.image` (src/models/Project.ts:78). Stored on the model; populated to `{url, altText}` when read for the homepage.
- **CMS UI**: In `app/cms/research-themes/page.tsx`, add a media picker: (a) select an existing media item from `useGetMediaQuery()` (thumbnail grid / radio list), (b) upload a new image file directly to `POST /api/uploads` (Cloudinary) which creates a `Media` record, then auto-select it. Show a preview of the selected background image. The field is optional; deselecting removes it.
- **Homepage**: `ResearchAreasSection` becomes a server component receiving themes as props (Option A, confirmed by user). `getHomepageData()` fetches research themes sorted by `order, name` and populates `backgroundImage`. Each theme renders as a card: when `backgroundImage.url` exists, the card uses `bg-cover bg-center` with a contrast overlay and text on top; when unset, the card keeps its current bordered/white look. Theme `title`/`description` come from CMS; link to `/research?theme=<slug>`.
- **Validation**: Mongoose schema (required/optional, ref). Zod in API create/update schemas: `backgroundImage: z.string().optional()` with ObjectId validity refinement (400 on invalid).
- **No status field added** to ResearchTheme (out of scope); all themes are public.
- **No change to RTK slice** (uses generic `Record<string, unknown>`, passes `backgroundImage` through).

## Affected files
1. `src/models/ResearchTheme.ts` — add `backgroundImage?: Types.ObjectId` (ref `Media`) to interface + schema.
2. `app/api/research-themes/route.ts` — add `backgroundImage` to `createThemeSchema`.
3. `app/api/research-themes/[id]/route.ts` — add `backgroundImage` to `updateThemeSchema`.
4. `app/cms/research-themes/page.tsx` — media picker (select existing + upload new via `/api/uploads`), preview, store `backgroundImage` in form state.
5. `src/lib/services/homepage.ts` — add `researchThemes` to `getHomepageData()` output (fetch + populate `backgroundImage` url/altText).
6. `app/page.tsx` — pass `homepageData.researchThemes` to `ResearchAreasSection`.
7. `components/public/homepage/ResearchAreasSection.tsx` — convert to server component accepting `themes` prop; render each card with centered background image or fallback.

## Risks / edge cases
- Dangling reference if selected media is deleted: `populate` returns null; homepage falls back to no background (safe).
- Upload failure (Cloudinary/5MB/type limits already enforced in `/api/uploads`): show error in CMS form, keep previous selection.
- Empty CMS themes: section renders heading/intro with no cards (safe fallback).
- Text contrast over background image: use a dark overlay + Tailwind text colors to satisfy WCAG 2.2 AA contrast.

## Validation steps
- `tsc --noEmit` passes (strict mode).
- `npm run lint` passes with zero errors.
- CMS: create/edit a theme, pick existing media and upload a new image, confirm `backgroundImage` saved and preview shows.
- Homepage: theme with `backgroundImage` renders image centered as card background; theme without it renders current look.
- API returns 400 for invalid `backgroundImage` value.

## Open questions (none blocking)
None — Option A confirmed. Proceed to implementation.