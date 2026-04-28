# Analytics API Integration Design

**Date:** 2026-04-28  
**Branch:** vibindev

## Overview

Connect all data sections in `AnalyticsPage.tsx` to the live API endpoint. Replace static/hardcoded data. Change FY Revenue chart from AreaChart to BarChart. Heatmap section is untouched.

**API Endpoint:** `GET /api/v1/users/{userId}/analytics-dashboard`  
**userId source:** `state.auth.user?.id` via `getState()` in the thunk

---

## New File: `src/store/slices/analyticsSlice.ts`

```
State:
  data: AnalyticsDashboardData | null
  loading: boolean
  error: string | null

Thunk: fetchAnalyticsDashboard()
  - reads userId from getState().auth.user.id
  - GET /api/v1/users/{userId}/analytics-dashboard
  - stores response.data.data in state.analytics.data
```

TypeScript interface mirrors the API response shape (all sections).

---

## Modified: `src/store/store.ts`

Add `analyticsReducer` import and register as `analytics` key in `rootReducer`.

---

## Modified: `src/pages/analytics/AnalyticsPage.tsx`

### Removed
- All static data arrays: `fyRevenueData`, `vendorSpend`, `heatmapData`, `recentActivity`, `scopeBreakdown`
- Static computed values based on those arrays

### Data wiring

| Section | API path |
|---|---|
| FY Revenue chart | `data.financial_year_revenue.monthly_chart` |
| FY total + YoY % | `data.financial_year_revenue.total_revenue` + `yoy_growth_percentage` |
| FY label | `data.fy` |
| Active Projects | `data.summary_cards.active_projects` |
| Total Invoices | `data.summary_cards.total_invoices` |
| Team Members | `data.summary_cards.team_members` |
| Revenue This Month | `data.summary_cards.revenue_this_month` |
| Recent Activity | `data.recent_activity` |
| Projects by Company | `data.projects_by_company` |
| Vendor Spend | `data.vendor_spend` |
| Invoice Distribution | `data.invoice_distribution` |
| **Heatmap** | **Unchanged** |

### Chart change
- FY Revenue: `AreaChart` → `BarChart` (grouped, two bars per month: Revenue + Expenses)
- Same slate/light-slate color palette as existing design

### Loading & empty states
- Cards show a shimmer skeleton while `loading === true`
- Vendor Spend and Invoice Distribution show "No data available" placeholder when their arrays are empty

---

## Constraints
- No changes to heatmap section
- Follow existing slice pattern (same as assetSlice.ts)
- Currency formatting: `₹` prefix, values in L/K as appropriate