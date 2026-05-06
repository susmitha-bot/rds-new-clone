import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface StaffSubscope {
  id: string | number;
  [key: string]: unknown;
}

interface StaffSubscopeState {
  loading: boolean;
  subscopesLoading: boolean;
  subscopeDetailLoading: boolean;
  error: string | null;
  subscopes: StaffSubscope[];
  selectedSubscope: StaffSubscope | null;
}

const initialState: StaffSubscopeState = {
  loading: false,
  subscopesLoading: false,
  subscopeDetailLoading: false,
  error: null,
  subscopes: [],
  selectedSubscope: null,
};

export const fetchStaffSubscopes = createAsyncThunk(
  "staffSubscope/fetchAll",
  async (
    { scopeId, silent = false }: { scopeId: string | number; silent?: boolean },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(
        `/api/v1/staff/${userId}/scope/${scopeId}/subscope`
      );
      const raw = response.data?.response?.data ?? response.data?.data ?? response.data;
      return { data: Array.isArray(raw) ? raw : [], silent };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch staff subscopes");
    }
  }
);

export const fetchStaffSubscopeById = createAsyncThunk(
  "staffSubscope/fetchById",
  async (
    { scopeId, subscopeId, silent = false }: { scopeId: string | number; subscopeId: string | number; silent?: boolean },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(
        `/api/v1/staff/${userId}/scope/${scopeId}/subscope/${subscopeId}`
      );
      const raw = response.data?.response?.data ?? response.data?.data ?? response.data;
      return { data: raw as StaffSubscope, silent };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch staff subscope");
    }
  }
);

const staffSubscopeSlice = createSlice({
  name: "staffSubscope",
  initialState,
  reducers: {
    resetStaffSubscopeStatus: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStaffSubscopes.pending, (state, action) => {
        if (!action.meta.arg.silent) state.subscopesLoading = true;
        state.error = null;
      })
      .addCase(fetchStaffSubscopes.fulfilled, (state, action) => {
        state.subscopesLoading = false;
        state.subscopes = action.payload.data;
      })
      .addCase(fetchStaffSubscopes.rejected, (state, action) => {
        state.subscopesLoading = false;
        state.error = action.payload as string || "Unexpected error occurred";
      })

      .addCase(fetchStaffSubscopeById.pending, (state, action) => {
        if (!action.meta.arg.silent) {
          state.subscopeDetailLoading = true;
          state.selectedSubscope = null;
        }
        state.error = null;
      })
      .addCase(fetchStaffSubscopeById.fulfilled, (state, action) => {
        state.subscopeDetailLoading = false;
        state.selectedSubscope = action.payload.data;
      })
      .addCase(fetchStaffSubscopeById.rejected, (state, action) => {
        state.subscopeDetailLoading = false;
        state.error = action.payload as string || "Unexpected error occurred";
      });
  },
});

export const { resetStaffSubscopeStatus } = staffSubscopeSlice.actions;
export default staffSubscopeSlice.reducer;
