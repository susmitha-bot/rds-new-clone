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
  trackerData: any | null;
  trackerLoading: boolean;
  trackerError: string | null;
}

const initialState: DashboardState = {
  selectedCompanyId: localStorage.getItem("selectedCompanyId") ?? null,
  data: null,
  loading: false,
  error: null,
  employeeData: null,
  employeeLoading: false,
  employeeError: null,
  trackerData: null,
  trackerLoading: false,
  trackerError: null,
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

export const fetchOngoingTracker = createAsyncThunk(
  "dashboard/fetchOngoingTracker",
  async (
    { userId, scopeId, sheetId, subtaskId, taskRefType }: {
      userId: number;
      scopeId?: number | null;
      sheetId?: number | null;
      subtaskId?: number | null;
      taskRefType?: string | null;
    },
    { rejectWithValue }
  ) => {
    try {
      const params = new URLSearchParams();
      if (scopeId) params.set("scope_id", String(scopeId));
      if (sheetId) params.set("sheet_id", String(sheetId));
      if (subtaskId) params.set("subtask_id", String(subtaskId));
      if (taskRefType) params.set("task_ref_type", taskRefType);
      const qs = params.toString() ? `?${params.toString()}` : "";
      const response = await api.getEvents(`/api/v1/users/${userId}/employee/ongoing-tracker${qs}`);
      return response.data?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch ongoing tracker");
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
      })
      .addCase(fetchOngoingTracker.pending, (state) => {
        state.trackerLoading = true;
        state.trackerError = null;
      })
      .addCase(fetchOngoingTracker.fulfilled, (state, action) => {
        state.trackerLoading = false;
        state.trackerData = action.payload;
      })
      .addCase(fetchOngoingTracker.rejected, (state, action) => {
        state.trackerLoading = false;
        state.trackerError = action.payload as string;
      });
  },
});

export const { setSelectedCompanyId } = dashboardSlice.actions;
export default dashboardSlice.reducer;
