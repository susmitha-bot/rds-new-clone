import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { api } from "@/services/EventService"
import type { RootState } from "@/store/store"

interface MonthlyChart {
  month: string
  revenue: number
  expenses: number
}

interface FinancialYearRevenue {
  monthly_chart: MonthlyChart[]
  total_revenue: number
  yoy_growth_percentage: number
}

interface ActiveProjects {
  active_percentage: number
  new_this_month: number
  total: number
}

interface RevenueThisMonth {
  amount: number
  change_amount: number
  change_percentage: number
  previous_month: number
}

interface CompanyCount {
  company_id: string
  company_name: string
  count: number
}

interface TeamMembers {
  by_company: CompanyCount[]
  total: number
}

interface TotalInvoices {
  paid: number
  pending: number
  total: number
}

interface SummaryCards {
  active_projects: ActiveProjects
  revenue_this_month: RevenueThisMonth
  team_members: TeamMembers
  total_invoices: TotalInvoices
}

interface ActivityEmployee {
  id: number
  name: string
  role: string
  profile_pic: string
}

interface RecentActivity {
  id: number
  user_id: number
  action: string
  module: string
  resource_id: string
  resource_name: string
  created_at: string
  employee: ActivityEmployee
}

interface InvoiceSummary {
  outstanding: number
  overdue: number
  received_fy: number
}

interface BankCompany {
  id: string
  name: string
  logo: string
  currencyType: string
}

interface Bank {
  id: number
  companyId: string
  name: string
  branch: string
  accountName: string
  accountNumber: string
  swiftCode: string
  ifscCode: string
  isPrimary: boolean
  created_at: string
  company: BankCompany
  received_amount: number
}

interface BankDetails {
  banks: Bank[]
  total_expenses_fy: number
  total_receivable: number
}

export interface AnalyticsDashboardData {
  bank_details: BankDetails
  financial_year_revenue: FinancialYearRevenue
  fy: string
  invoice_distribution: any[]
  invoice_summary: InvoiceSummary
  projects_by_company: CompanyCount[]
  recent_activity: RecentActivity[]
  summary_cards: SummaryCards
  vendor_spend: any[]
}

interface AnalyticsState {
  data: AnalyticsDashboardData | null
  loading: boolean
  error: string | null
}

const initialState: AnalyticsState = {
  data: null,
  loading: false,
  error: null,
}

export const fetchAnalyticsDashboard = createAsyncThunk(
  "analytics/fetchDashboard",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState
      const userId = state.auth.user?.id
      if (!userId) return rejectWithValue("User not authenticated")
      const response = await api.getEvents(`/api/v1/users/${userId}/analytics-dashboard`)
      return response.data.data as AnalyticsDashboardData
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || err.message || "Failed to fetch analytics")
    }
  }
)

const analyticsSlice = createSlice({
  name: "analytics",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnalyticsDashboard.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchAnalyticsDashboard.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
      })
      .addCase(fetchAnalyticsDashboard.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
  },
})

export default analyticsSlice.reducer