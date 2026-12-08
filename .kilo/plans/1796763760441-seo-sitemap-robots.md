# SEO Sitemap and Robots Implementation Plan

## Goal
Add Next.js App Router metadata route handlers for sitemap and robots using TypeScript, with production base URL from `NEXT_PUBLIC_SITE_URL`.

## Files to create
- `src/lib/site.ts` — centralized base URL helper reading `NEXT_PUBLIC_SITE_URL`, defaulting to `https://example.com`.
- `app/sitemap.ts` — async sitemap including static public routes plus dynamic person and published publication URLs.
- `app/robots.ts` — robots directives allowing public pages, disallowing private routes, referencing sitemap.

## Validation
- Run `npx tsc --noEmit`.
- Run `npm run build`.
- Verify `/sitemap.xml` and `/robots.txt`.

## Environment
- Configure `NEXT_PUBLIC_SITE_URL` to production domain.
