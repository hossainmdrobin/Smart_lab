# Plan: Next.js cache revalidation via revalidatePath()

## Goal
Make public homepage data (and detail pages) reflect CMS updates without a Vercel redeploy, by calling `revalidatePath()` from API Route Handlers after successful database mutations.

## Context (verified by inspection)

- Homepage (`app/page.tsx:20`) is a Server Component that calls `getHomepageData()` in `src/lib/services/homepage.ts`, which reads featured publications, featured projects, selected people, and settings directly from MongoDB via Mongoose. The rendered page is cached/prerendered and currently only updates on redeploy.
- CMS pages under `app/cms/*` are Client Components that mutate data via RTK Query mutations calling API Route Handlers under `app/api/*/route.ts`.
- API handlers perform DB mutations with auth (`requireUser`), Zod validation, and `handleApiError`; mutations run in POST/PUT/DELETE handlers (GET handlers are reads).
- Public detail pages exist for `/people/[id]` and `/publications/[id]` (Server Components). No public projects page exists (`app/projects` is absent).
- Settings are rendered in `SiteFooter` on the homepage and detail pages, so settings changes are homepage-relevant.
- No existing usage of `revalidatePath`/`revalidateTag` in the codebase.
- `next.config.ts` does not disable caching; no `export const dynamic` on the homepage.

## Decisions

1. Revalidation happens in API Route Handlers (server-side), never in Client Components — follows existing architecture; no Server Actions introduced.
2. Import `revalidatePath` from `next/cache` in each affected route handler.
3. Call `revalidatePath()` only after the DB mutation succeeds (after the `await`, before `return sendOk(...)`, inside the `try` block). If the DB operation throws, cache is NOT invalidated.
4. Preserve all existing auth, validation, and error-handling logic unchanged.
5. Revalidate `/` on every mutation affecting homepage content: people, publications, projects (create/update/delete), and settings upsert.
6. Revalidate detail paths `/people/${id}` and `/publications/${id}` on person/publication update and delete. No public project detail page exists, so project mutations only revalidate `/`.
7. News and opportunities mutations are NOT revalidated — neither is rendered on the homepage (out of scope; can be added later if public pages are added).
8. No new dependencies; no changes to `next.config.ts`; no Server Component → Client Component conversions.

## Files to modify

1. `app/api/people/route.ts` — POST: add `revalidatePath("/")` after `Person.create` succeeds.
2. `app/api/people/[id]/route.ts` — PUT: add `revalidatePath("/")` + `revalidatePath("/people/${id}")` after successful update. DELETE: same after soft-delete.
3. `app/api/publications/route.ts` — POST: add `revalidatePath("/")` after `Publication.create` succeeds.
4. `app/api/publications/[id]/route.ts` — PUT: add `revalidatePath("/")` + `revalidatePath("/publications/${id}")`. DELETE: same.
5. `app/api/projects/route.ts` — POST: add `revalidatePath("/")` after `Project.create` succeeds.
6. `app/api/projects/[id]/route.ts` — PUT: add `revalidatePath("/")`. DELETE: add `revalidatePath("/")`.
7. `app/api/settings/route.ts` — POST (upsert): add `revalidatePath("/")` after `Setting.findOneAndUpdate` succeeds.

## Out of scope
- `app/api/news/*` and `app/api/opportunities/*` — not displayed on the homepage.
- Client-side RTK Query tag invalidation (already exists in RTK slices; not replaced by this plan).
- Disabling cache or forcing dynamic rendering on the homepage.

## Verification steps (for implementation agent)

1. `npx tsc --noEmit` — strict typecheck passes, zero errors.
2. `npm run lint` — ESLint passes, zero errors (unused imports/variables prohibited).
3. `npm run build` — `next build` succeeds.
4. Functional check: create/update/delete a person, publication, project, or setting from the CMS dashboard, then load `/` (and `/people/[id]`, `/publications/[id]`) and confirm fresh data appears without redeploy.

## How revalidation works after implementation

When an admin mutates data through the dashboard, the CMS Client Component calls the corresponding API Route Handler. The handler authenticates, validates, performs the Mongoose write, and only on success calls `revalidatePath("/")` (and the detail path where applicable). This purges the Next.js route cache for `/`; the next visitor request regenerates the homepage Server Component by re-running `getHomepageData()`, returning fresh data. Detail pages regenerate on their next request via `revalidatePath("/people/${id}")` / `revalidatePath("/publications/${id}")`. Failed mutations never touch the cache.
