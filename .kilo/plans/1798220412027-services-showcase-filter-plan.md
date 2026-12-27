# Plan: Services showcase with filtering and detail pages

## Goal

Add a "services" content collection and two public routes:

- `/services` — service showcase with filtering by type, keyword, and text search.
- `/services/[slug]` — individual service detail page.

Include the supporting model, API, RTK Query slice, CMS management, navigation, sitemap, metadata, and documentation needed to maintain the feature.

## Confirmed decisions

- Adapt the requested structure to codebase conventions. Mapping: `keyword[]` → `keywords`, `frequent_question[]` → `frequentlyAskedQuestions`, and `image` becomes an optional `Media` reference exposed as `{ id, url, altText }`.
- Add the fields required for the dynamic route and lifecycle: required unique `slug`, `status` (`draft` | `published` | `archived`, default `draft`), and soft delete (`isDeleted`). Public content is `published` and not deleted only.
- Full feature scope: model, API, RTK slice, public pages, CMS page/sidebar, header navigation, sitemap, and derived documentation. No homepage Services section unless requested separately.
- Filtering is server-rendered using URL query parameters (`type`, `keyword`, `q`), with server-side Mongoose filtering. The filter form uses a progressive-enhancement GET form.
- `type` is a required free-text string. The CMS form offers existing values as suggestions but allows custom values. `demoResult` is plain text rendered with line breaks; no HTML or Markdown.
- No fabricated or demo service content. Seed data stays empty for services; the CMS is the entry point. The empty state must be shown until the laboratory supplies approved content.

## Data model: `Service`

File: `src/models/Service.ts`

| Field | Type | Rules |
|-------|------|-------|
| `title` | String | Required, trimmed, 1–200 chars |
| `description` | String | Required, trimmed, 1–500 chars; short summary |
| `overview` | String | Required, trimmed, 1–5000 chars; longer explanation |
| `keywords` | String[] | Required, 1–20 items; each 1–60 chars; trimmed; case-insensitive deduplicated |
| `type` | String | Required, trimmed, 1–120 chars; free text |
| `image` | ObjectId → Media | Optional; validated ObjectId; empty string becomes undefined |
| `keyFeatures` | String[] | Required, 1–30 items; each 1–300 chars; trimmed |
| `demoResult` | String | Required, trimmed, 1–20000 chars; plain text |
| `frequentlyAskedQuestions` | Array<{ question, answer }> | Optional, max 20; question 1–300, answer 1–4000; both trimmed/non-empty when present |
| `slug` | String | Required, unique, lowercase URL-friendly (`^[a-z0-9]+(?:-[a-z0-9]+)*$`), max 200 |
| `status` | String | Required, enum `draft` \| `published` \| `archived`, default `draft`, indexed |
| `isDeleted` | Boolean | Default false |
| `createdAt`, `updatedAt` | Date | `timestamps: true` |

Indexes:

- Unique `slug`
- `{ status: 1, type: 1, createdAt: -1 }`
- `{ status: 1, keywords: 1 }` (multikey for keyword filtering)
- `{ status: 1, updatedAt: -1 }` if list sorting changes

Use the existing model guard pattern (`mongoose.models.Service ?? mongoose.model(...)`) and server-only imports.

Do not add relationships to ResearchTheme, Person, Project, or Publication in this feature; the requested service structure has none.

## API

Files: `app/api/services/route.ts`, `app/api/services/[id]/route.ts`

- `GET /api/services?type=&keyword=&q=&scope=admin`
  - Public: returns `{ data: Service[] }` for `status: "published"` and `isDeleted: { $ne: true }`, newest first.
  - `scope=admin` requires an authenticated admin/editor and returns all non-deleted records including drafts.
  - Filters: `type` and `keyword` case-insensitive; `q` searches `title`, `description`, `overview`, and `keyFeatures` with escaped, length-limited patterns. Combine with AND. No pagination initially.
- `GET /api/services/[id]` — public detail; returns the record only when published and not deleted; otherwise 404.
- `POST /api/services` — admin/editor; Zod validation; defaults `status` to `draft`; duplicate slug returns 409; creates and returns 201.
- `PUT /api/services/[id]` — admin/editor; partial update; validates; 404 when missing/deleted; 409 on duplicate slug; converts empty image to undefined.
- `DELETE /api/services/[id]` — admin/editor; soft deletes with `isDeleted: true`; 404 when missing/deleted.

Use the existing `requireUser`, Zod, `handleApiError`, and `sendOk` patterns. Map `SERVICE_UNAVAILABLE` to 503 in the error handler if extending it; never leak database details. Apply the existing per-user CMS write rate limit (e.g. 30/minute) to write endpoints. Call `revalidatePath("/services")` and the affected `/services/[slug]` path after writes.

Public pages do not use RTK Query; they use a server service layer consistent with People and Publications. RTK Query is used only by the CMS page.

## Public service layer

File: `src/lib/services/services.ts`

- `getServicesDirectoryData({ type, keyword, q })` returns:
  - `settings` via the existing homepage settings shape (contact email, privacy label/href, social links) for the footer.
  - `services`: public DTOs with `id`, `slug`, `title`, `description`, `overview`, `keywords`, `type`, `image` (`{ id, url, altText } | null`), `keyFeatures`, `demoResult`, `frequentlyAskedQuestions`, and `updatedAt`.
  - `facets`: distinct `type` and `keyword` values from published, non-deleted services so filter options remain useful when a filter is active.
- `getServiceDetailData(slug)` returns the published/non-deleted service or `null`, plus settings.
- Normalize with safe string/URL helpers. Map `image` from the populated Media document; if missing, return `null` so the UI shows a restrained placeholder, never fabricated imagery.
- Fetch settings and services with `Promise.all`; catch DB errors and return empty settings/services so the page renders a safe empty state.

## Public pages

### `app/services/page.tsx`

- Server Component. Next.js 16: `searchParams` is a Promise; await it.
- Metadata: `title: "Services | Laboratory of Algorithmic Life Sciences"`, description covering the service catalogue and Dhaka location.
- `export const dynamic = "force-dynamic"` so drafts never leak and filters reflect current data.
- Render: skip link, `SiteHeader`, `main#main-content`, `h1` "Services", intro, filter form, result count, grid/cards, empty state, `SiteFooter`.
- Filter form: server-rendered GET form to `/services` with `type` select, `keyword` select, `q` text input, and submit/clear controls. Use labels, a fieldset/legend where appropriate, visible focus, and active-filter indication. Clear-filters link removes query params.
- Cards: optional `next/image` (Cloudinary remote pattern already configured) with `sizes` and meaningful `alt` (Media altText or `${title} service image`); type badge; title link to `/services/[slug]`; short description; keyword tags; "View service" action. Keep one primary link per card to avoid nested interactive content.
- Empty states: no services at all versus no matches for the current filters, with a clear-filters action. Do not show placeholder service content.
- Responsive grid (mobile stacked, `md`/`lg` multi-column) and accessible results count.

### `app/services/[slug]/page.tsx`

- Server Component. `generateMetadata` awaits `params`, fetches the service, and returns title/description/Open Graph data. Unpublished, deleted, or unknown slugs call `notFound()`.
- Page: back link to `/services`; `h1` title; type and status-appropriate badges; optional image with alt text; description; overview; key features list; demo result as plain text (`whitespace-pre-line`, no `dangerouslySetInnerHTML`); FAQ section with each question as `h3` and answer paragraph (or native `<details>` if compactness is preferred); footer.
- Metadata uses the service title and a description derived from `description`/overview. Include Open Graph tags consistent with existing pages.
- No fabricated relationships or cross-links beyond the Services section and existing global navigation.

## CMS

File: `app/cms/services/page.tsx` (Client Component), plus RTK slice and store registration.

- Mirror the existing Projects/Publications CMS pattern: create/edit form, list table, loading/error/empty states, cancel, delete confirmation.
- Fields: title, slug (auto-suggest from title until manually edited; validate), type (text with datalist of existing types), description, overview, keywords (comma/newline separated), image (existing Media picker via `useGetMediaQuery` + `ImageUploadField`/`/api/uploads`, with preview and remove), keyFeatures (repeatable add/remove), demoResult (textarea), frequentlyAskedQuestions (repeatable question/answer pairs), status (draft/published/archived).
- Keywords parse/trim/deduplicate. FAQ and key feature lists validate non-empty entries server-side; the CMS should prevent saving invalid rows.
- `useGetServicesQuery` for the admin list (`scope=admin`), create/update/delete mutations; invalidate the `Services` tag. After save, reset the form and refresh list data.
- Soft delete only. Drafts appear in CMS but not on the public site.
- Add `{ href: "/cms/services", label: "Services" }` to `CmsSidebarWrapper`, e.g. after Projects or Research Themes.
- CMS access is protected by the existing `/cms/*` middleware; writes also enforce admin/editor roles server-side. Editors may manage services as content; they cannot manage users or settings.

## Navigation, sitemap, and docs

- Add `Services` to `SiteHeader` `NAV_ITEMS` after Research. Verify the desktop header fits at `lg`/`xl`; reduce gap or use a responsive modifier if needed. The mobile drawer shares the same array.
- `app/sitemap.ts`: add `/services` to static routes; query published, non-deleted services and add `/services/[slug]` entries with `lastModified`, `changeFrequency: "monthly"`, priority `0.7`. On DB failure, return static routes only.
- Update derived documentation only:
  - `docs/DATABASE_SCHEMA.md`: add the Service model, field mapping, indexes, status/soft-delete rules, and the note that public records are published/non-deleted.
  - `docs/API_DOCUMENTATION.md`: add the Services endpoint table, query parameters, request/response shapes, error codes, RTK endpoints, and the `Services` tag.
  - `docs/PAGE_STRUCTURE.md`: add `/services` and `/services/[slug]` to the sitemap and page structure, metadata table, server/client boundary, and accessibility notes.
- Do not modify `docs/CLIENT_REQUIREMENTS.md`; it is the source of truth and requires explicit client approval.

## Seed and placeholder policy

- Do not add demo service records or fabricated content to `src/cli/seed.ts`. If seed support is added later, it must consume explicitly supplied laboratory content or clearly marked drafts, never invented services.
- Missing images render a neutral, clearly marked placeholder; missing FAQs render nothing rather than invented Q&A.
- Draft and archived services are never publicly visible.

## Edge cases and failure modes

- No services: public page shows a friendly empty state, not 404.
- Filters return zero results: show a clear-filters action.
- Unpublished/deleted/unknown slug: 404, not 403, to avoid existence disclosure.
- Duplicate slug: 409 with a field-specific message.
- Invalid ObjectId for image: 400.
- Regex metacharacters in `q`/`keyword`: escape them and cap length.
- Deleted media: populate yields null; page falls back to placeholder.
- Concurrent edits: last write wins; optimistic locking is out of scope.
- DB outage: structured 503/500 handling per existing conventions; public pages show empty/safe states.
- Sitemap DB failure: static routes only.

## Accessibility and performance

- WCAG 2.2 AA: labels for all controls, keyboard-operable filter form and links, visible focus, no keyboard traps, logical heading order (`h1` → `h2` → `h3`), meaningful image alt, sufficient contrast, results count announced visually (and via a polite live region if filters update client-side; the GET form is server-rendered).
- Use `next/image` with `sizes` for service images; Cloudinary remote pattern is already configured. Avoid heavy client JS; the filter form should work without JavaScript.
- No auto-playing media, particle effects, or fabricated statistics.

## Implementation order

1. `src/models/Service.ts`
2. `app/api/services/route.ts` and `app/api/services/[id]/route.ts`
3. `src/lib/services/rtk/servicesApi.ts` and `src/lib/redux/store.ts`
4. `src/lib/services/services.ts`
5. `app/services/page.tsx`
6. `app/services/[slug]/page.tsx`
7. `app/cms/services/page.tsx`
8. `CmsSidebarWrapper.tsx`, `SiteHeader.tsx`, `sitemap.ts`
9. Documentation updates
10. Verification

## Validation

- `npm run lint` — zero errors.
- `npx tsc --noEmit` — strict mode passes.
- `npm run build` — production build passes.
- Manual/API checks:
  - Create a draft via CMS: it appears in CMS but not `/services` or `/services/[slug]`.
  - Publish it: public list and detail render correctly; filters by type/keyword/search return expected results; URL params are shareable.
  - Edit, unpublish, and soft-delete; confirm public removal and CMS behavior.
  - Upload/select an image; confirm public rendering and fallback when missing.
  - Verify 400 for invalid payload/image, 401/403 for unauthorized writes, 404 for unknown/unpublished detail, 409 for duplicate slug.
  - Check mobile/tablet/desktop layouts, keyboard navigation, focus, labels, and heading order.
  - Confirm sitemap includes `/services` and published detail URLs only, and metadata/OG tags are correct.
  - Confirm no fabricated service content or seeded demo records.

## Out of scope

- Homepage Services section and links from Research/Projects/Publications to Services.
- Relationships between Services and ResearchTheme/Person/Project/Publication.
- Rich text/HTML editing, Markdown, multi-language content, payments, application workflows, and pagination.
- Demo/seed service records.
