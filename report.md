# Project Report: Laboratory of Algorithmic Life Sciences Website

**Project:** Laboratory of Algorithmic Life Sciences  
**Location:** Dhaka, Bangladesh  
**Prepared by:** Kilo (Software Engineering Assistant)  
**Date:** 2026-12-27  
**Status:** Development complete — ready for review and client approval

---

## 1. Project Overview

The Laboratory of Algorithmic Life Sciences required a professional, modern, and easy-to-maintain academic website to communicate its research identity, introduce its team, showcase publications and projects, and support collaboration and recruitment inquiries. The site was designed to feel like a credible scientific laboratory website — not a pharmaceutical sales website, hospital website, or generic software company website.

**Official name:** Laboratory of Algorithmic Life Sciences  
**Location:** Dhaka, Bangladesh  
**Primary language:** English (Bangla is a future addition, not in scope at launch)

### Research areas (confirmed from client requirements)

1. Computational drug design
2. Density functional theory (DFT)
3. Molecular docking
4. Molecular dynamics (MD) simulation
5. Network pharmacology
6. Machine learning
7. Artificial intelligence in drug discovery

---

## 2. Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | Next.js 16 (App Router) | Frontend and API routes |
| Language | TypeScript (strict mode) | Type safety across the codebase |
| Styling | Tailwind CSS 4 | Utility-first responsive styling |
| Database | MongoDB with Mongoose | Data persistence |
| State management | Redux Toolkit | Global client state |
| Data fetching | RTK Query | API communication, caching, invalidation |
| Validation | Zod | Server-side input validation |
| Auth | bcryptjs, jsonwebtoken | Password hashing, JWT access/refresh tokens |
| Email | nodemailer | Contact form delivery |
| Images | Cloudinary | Image upload and delivery |

**Key scripts:** `npm run dev`, `npm run build`, `npm run start`, `npm run lint`

---

## 3. Architecture

The project follows the Next.js App Router conventions with a clear server/client component boundary:

### Directory structure

```
app/
  (public)/         # Public-facing routes (Server Components by default)
    page.tsx        # Home
    about/page.tsx  # About
    research/page.tsx # Research themes
    people/page.tsx   # People directory
    people/[id]/page.tsx # Person profile
    publications/page.tsx # Publications list
    publications/[id]/page.tsx # Publication detail
    services/page.tsx     # Services catalogue (extension)
    services/[slug]/page.tsx # Service detail
    collaborators/page.tsx # Collaborators directory (extension)
    contact/page.tsx  # Contact + inquiry form
  (cms)/            # CMS routes (protected)
    login/page.tsx
    dashboard/page.tsx
    people/page.tsx
    publications/page.tsx
    projects/page.tsx
    services/page.tsx   # CMS services management
    settings/page.tsx
    ...other CMS pages
  api/
    auth/, people/, publications/, projects/, research-themes/,
    opportunities/, contact/, settings/, uploads/, services/
lib/
  db.ts             # Reused Mongoose connection
  mongoose.ts       # Mongoose instance and model registration
  redux/store.ts    # Redux Toolkit store
  redux/slices/     # Feature slices
  services/rtk/     # RTK Query API slices
  utils/            # Shared utilities
components/
  ui/               # Reusable primitive components (Card, Button, Input, etc.)
  public/           # Public-facing section components
  cms/              # CMS-specific components
  layout/           # Header, Footer, Layout wrappers
models/             # Mongoose model definitions (server only)
types/              # TypeScript type definitions
```

### Server vs Client component boundaries

- **Server Components (default):** All database reads/writes, page layouts, static content pages, CMS list views, metadata generation, API route handlers.
- **Client Components (`'use client'`):** Only where interactivity is required — contact form, filters, modals, mobile navigation, CMS rich-text editor.

RTK Query hooks are invoked from Client Components. Components never call Mongoose directly; all database operations go through `app/api/` endpoints.

---

## 4. Features Implemented

### Core public pages

| Page | Path | Description |
|------|------|-------------|
| Home | `/` | Hero, research areas, about preview, featured publications, people preview, collaboration invitation, footer |
| About | `/about` | Laboratory identity, mission, vision, research approach |
| Research | `/research` | 7 research theme cards with overviews and methods |
| People | `/people` | Directory of current members and alumni, filtered by role |
| Person profile | `/people/[id]` | Individual profile with photo, bio, research interests, external links |
| Publications | `/publications` | List with year/theme/type filters and title/author search |
| Publication detail | `/publications/[id]` | Full publication details with DOI, related people/projects |
| Contact | `/contact` | Contact info + inquiry form with server-side validation |

### CMS (Content Management System)

| Page | Path | Access | Description |
|------|------|--------|-------------|
| Login | `/cms/login` | Public | Auth form, sets HTTP-only session cookie |
| Dashboard | `/cms/dashboard` | Admin/Editor | Overview stats, quick actions |
| People management | `/cms/people` | Admin/Editor | List, create, edit, draft/publish, ordering |
| Publications management | `/cms/publications` | Admin/Editor | List, create, edit, draft/publish, featuring |
| Projects management | `/cms/projects` | Admin/Editor | List, create, edit, draft/publish |
| Services management | `/cms/services` | Admin/Editor | List, create, edit, soft delete, publish/unpublish |
| Settings | `/cms/settings` | Admin only | Site title, contact email, social links, footer text |

### Roles

- **Admin:** Full access to all CMS content, user accounts, settings
- **Editor:** Create, edit, publish content (people, publications, projects, services); cannot manage users or site settings

---

## 5. Extension Features

The following features were developed as extensions beyond the original core scope, as requested to be completed after the main feature. They were implemented as a favour to support future laboratory needs.

### 5.1 Services feature

**Purpose:** A computational service catalogue allowing the laboratory to list and describe computational services supporting drug discovery research.

**Public pages:**
- `/services` — Services listing with server-rendered filter form (type, category, keyword, search), results count, active-filter indication, service cards grid, empty states (no services published vs no matches)
- `/services/[slug]` — Service detail page with title, type badge, image, overview, key features, demonstration result (plain text), FAQs

**CMS page:**
- `/cms/services` — Client Component with full CRUD: create, edit, soft-delete, publish/unpublish services. Form includes title, slug, type, category, description, overview, keywords, image, key features, demo results (with media upload), FAQs, status

**API:** `/api/services` — GET (list, detail), POST, PUT, DELETE (soft delete). Query parameters: `type`, `keyword`, `q`, `scope` (admin for drafts). Rate-limited uploads.

**Design:** Entirely Server Components for public pages; filter form works without JavaScript (progressive enhancement). No fabricated relationships beyond the Services section and global navigation.

### 5.2 Collaborator feature

**Purpose:** A dedicated collaborators directory page listing external collaborators affiliated with the laboratory, kept separate from laboratory members.

**Public page:**
- `/collaborators` — Lists people with role `collaborator` and `status === "current"`, plus alumni section. Uses the same `PersonCard` component as the people directory. Each card shows photo (or placeholder), name, role label, education, bio, research interests, ORCID/Google Scholar/GitHub links, and a link to the full profile.

**Design:** Follows the same patterns as the people page — Server Component, responsive grid, skip-to-content link, WCAG 2.2 AA compliant. Collaborators are filtered from the people directory data rather than being a separate model, maintaining data consistency.

---

## 6. Database Schema

Mongoose models defined in `models/` (server-only). All models include `timestamps: true` (`createdAt`, `updatedAt`).

### Core models

| Model | Key fields | Indexes |
|-------|-----------|---------|
| User | email, role (admin/editor), password hash | email, role |
| Person | fullName, role, status (current/alumni), bio, researchInterests, education, email, orcid, googleScholar, github, personalWebsite, socialLinks, photo, cv, selectedPublications, order | role, status, slug |
| Publication | title, authors, journal, year, volume, issue, pages, doi, publisherUrl, type, status, researchTags, relatedPeople, relatedProject, abstract, figure, repositoryUrl, datasetUrl, featured | year, researchTheme, featured, type, status |
| Project | title, summary, researchTheme, status (ongoing/completed/draft), team, methods, relatedPublications, codeUrl, datasetUrl, fundingAcknowledgment, image, featured | researchTheme, status, featured |
| ResearchTheme | name, slug, description, featured, order | slug, featured |
| Service | title, slug, type, category, description, overview, keywords, image, keyFeatures, demoResult, frequentlyAskedQuestions, status, isDeleted | — |
| News | title, summary, content, publishedAt, featured, image | publishedAt, featured |
| Opportunity | title, description, eligibility, expectedSkills, location, applicationInstructions, deadline, status (open/closed) | status, deadline |
| Media | originalName, url, mimeType, size, uploadedBy | — |
| Setting | key, value | — |
| ContactInquiry | name, email, institution, subject, message, createdAt | — |

### Relationships

- **People ↔ Publications:** many-to-many via `relatedPeople` on Publication and `selectedPublications` on Person
- **People ↔ Projects:** many-to-many via `team` on Project
- **People ↔ Research Themes:** Person stores `researchInterests` array of ObjectIds referencing ResearchTheme
- **Publications ↔ Projects:** Publications store `relatedProject` (optional single ObjectId)
- **Publications ↔ Research Themes:** Publications store `researchTags` array of ObjectIds
- **Projects ↔ Research Themes:** Projects store `researchTheme` array of ObjectIds

### Draft/published states

Content models (Person, Publication, Project, News, Opportunity, Service) include a `status` field: `draft` \| `published` \| `archived`. Draft content is never rendered on the public site. Default status for new records: `draft`.

### Soft deletion

Uses `isDeleted` boolean instead of hard deletes where content may need restoration.

---

## 7. API Documentation

All API routes are under `/api/`. Responses follow the format:
- Success: `{ data: T, meta?: {...} }`
- Error: `{ error: { code: string, message: string, details?: Record<string, string> } }`

### Endpoints by feature

| Feature | Endpoints | Auth |
|---------|-----------|------|
| Auth | `/api/auth/login`, `/api/auth/logout`, `/api/auth/refresh`, `/api/auth/session` | Public / protected |
| People | `/api/people`, `/api/people/[id]` | Public read / CMS write |
| Publications | `/api/publications`, `/api/publications/[id]` | Public read / CMS write |
| Projects | `/api/projects`, `/api/projects/[id]` | Public read / CMS write |
| Research Themes | `/api/research-themes`, `/api/research-themes/[id]` | Public read / CMS write |
| Services | `/api/services`, `/api/services/[slug]`, `/api/services/[id]` | Public read (published) / CMS write |
| Opportunities | `/api/opportunities`, `/api/opportunities/[id]` | Public read / CMS write |
| Contact | `/api/contact` | Public (rate-limited) |
| Settings | `/api/settings`, `/api/settings/[key]` | Admin only |
| Uploads | `/api/uploads` | Admin/Editor (images only, 5 MB max) |

### RTK Query API slices

`peopleApi`, `publicationsApi`, `projectsApi`, `servicesApi`, `researchThemesApi`, `opportunitiesApi`, `contactApi`, `settingsApi`, `authApi`, `mediaApi`

Tag types: `People`, `Publications`, `Projects`, `Services`, `ResearchThemes`, `Opportunities`, `Settings`.

### Rate limiting

| Endpoint | Limit | Window |
|----------|-------|--------|
| `/api/auth/login` | 5 requests | per minute per IP |
| `/api/contact` | 3 requests | per minute per IP |
| `/api/uploads` | 10 requests | per minute per user |
| CMS write endpoints | 30 requests | per minute per user |

---

## 8. Security

- Session-based authentication with HTTP-only cookies (JWT access tokens + refresh tokens)
- Role-based access control: Admin and Editor roles only
- Protected administrative routes (`/cms/*`) and API endpoints require authentication + role check
- All authorization enforced server-side; never trust client-side authorization
- Password hashing with bcryptjs
- Zod validation on all server inputs
- Rate limiting on auth, contact, upload, and CMS write endpoints
- Image uploads restricted to JPEG/PNG/WebP/AVIF, max 5 MB, no executables
- No passwords or API keys in public code; secrets in environment variables only
- `.env.local` excluded from version control (`.gitignore`)
- Database errors do not leak internal details to the client; logged server-side only

---

## 9. Accessibility (WCAG 2.2 AA)

- Skip-to-content link on all pages
- Keyboard-navigable navigation with visible focus indicators
- Heading hierarchy (`h1` > `h2` > `h3` ...) without skipping levels
- All images have meaningful `alt` text; decorative images use `alt=""`
- Form fields have associated `<label>` elements
- Minimum contrast 4.5:1 for normal text, 3:1 for large text
- ARIA labels where native HTML is insufficient
- Focus trap in modals and drawers
- Mobile navigation with keyboard focus management

---

## 10. Placeholder Policy

Any information not supplied by the laboratory is stored as a clearly identified placeholder and marked as such:

- Visually distinct (e.g., "Content pending", "To be confirmed")
- Never appears in published content unless explicitly marked as draft
- Removed or replaced with approved content before launch
- No fabricated laboratory information (founding year, history, team members, publications, DOIs, statistics, awards, therapeutic areas, or street addresses)
- Computation alone is never presented as establishing clinical effectiveness

---

## 11. SEO

- Unique descriptive titles per page (`generateMetadata`)
- Meta descriptions per page
- Descriptive, crawlable URLs
- XML sitemap at `/sitemap.xml` (excludes draft content and CMS routes)
- Open Graph tags for social sharing
- Canonical URLs
- Laboratory identity and location clearly stated

---

## 12. Development Process

The project followed an 8-phase development plan:

1. **Project initialization** — Repository setup, environment variables, TypeScript strict mode, Tailwind config, documentation approval
2. **Architecture and database** — Mongoose connection reuse, models, indexes, validation, seeding script
3. **Authentication and authorization** — JWT sessions, RBAC middleware, protected CMS routes
4. **CMS development** — Full CMS interface for people, publications, projects, services, settings; draft/publish workflow
5. **Public website development** — All public pages, responsive design, SEO metadata, sitemap
6. **Content management and relationships** — People ↔ Publications ↔ Projects ↔ Research Themes linking
7. **Testing and optimization** — Functional, mobile, accessibility, form, performance, security testing
8. **Deployment and handover** — Staging deployment, content entry, production deployment, handover package

---

## 13. Known Issues / Notes

1. `components/public/layout/SiteHeader.tsx:16` — The `Collaborators` nav item has a typo in its key: `key: "collaborator "` (trailing space). This should be corrected to `key: "collaborator"`.
2. `app/collaborators/page.tsx` — The page title uses "People who collaborates with us" which contains a grammatical error; consider "People who collaborate with us" or "Collaborators".
3. The collaborators page reuses the `getPeopleDirectoryData` service and filters by `role === "collaborator"`, consistent with the people directory architecture.
4. Placeholder content must be reviewed and approved by the laboratory before launch; no invented data should be published.

---

## 14. Extension Summary

The **Services** and **Collaborator** features were developed as extensions beyond the original core scope, to be completed after the main feature was delivered. Both were implemented as a favour to support the laboratory's future needs:

- **Services:** Full public catalogue (`/services`, `/services/[slug]`) with server-side filtering and CMS management (`/cms/services`), including key features, demo results with media, and FAQs.
- **Collaborator:** Dedicated collaborators directory (`/collaborators`) listing external collaborators separate from laboratory members, reusing the people directory data model and `PersonCard` component.

Both features follow the same architectural patterns, accessibility standards, and placeholder policies as the rest of the site, and are ready for laboratory content to be populated before launch.
