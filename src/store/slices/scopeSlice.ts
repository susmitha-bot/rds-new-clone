import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface Sheet {
  id: string | number;
  sheet_name?: string;
  price?: number;
  drawing_number?: string;
  drawing_category?: string;
  drawing_description?: string;
  current_status?: string;
  target_submission_date?: string;
  actual_submission_date?: string;
  transmital_ref?: string;
  [key: string]: unknown;
}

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
  sheets: Sheet[];
  sheetsLoading: boolean;
  sheetStatuses: string[];
  sheetStatusesLoading: boolean;
}

const initialState: ScopeState = {
  loading: false,
  error: null,
  success: false,
  scopes: [],
  scopesLoading: false,
  selectedScope: null,
  scopeDetailLoading: false,
  sheets: [],
  sheetsLoading: false,
  sheetStatuses: [],
  sheetStatusesLoading: false,
};

export const fetchScopes = createAsyncThunk(
  "scope/fetchAll",
  async (projectId: string | number, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.getEvents(`/api/v1/users/${userId}/project/${projectId}/scope`);
      return (response.data?.response?.data ?? []) as Scope[];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch scopes");
    }
  }
);

export const fetchScopeById = createAsyncThunk(
  "scope/fetchById",
  async ({ projectId, scopeId }: { projectId: string | number; scopeId: string | number }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.getEvents(`/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}`);
      return (response.data?.response?.data ?? response.data?.data ?? response.data) as Scope;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch scope");
    }
  }
);

export const createScope = createAsyncThunk(
  "scope/create",
  async ({projectId,payload}: { projectId: string | number; payload: Record<string, unknown> }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.postEvents(`/api/v1/users/${userId}/project/${projectId}/scope`, payload);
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
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.patchEvent(`/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}`, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update scope");
    }
  }
);

export const deleteScope = createAsyncThunk(
  "scope/delete",
  async ({ projectId, scopeId }: { projectId: string | number; scopeId: string | number }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    try {
      await api.deleteEvents(`/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}`);
      return scopeId;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to delete scope");
    }
  }
);

export const fetchSheets = createAsyncThunk(
  "scope/fetchSheets",
  async ({ projectId, scopeId, scopeType }: { projectId: string | number; scopeId: string | number; scopeType: string }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/sheet`,
      "custom":   `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/custom_sheet`,
    };
    const url = endpointMap[scopeType];
    if (!url) return rejectWithValue(`Unknown scope type: ${scopeType}`);
    try {
      const response = await api.getEvents(url);
      return (response.data?.response?.data ?? response.data?.data ?? response.data) as any[];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch sheets");
    }
  }
);

export const deleteSheet = createAsyncThunk(
  "scope/deleteSheet",
  async (
    { projectId, scopeId, sheetId, scopeType }: { projectId: string | number; scopeId: string | number; sheetId: string | number; scopeType: string },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/sheet/${sheetId}`,
      "custom":   `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/custom_sheet/${sheetId}`,
    };
    const url = endpointMap[scopeType];
    if (!url) return rejectWithValue(`Unknown scope type: ${scopeType}`);
    try {
      await api.deleteEvents(url);
      return sheetId;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to delete sheet");
    }
  }
);

export const createSheet = createAsyncThunk(
  "scope/createSheet",
  async (
    { projectId, scopeId, scopeType, payload }: {
      projectId: string | number;
      scopeId: string | number;
      scopeType: string;
      payload: Record<string, unknown>;
    },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/sheet`,
      "custom":   `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/custom_sheet`,
    };
    const url = endpointMap[scopeType];
    if (!url) return rejectWithValue(`Unknown scope type: ${scopeType}`);
    try {
      const response = await api.postEvents(url, payload);
      return response.data?.response?.data ?? response.data?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to create sheet");
    }
  }
);

export const importSheets = createAsyncThunk(
  "scope/importSheets",
  async (
    { projectId, scopeId, scopeType, file }: {
      projectId: string | number;
      scopeId: string | number;
      scopeType: string;
      file: File;
    },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/sheet/import`,
      "custom":   `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/custom_sheet/import`,
    };
    const url = endpointMap[scopeType];
    if (!url) return rejectWithValue(`Unknown scope type: ${scopeType}`);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.postEvents(url, formData);
      return response.data?.response?.data ?? response.data?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to import sheets");
    }
  }
);

export const fetchSheetStatuses = createAsyncThunk(
  "scope/fetchSheetStatuses",
  async (projectId: string | number, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.getEvents(`/api/v1/users/${userId}/project/${projectId}/scope/sheet/statuses`);
      const data = response.data?.response?.data ?? response.data?.data ?? response.data;
      return (Array.isArray(data) ? data : []) as string[];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch sheet statuses");
    }
  }
);

export const updateSheetStatus = createAsyncThunk(
  "scope/updateSheetStatus",
  async (
    { projectId, scopeId, sheetId, scopeType, status }: {
      projectId: string | number;
      scopeId: string | number;
      sheetId: string | number;
      scopeType: string;
      status: string;
    },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/sheet/${sheetId}/update_status`,
      "custom":   `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/custom_sheet/${sheetId}/update_status`,
    };
    const url = endpointMap[scopeType];
    if (!url) return rejectWithValue(`Unknown scope type: ${scopeType}`);
    try {
      const response = await api.patchEvent(url, { status });
      return response.data?.response?.data ?? response.data?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update sheet status");
    }
  }
);

export const importScopes = createAsyncThunk(
  "scope/importScopes",
  async ({ projectId, file }: { projectId: string | number; file: File }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.postEvents(`/api/v1/users/${userId}/project/${projectId}/scope/import`, formData);
      return response.data?.response?.data ?? response.data?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to import scopes");
    }
  }
);

export const updateSheet = createAsyncThunk(
  "scope/updateSheet",
  async (
    { projectId, scopeId, sheetId, scopeType, payload }: {
      projectId: string | number;
      scopeId: string | number;
      sheetId: string | number;
      scopeType: string;
      payload: Record<string, unknown>;
    },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/sheet/${sheetId}`,
      "custom":   `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/custom_sheet/${sheetId}`,
    };
    const url = endpointMap[scopeType];
    if (!url) return rejectWithValue(`Unknown scope type: ${scopeType}`);
    try {
      const response = await api.patchEvent(url, payload);
      return response.data?.response?.data ?? response.data?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update sheet");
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
      .addCase(fetchSheets.pending, (state) => { state.sheetsLoading = true; state.error = null; })
      .addCase(fetchSheets.fulfilled, (state, action) => {
        state.sheetsLoading = false;
        state.sheets = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchSheets.rejected, (state, action) => {
        state.sheetsLoading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteScope.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(deleteScope.fulfilled, (state, action) => {
        state.loading = false;
        state.scopes = state.scopes.filter((s) => s.id !== action.payload);
      })
      .addCase(deleteScope.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(deleteSheet.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(deleteSheet.fulfilled, (state, action) => {
        state.loading = false;
        state.sheets = state.sheets.filter((s) => s.id !== action.payload);
      })
      .addCase(deleteSheet.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(createSheet.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createSheet.fulfilled, (state) => { state.loading = false; })
      .addCase(createSheet.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(updateSheet.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(updateSheet.fulfilled, (state) => { state.loading = false; })
      .addCase(updateSheet.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(importSheets.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(importSheets.fulfilled, (state) => { state.loading = false; })
      .addCase(importSheets.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(importScopes.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(importScopes.fulfilled, (state) => { state.loading = false; })
      .addCase(importScopes.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(fetchSheetStatuses.pending, (state) => { state.sheetStatusesLoading = true; })
      .addCase(fetchSheetStatuses.fulfilled, (state, action) => { state.sheetStatusesLoading = false; state.sheetStatuses = action.payload; })
      .addCase(fetchSheetStatuses.rejected, (state, action) => { state.sheetStatusesLoading = false; state.error = action.payload as string; })
      .addCase(updateSheetStatus.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(updateSheetStatus.fulfilled, (state) => { state.loading = false; })
      .addCase(updateSheetStatus.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; });
  },
});

export const { resetScopeStatus } = scopeSlice.actions;
export default scopeSlice.reducer;
