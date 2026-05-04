import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface StaffTechnicalUpdate {
  id: string | number;
  date: string;
  update_description: string;
  scope_id?: string;
  subtask_id?: string;
  employee?: { name?: string };
  created_at?: string;
}

interface PageMeta {
  page: number;
  limit: number;
  total_pages: number;
  total_count: number;
}

interface StaffTechnicalUpdateState {
  updates: StaffTechnicalUpdate[];
  loading: boolean;
  creating: boolean;
  error: string | null;
  meta: PageMeta;
}

const initialState: StaffTechnicalUpdateState = {
  updates: [],
  loading: false,
  creating: false,
  error: null,
  meta: { page: 1, limit: 5, total_pages: 1, total_count: 0 },
};

export const fetchStaffTechnicalUpdates = createAsyncThunk(
  "staffTechnicalUpdate/fetchAll",
  async (
    params: {
      scopeId?: string | number;
      subtaskId?: string | number;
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
      if (params.page) qs.set("page", String(params.page));
      if (params.limit) qs.set("limit", String(params.limit));
      const response = await api.getEvents(
        `/api/v1/staff/${userId}/employee/technical-update?${qs.toString()}`
      );
      const res = response.data?.response ?? response.data;
      const data = res?.data ?? res;
      const updates = Array.isArray(data?.updates ?? data)
        ? (data?.updates ?? data)
        : [];
      const meta: PageMeta = {
        page: res?.page ?? params.page ?? 1,
        limit: res?.limit ?? params.limit ?? 5,
        total_pages: res?.total_pages ?? 1,
        total_count: res?.total_count ?? updates.length,
      };
      return { updates, meta };
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.error || "Failed to fetch technical updates"
      );
    }
  }
);

export const createStaffTechnicalUpdate = createAsyncThunk(
  "staffTechnicalUpdate/create",
  async (
    payload: {
      scopeId?: string | number;
      subtaskId?: string | number;
      update_description: string;
      date: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const qs = new URLSearchParams();
      if (payload.scopeId) qs.set("scope_id", String(payload.scopeId));
      if (payload.subtaskId) qs.set("subtask_id", String(payload.subtaskId));
      const { update_description, date } = payload;
      const response = await api.postEvents(
        `/api/v1/staff/${userId}/employee/technical-update?${qs.toString()}`,
        { update_description, date }
      );
      const raw =
        response.data?.response?.data ?? response.data?.data ?? response.data;
      return raw as StaffTechnicalUpdate;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.error || "Failed to create technical update"
      );
    }
  }
);

const staffTechnicalUpdateSlice = createSlice({
  name: "staffTechnicalUpdate",
  initialState,
  reducers: {
    resetUpdateError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStaffTechnicalUpdates.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStaffTechnicalUpdates.fulfilled, (state, action) => {
        state.loading = false;
        state.updates = action.payload.updates;
        state.meta = action.payload.meta;
      })
      .addCase(fetchStaffTechnicalUpdates.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Unexpected error";
      })

      .addCase(createStaffTechnicalUpdate.pending, (state) => {
        state.creating = true;
        state.error = null;
      })
      .addCase(createStaffTechnicalUpdate.fulfilled, (state) => {
        state.creating = false;
      })
      .addCase(createStaffTechnicalUpdate.rejected, (state, action) => {
        state.creating = false;
        state.error = (action.payload as string) || "Unexpected error";
      });
  },
});

export const { resetUpdateError } = staffTechnicalUpdateSlice.actions;
export default staffTechnicalUpdateSlice.reducer;
