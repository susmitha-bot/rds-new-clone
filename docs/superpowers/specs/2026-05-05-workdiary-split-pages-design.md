# Work Diary — Split into Two Pages

**Date:** 2026-05-05  
**Status:** Approved

## Problem

`WorkDairyPage.tsx` currently renders two distinct views via local state (`selectedScope`):
1. A scope cards grid (the "list" view)
2. A team filter + screenshots panel (the "detail" view)

These should be two independent navigable pages so each has its own URL, browser back/forward works naturally, and the pages can be linked to directly.

## Routes

| Route | Component File | Purpose |
|-------|---------------|---------|
| `/project/:id/workdiary` | `WorkDairyPage.tsx` | Scope cards grid |
| `/project/:id/workdiary/:scopeId` | `WorkDiaryScopePage.tsx` | Team filter + screenshots |

## WorkDairyPage.tsx (scope list — trimmed)

- Remove: `selectedScope` state, `filterUserId` state, `selectedDate` state, `filteredScreenshots` memo, all detail-view JSX
- Add: `useParams` to read `id` (project ID), `useNavigate` for card clicks
- Scope card `onClick`: `navigate(`/project/${id}/workdiary/${scope.id}`)`
- Header breadcrumb: always just "Work Diary" — no back-link or chevron needed

## WorkDiaryScopePage.tsx (screenshots — new file)

- New file at `src/pages/projects/WorkDiaryScopePage.tsx`
- Owns: `filterUserId`, `selectedDate`, `filteredScreenshots` (all moved from WorkDairyPage)
- Reads `{ id, scopeId }` from `useParams`
- Uses `scopeId` to look up the scope name for the breadcrumb header
- Header breadcrumb: `Work Diary` (clickable → `navigate(`/project/${id}/workdiary`)`) `›` scope full name
- All team filter + screenshot grid JSX moves here unchanged

## App.tsx changes

1. Add lazy import: `const WorkDiaryScopePage = React.lazy(() => import("./pages/projects/WorkDiaryScopePage"))`
2. Add route after the existing workdiary route:
   ```tsx
   <Route path="/project/:id/workdiary/:scopeId" element={
     <Suspense fallback={<PageLoader />}><WorkDiaryScopePage /></Suspense>
   } />
   ```

## What does NOT change

- The visual design of both views is identical to the current page
- No backend changes required — this is a frontend routing refactor only
- The mock data (`scopes`, `TEAM_MEMBERS`, `MOCK_SCREENSHOTS`) stays the same during refactor; real API wiring is a separate task
