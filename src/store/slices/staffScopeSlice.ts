import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface StaffScope {
  id: string | number;
  [key: string]: unknown;
}

interface StaffScopeState {
  loading: boolean;
  scopesLoading: boolean;
  scopeDetailLoading: boolean;
  error: string | null;
  scopes: StaffScope[];
  selectedScope: StaffScope | null;
}

const initialState: StaffScopeState = {
  loading: false,
  scopesLoading: false,
  scopeDetailLoading: false,
  error: null,
  scopes: [],
  selectedScope: null,
};

export const fetchStaffScopes = createAsyncThunk(
  "staffScope/fetchAll",
  async (
    { projectId, silent = false }: { projectId: string | number; silent?: boolean },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(
        `/api/v1/staff/${userId}/project/${projectId}/scope`
      );
      const raw = response.data?.response?.data ?? response.data?.data ?? response.data;
      return { data: Array.isArray(raw) ? raw : [], silent };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch staff scopes");
    }
  }
);

export const fetchStaffScopeById = createAsyncThunk(
  "staffScope/fetchById",
  async (
    { projectId, scopeId, silent = false }: { projectId: string | number; scopeId: string | number; silent?: boolean },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(
        `/api/v1/staff/${userId}/project/${projectId}/scope/${scopeId}`
      );
      const raw = response.data?.response?.data ?? response.data?.data ?? response.data;
      return { data: raw as StaffScope, silent };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch staff scope");
    }
  }
);

const staffScopeSlice = createSlice({
  name: "staffScope",
  initialState,
  reducers: {
    resetStaffScopeStatus: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStaffScopes.pending, (state, action) => {
        if (!action.meta.arg.silent) state.scopesLoading = true;
        state.error = null;
      })
      .addCase(fetchStaffScopes.fulfilled, (state, action) => {
        state.scopesLoading = false;
        state.scopes = action.payload.data;
      })
      .addCase(fetchStaffScopes.rejected, (state, action) => {
        state.scopesLoading = false;
        state.error = action.payload as string || "Unexpected error occurred";
      })

      .addCase(fetchStaffScopeById.pending, (state, action) => {
        if (!action.meta.arg.silent) {
          state.scopeDetailLoading = true;
          state.selectedScope = null;
        }
        state.error = null;
      })
      .addCase(fetchStaffScopeById.fulfilled, (state, action) => {
        state.scopeDetailLoading = false;
        state.selectedScope = action.payload.data;
      })
      .addCase(fetchStaffScopeById.rejected, (state, action) => {
        state.scopeDetailLoading = false;
        state.error = action.payload as string || "Unexpected error occurred";
      });
  },
});

export const { resetStaffScopeStatus } = staffScopeSlice.actions;
export default staffScopeSlice.reducer;
