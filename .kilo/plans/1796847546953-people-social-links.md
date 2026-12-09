# Plan: Add Social Links to People Model

## Goal
Add a `socialLinks` array field to the Person model, with each entry shaped as `{ name: string, link: string }`, as requested. Update schema, validation, service mapping, types, and CMS handling.

## Changes

1. `src/models/Person.ts`
   - Add `socialLinks?: Array<{ name: string; link: string }>` to `IPerson`.
   - Add Mongoose subdocument schema:
     ```ts
     socialLinks: [{ name: { type: String, required: true, trim: true, maxlength: 60 }, link: { type: String, required: true, trim: true, match: /^https?:\/\/.+/ } }]
     ```
   - Default `[]`.

2. `app/api/people/route.ts` and `app/api/people/[id]/route.ts`
   - Add Zod schema:
     ```ts
     socialLinks: z.array(z.object({ name: z.string().min(1).max(60), link: z.string().url() })).optional()
     ```
   - Pass through in cleanData.

3. `src/lib/services/people.ts`
   - Add `socialLinks: Array<{ name: string; link: string }>` to `PublicPerson` (default `[]`).
   - Add to `PersonLean` Pick and select string.
   - Map `socialLinks` safely, filtering invalid entries.

4. `src/lib/services/rtk/peopleApi.ts`
   - Add `socialLinks?: Array<{ name: string; link: string }>` to `Person` type.

5. `app/cms/people/page.tsx`
   - Add `socialLinks` to form state (array), handle edit mapping, reset.
   - Minimal UI: textarea/JSON or simple inputs; keep existing individual fields. (Could be out of scope; plan includes basic handling.)

6. Docs: update `docs/DATABASE_SCHEMA.md` and `docs/API_DOCUMENTATION.md`.

## Validation
- Run `tsc --noEmit` and `npm run lint`.
- Manual create/update person with socialLinks.

## Risks
- Mongoose subdocument validation; ensure empty arrays persist.
- CMS UI complexity; can start with JSON textarea.

## Open Questions
- Whether to remove individual `googleScholar`, `github`, `personalWebsite` fields in favor of socialLinks (recommended: keep for backward compatibility).