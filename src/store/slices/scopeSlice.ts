import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface Scope {
  id: string | number;
  scope_title: string;
  scope_type: string;
  custom_type_name?: string;
  initial_fund: number;
  variation: number;
  pm_visibility: number;
  visible_amount: number;
  description?: string;
  start_date?: string;
  end_date?: string;
  status?: string;
  [key: string]: unknown;
}

interface ScopeState {
  loading: boolean;
  error: string | null;
  success: boolean;
  scopes: Scope[];
  scopesLoading: boolean;
  selectedScope: Scope | null;
  scopeDetailLoading: boolean;
}

const initialState: ScopeState = {
  loading: false,
  error: null,
  success: false,
  scopes: [],
  scopesLoading: false,
  selectedScope: null,
  scopeDetailLoading: false,
};

export const fetchScopes = createAsyncThunk(
  "scope/fetchAll",
  async (projectId: string | number, { rejectWithValue }) => {
    try {
      const response = await api.getEvents(`/api/v1/project/${projectId}/scope`);
      return (response.data?.response?.data ?? []) as Scope[];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch scopes");
    }
  }
);

export const fetchScopeById = createAsyncThunk(
  "scope/fetchById",
  async ({ projectId, scopeId }: { projectId: string | number; scopeId: string | number }, { rejectWithValue }) => {
    try {
      const response = await api.getEvents(`/api/v1/project/${projectId}/scope/${scopeId}`);
      return (response.data?.response?.data ?? response.data?.data ?? response.data) as Scope;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch scope");
    }
  }
);

export const createScope = createAsyncThunk(
  "scope/create",
  async ({projectId,payload}: { projectId: string | number; payload: Record<string, unknown> }, { rejectWithValue }) => {
    try {
      const response = await api.postEvents(`/api/v1/project/${projectId}/scope`, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to create scope");
    }
  }
);

export const updateScope = createAsyncThunk(
  "scope/update",
  async (
    { projectId, scopeId, payload }: { projectId: string | number; scopeId: string | number; payload: Record<string, unknown> },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.patchEvent(`/api/v1/project/${projectId}/scope/${scopeId}`, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update scope");
    }
  }
);

export const deleteScope = createAsyncThunk(
  "scope/delete",
  async ({ projectId, scopeId }: { projectId: string | number; scopeId: string | number }, { rejectWithValue }) => {
    try {
      await api.deleteEvents(`/api/v1/project/${projectId}/scope/${scopeId}`);
      return scopeId;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to delete scope");
    }
  }
);




const scopeSlice = createSlice({
  name: "scope",
  initialState,
  reducers: {
    resetScopeStatus: (state) => {
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchScopes.pending, (state) => {
        state.scopesLoading = true;
        state.error = null;
      })
      .addCase(fetchScopes.fulfilled, (state, action) => {
        state.scopesLoading = false;
        state.scopes = action.payload ?? [];
      })
      .addCase(fetchScopes.rejected, (state, action) => {
        state.scopesLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchScopeById.pending, (state) => {
        state.scopeDetailLoading = true;
        state.error = null;
      })
      .addCase(fetchScopeById.fulfilled, (state, action) => {
        state.scopeDetailLoading = false;
        state.selectedScope = action.payload;
      })
      .addCase(fetchScopeById.rejected, (state, action) => {
        state.scopeDetailLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createScope.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createScope.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(createScope.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateScope.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateScope.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(updateScope.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteScope.fulfilled, (state, action) => {
        state.scopes = state.scopes.filter((s) => s.id !== action.payload);
      });
  },
});

export const { resetScopeStatus } = scopeSlice.actions;
export default scopeSlice.reducer;
