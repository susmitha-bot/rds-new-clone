import { api } from "@/services/EventService";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

interface DashboardState {
  selectedCompanyId: string | null;
  data: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  selectedCompanyId: null,
  data: null,
  loading: false,
  error: null,
};

export const fetchAdminDashboard = createAsyncThunk(
  "dashboard/fetchAdminDashboard",
  async ({ userId, companyId }: { userId: number; companyId: string }, { rejectWithValue }) => {
    try {
      const response = await api.getEvents(
        `/api/v1/users/${userId}/admin-dashboard?company_id=${companyId}`
      );
      return response.data?.data ?? response.data?.response ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch dashboard data");
    }
  }
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    setSelectedCompanyId(state, action) {
      state.selectedCompanyId = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchAdminDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setSelectedCompanyId } = dashboardSlice.actions;
export default dashboardSlice.reducer;
