import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface StaffActivityState {
  sessions: any[];
  loading: boolean;
  error: string | null;
}

const initialState: StaffActivityState = {
  sessions: [],
  loading: false,
  error: null,
};

// GET /api/v1/users/:user_id/employee/:empId/activity-sessions
export const fetchActivitySessions = createAsyncThunk(
  "staffActivity/fetchSessions",
  async (_, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const empId = localStorage.getItem("empId") ?? userId;
      const response = await api.getEvents(
        `/api/v1/users/${userId}/employee/${empId}/activity-sessions`
      );
      return response.data?.response?.data ?? response.data?.data ?? response.data ?? [];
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
        state.sessions = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchActivitySessions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default staffActivitySlice.reducer;
