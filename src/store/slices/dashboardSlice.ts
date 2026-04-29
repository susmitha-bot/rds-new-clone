import { api } from "@/services/EventService";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

interface DashboardState {
  selectedCompanyId: string | null;
  data: any | null;
  loading: boolean;
  error: string | null;
  employeeData: any | null;
  employeeLoading: boolean;
  employeeError: string | null;
}

const initialState: DashboardState = {
  selectedCompanyId: localStorage.getItem("selectedCompanyId") ?? null,
  data: null,
  loading: false,
  error: null,
  employeeData: null,
  employeeLoading: false,
  employeeError: null,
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

export const fetchEmployeeDashboard = createAsyncThunk(
  "dashboard/fetchEmployeeDashboard",
  async ({ userId }: { userId: number }, { rejectWithValue }) => {
    try {
      const response = await api.getEvents(`/api/v1/users/${userId}/employee/dashboard`);
      const raw = response.data?.data ?? response.data?.response ?? response.data;
      return raw?.data ?? raw;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch employee dashboard");
    }
  }
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    setSelectedCompanyId(state, action) {
      state.selectedCompanyId = action.payload;
      if (action.payload) {
        localStorage.setItem("selectedCompanyId", action.payload);
      } else {
        localStorage.removeItem("selectedCompanyId");
      }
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
      })
      .addCase(fetchEmployeeDashboard.pending, (state) => {
        state.employeeLoading = true;
        state.employeeError = null;
      })
      .addCase(fetchEmployeeDashboard.fulfilled, (state, action) => {
        state.employeeLoading = false;
        state.employeeData = action.payload;
      })
      .addCase(fetchEmployeeDashboard.rejected, (state, action) => {
        state.employeeLoading = false;
        state.employeeError = action.payload as string;
      });
  },
});

export const { setSelectedCompanyId } = dashboardSlice.actions;
export default dashboardSlice.reducer;
