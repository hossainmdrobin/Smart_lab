# Plan: CMS Flash Message (Toast) System

## Goal
Replace per-page inline error/success banners and `window.alert()` calls across all CMS forms with a centralized, short-lived flash (toast) notification system rendered in the CMS dashboard/main area, applied to every CMS form.

## Current state (evidence)
- All 15 CMS pages are client components (`"use client"`) under `app/cms/`.
- Each page manages its own `errorMsg`/`successMsg` via `useState` and renders an inline `<div>` alert (e.g. `rounded bg-red-50 p-3 text-sm text-red-700`).
- Delete handlers in people, publications, projects, research-themes, news, opportunities, services, users, media use `window.alert(errMsg)`.
- `settings` page uses both `successMsg` (green) and `errorMsg` (red) inline banners.
- Password pages (change-password, reset-password, forgot-password) and login use inline `errorMessage`/`successMessage`/`message` banners.
- `app/cms/layout.tsx` wraps CMS in `StoreProvider` and renders `{children}` in `<main id="cms-main">` — a single insertion point for toasts across all CMS pages including dashboard.
- Redux store exists (`src/lib/redux/store.ts`) with an `ui` slice; `useAppDispatch`/`useAppSelector` hooks exist. RTK Query is used for API mutations.

## Decisions
1. **State**: New Redux slice `notifications` holding `flashes: Flash[]`. Actions: `pushFlash`, `dismissFlash`, `clearFlashes`. Consistent with existing Redux/RTK architecture.
2. **Component**: New client component `FlashToast` reading `state.notifications.flashes`, rendering dismissible toasts with per-type auto-dismiss timers.
3. **Placement**: `<FlashToast />` inserted in `app/cms/layout.tsx` inside `<main>`, so it appears on every CMS page including dashboard. Fixed top-right position (standard toast pattern), stacked vertically.
4. **Types & styling**: error (red), warning (amber), success (green), info (blue). `role="alert"` for error/warning, `role="status"` for success/info, `aria-live="polite"`, dismiss button with `aria-label="Dismiss"`.
5. **Auto-dismiss**: 5000ms for error/warning, 4000ms for success/info (configurable constants). Manual X dismiss also available.
6. **Scope**: Replace page-level inline error/success banners and all `window.alert()` calls in CMS forms. Keep field-level validation messages inline (unchanged). Dashboard (server component) needs no change; it inherits toasts via layout.
7. **No new dependencies**: Use existing Redux Toolkit; generate ids with a small helper (avoid `nanoid` availability uncertainty).

## Data flow
- Form submit → RTK mutation `.unwrap()` (or direct `fetch` for auth pages).
- Success → `dispatch(pushFlash({ message, type: "success" }))`.
- Error (catch) → `dispatch(pushFlash({ message: errMsg, type: "error" }))`.
- FlashToast `useEffect` starts `setTimeout` per flash; on dismiss/expiry `dispatch(dismissFlash(id))`.

## Files to create
1. `src/lib/redux/slices/notificationsSlice.ts` — flash state + actions + `Flash` type.
2. `components/cms/FlashToast.tsx` — client toast renderer.
3. `.kilo/plans/1798622363000-cms-flash-toast-system.md` — this plan.

## Files to modify
1. `src/lib/redux/store.ts` — register `notificationsReducer`.
2. `app/cms/layout.tsx` — render `<FlashToast />` in `<main>`.
3. CMS form pages (replace `errorMsg`/`successMsg` state + inline banners + `alert()` with `pushFlash`):
   - `app/cms/people/page.tsx`
   - `app/cms/publications/page.tsx`
   - `app/cms/projects/page.tsx`
   - `app/cms/research-themes/page.tsx`
   - `app/cms/news/page.tsx`
   - `app/cms/opportunities/page.tsx`
   - `app/cms/services/page.tsx`
   - `app/cms/users/page.tsx`
   - `app/cms/settings/page.tsx`
   - `app/cms/media/page.tsx`
   - `app/cms/inquiries/page.tsx`
   - `app/cms/change-password/page.tsx`
   - `app/cms/reset-password/page.tsx`
   - `app/cms/forgot-password/page.tsx`
   - `app/cms/login/page.tsx`

## Validation
- `tsc --noEmit` (strict) — zero type errors.
- `npm run lint` — zero lint errors (no `any`, no unused imports, typed params).
- Manual: submit a form → error shows as auto-dismissing toast; success shows green toast; delete error shows toast instead of `alert()`.

## Rollout / migration
- Additive; removes inline page-level banners and `alert()` calls only. No API/schema changes. No database impact. Revertible by restoring inline `errorMsg` state.

## Open questions / configurables (out of scope to block implementation)
- Toast position (default `fixed top-4 right-4`): change classes in `FlashToast` if a different position is wanted.
- Auto-dismiss duration: edit `DURATION_BY_TYPE` constants in `FlashToast`.
- Field-level validation remains inline by design (out of scope to convert to toasts).
