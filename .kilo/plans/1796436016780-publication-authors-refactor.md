# Plan: Update Publication Authors to Support Person References

## Goal
Change the `authors` field in Publication from `string[]` to an array of objects with optional Person reference and required name: `[{ person: ObjectId | null, name: string }]`.

## Files to Change

### 1. Mongoose Model & Types (`src/models/Publication.ts`)
- Update `IPublication` interface: `authors: Author[]`
- Create `Author` subdocument schema/type: `{ person: ObjectId | null; name: string }`
- Update `PublicationSchema.authors` to use mixed array of objects
- Add validation: at least one author, each author requires `name`

### 2. API Validation Schemas (`app/api/publications/route.ts`, `app/api/publications/[id]/route.ts`)
- Update Zod schemas for `authors` field
- Schema: `z.array(z.object({ person: z.string().optional().nullable(), name: z.string().min(1) })).min(1)`

### 3. RTK Query Types (`src/lib/services/rtk/publicationsApi.ts`)
- Update response types to reflect new author structure
- May need to adjust `transformResponse` if API returns different shape

### 4. CMS Form (`app/cms/publications/page.tsx`)
- Replace comma-separated text input with dynamic author list UI
- Each author entry: searchable Person dropdown (optional) + name text input (required)
- Add/remove/reorder author rows
- On submit, build array of `{ personId?, name }` objects

### 5. Public List Page (`app/publications/page.tsx`)
- Update TypeScript type for `authors` field
- Display: show author name, link to `/people/[id]` if `person` exists

### 6. Public Detail Page (`app/publications/[id]/page.tsx`)
- Update `PublicPublication` interface in `src/lib/services/publications.ts`
- Display authors with links to person profiles where available

### 7. Service Layer (`src/lib/services/publications.ts`)
- Update `PublicPublication.authors` type
- Update population logic to populate `authors.person` with `fullName`
- Transform populated data to output format

## Design Decisions

### Author Object Structure
```typescript
interface Author {
  person: mongoose.Types.ObjectId | null;  // ref to Person, null if external
  name: string;                             // always required
}
```

### CMS UX Approach
- Use a dynamic list of author rows
- Each row: autocomplete/search for Person (shows existing team members) + text input for name
- If Person selected, pre-fill name but allow override
- "Add Author" button, drag-to-reorder (or up/down buttons), remove button

### Migration Strategy
- No existing data migration needed if DB is empty/new
- If existing publications have `string[]` authors, they'll need a one-time script to convert
- For now, assume fresh deploy or handle in migration script separately

### Display Logic
- Always show `author.name`
- If `author.person` exists and is populated → link to `/people/[personId]`
- On list page: show first 3 authors + "et al." if more

## Validation
- Run `npx tsc --noEmit`
- Run `npm run lint`
- Test CMS create/edit publication with mixed internal/external authors
- Verify public pages display correctly with links

## Order of Implementation
1. Model & types (foundation)
2. API validation schemas
3. Service layer (data fetching)
4. CMS form (input)
5. Public display pages
6. TypeScript + lint verification