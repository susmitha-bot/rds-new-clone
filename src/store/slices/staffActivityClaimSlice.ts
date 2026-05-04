import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface StaffActivityClaim {
  id: string | number;
  employee_id?: string;
  scope_id?: string;
  subtask_id?: string;
  date: string;
  type: string;
  hours: number;
  description?: string;
  status: string;
  employee?: { name?: string };
  created_at?: string;
  updated_at?: string;
}

interface ClaimMeta {
  page: number;
  limit: number;
  total_pages: number;
  total_count: number;
}

interface StaffActivityClaimState {
  claims: StaffActivityClaim[];
  loading: boolean;
  creating: boolean;
  error: string | null;
  meta: ClaimMeta;
}

const initialState: StaffActivityClaimState = {
  claims: [],
  loading: false,
  creating: false,
  error: null,
  meta: { page: 1, limit: 10, total_pages: 1, total_count: 0 },
};

export const fetchStaffClaims = createAsyncThunk(
  "staffActivityClaim/fetchAll",
  async (
    params: {
      scopeId?: string | number;
      subtaskId?: string | number;
      status?: string;
      page?: number;
      limit?: number;
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const qs = new URLSearchParams();
      if (params.scopeId) qs.set("scope_id", String(params.scopeId));
      if (params.subtaskId) qs.set("subtask_id", String(params.subtaskId));
      if (params.status) qs.set("status", params.status);
      if (params.page) qs.set("page", String(params.page));
      if (params.limit) qs.set("limit", String(params.limit));
      const response = await api.getEvents(
        `/api/v1/staff/${userId}/employee/activity-claim?${qs.toString()}`
      );
      const res = response.data?.response ?? response.data;
      const data = res?.data ?? res;
      const claims = Array.isArray(data?.claims ?? data)
        ? (data?.claims ?? data)
        : [];
      const meta: ClaimMeta = {
        page: res?.page ?? params.page ?? 1,
        limit: res?.limit ?? params.limit ?? 10,
        total_pages: res?.total_pages ?? 1,
        total_count: res?.total_count ?? claims.length,
      };
      return { claims, meta };
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.error || "Failed to fetch activity claims"
      );
    }
  }
);

export const createStaffClaim = createAsyncThunk(
  "staffActivityClaim/create",
  async (
    payload: {
      scopeId?: string | number;
      subtaskId?: string | number;
      type: string;
      date: string;
      hours: number;
      description?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const qs = new URLSearchParams();
      if (payload.scopeId) qs.set("scope_id", String(payload.scopeId));
      if (payload.subtaskId) qs.set("subtask_id", String(payload.subtaskId));
      const { type, date, hours, description } = payload;
      const response = await api.postEvents(
        `/api/v1/staff/${userId}/employee/activity-claim?${qs.toString()}`,
        { type, date, hours, description }
      );
      const raw =
        response.data?.response?.data ?? response.data?.data ?? response.data;
      return raw as StaffActivityClaim;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.error || "Failed to create activity claim"
      );
    }
  }
);

const staffActivityClaimSlice = createSlice({
  name: "staffActivityClaim",
  initialState,
  reducers: {
    resetClaimError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStaffClaims.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStaffClaims.fulfilled, (state, action) => {
        state.loading = false;
        state.claims = action.payload.claims;
        state.meta = action.payload.meta;
      })
      .addCase(fetchStaffClaims.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Unexpected error";
      })

      .addCase(createStaffClaim.pending, (state) => {
        state.creating = true;
        state.error = null;
      })
      .addCase(createStaffClaim.fulfilled, (state) => {
        state.creating = false;
      })
      .addCase(createStaffClaim.rejected, (state, action) => {
        state.creating = false;
        state.error = (action.payload as string) || "Unexpected error";
      });
  },
});

export const { resetClaimError } = staffActivityClaimSlice.actions;
export default staffActivityClaimSlice.reducer;
