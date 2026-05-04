import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface StaffActivityState {
  sessions: any[];
  total: number;
  loading: boolean;
  error: string | null;
}

const initialState: StaffActivityState = {
  sessions: [],
  total: 0,
  loading: false,
  error: null,
};

interface FetchParams {
  page?: number;
  limit?: number;
  date?: string;
}

// GET /api/v1/users/:user_id/employee/:empId/activity-sessions
export const fetchActivitySessions = createAsyncThunk(
  "staffActivity/fetchSessions",
  async (params: FetchParams = {}, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const empId = localStorage.getItem("empId") ?? userId;
      const { page = 0, limit = 10, date } = params;
      const query = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (date) query.set("date", date);
      const response = await api.getEvents(
        `/api/v1/users/${userId}/employee/${empId}/activity-sessions?${query}`
      );
      const res = response.data?.response ?? response.data ?? {};
      return {
        data: Array.isArray(res.data) ? res.data : [],
        total: res.total ?? 0,
      };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch activity sessions");
    }
  }
);

const staffActivitySlice = createSlice({
  name: "staffActivity",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchActivitySessions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActivitySessions.fulfilled, (state, action) => {
        state.loading = false;
        state.sessions = action.payload.data;
        state.total = action.payload.total;
      })
      .addCase(fetchActivitySessions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default staffActivitySlice.reducer;
