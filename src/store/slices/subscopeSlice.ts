import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface Subscope {
  id: string | number;
  subtask_title: string;
  subtask_type: string;
  description: string;
  start_date: string;
  end_date: string;
  initial_fund: number;
  variation: number;
  pm_visibility: number;
  visible_amount: number;
  reference_links: Array<{ label: string; url: string }>;
  status?: string;
  progress?: number;
  total_progress_percentage: number;
  assignees?: any[];
  [key: string]: unknown;
}

interface SubscopeState {
  loading: boolean;
  error: string | null;
  success: boolean;
  subscopes: Subscope[];
  subscopesLoading: boolean;
  selectedSubscope: Subscope | null;
  selectedSubscopeLoading: boolean;
  sheets: any[];
  sheetsLoading: boolean;
  subscopeSheetStatuses: string[];
  subscopeStatuses: string[];
}

const initialState: SubscopeState = {
  loading: false,
  error: null,
  success: false,
  subscopes: [],
  subscopesLoading: false,
  selectedSubscope: null,
  selectedSubscopeLoading: false,
  sheets: [],
  sheetsLoading: false,
  subscopeSheetStatuses: [],
  subscopeStatuses: [],
};

export const fetchSubscopes = createAsyncThunk(
  "subscope/fetchAll",
  async ({ scopeId }: { scopeId: string | number; silent?: boolean }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.getEvents(`/api/v1/users/${userId}/scope/${scopeId}/subscope`);
      const data = response.data?.response?.data ?? response.data?.data ?? response.data;
      return (Array.isArray(data) ? data : []) as Subscope[];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch subscopes");
    }
  }
);

export const fetchSubscopeById = createAsyncThunk(
  "subscope/fetchById",
  async (
    { scopeId, subscopeId }: { scopeId: string | number; subscopeId: string | number },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.getEvents(
        `/api/v1/users/${userId}/scope/${scopeId}/subscope/${subscopeId}`
      );
      const data = response.data?.response?.data ?? response.data?.data ?? response.data;
      return data as Subscope;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch subscope detail");
    }
  }
);

export const createSubscope = createAsyncThunk(
  "subscope/create",
  async (
    { scopeId, payload }: { scopeId: string | number; payload: Record<string, unknown> },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.postEvents(`/api/v1/users/${userId}/scope/${scopeId}/subscope`, payload);
      return response.data?.response?.data ?? response.data?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to create subscope");
    }
  }
);

export const updateSubscope = createAsyncThunk(
  "subscope/update",
  async (
    { scopeId, subscopeId, payload }: {
      scopeId: string | number;
      subscopeId: string | number;
      payload: Record<string, unknown>;
    },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.putEvent(
        `/api/v1/users/${userId}/scope/${scopeId}/subscope/${subscopeId}`,
        payload
      );
      return response.data?.response?.data ?? response.data?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update subscope");
    }
  }
);

export const deleteSubscope = createAsyncThunk(
  "subscope/delete",
  async (
    { scopeId, subscopeId }: { scopeId: string | number; subscopeId: string | number },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      await api.deleteEvents(
        `/api/v1/users/${userId}/scope/${scopeId}/subscope/${subscopeId}`
      );
      return subscopeId;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to delete subscope");
    }
  }
);

export const updateSubscopeStatus = createAsyncThunk(
  "subscope/updateStatus",
  async (
    { scopeId, subscopeId, status }: { scopeId: string | number; subscopeId: string | number; status: string },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.patchEvent(
        `/api/v1/users/${userId}/scope/${scopeId}/subscope/${subscopeId}/status`,
        { status }
      );
      return response.data?.response?.data ?? response.data?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update subscope status");
    }
  }
);

export const fetchSubscopeStatuses = createAsyncThunk(
  "subscope/fetchStatuses",
  async ({ scopeId }: { scopeId: string | number }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.getEvents(`/api/v1/users/${userId}/scope/${scopeId}/subscope/statuses`);
      const data = response.data?.response?.data ?? response.data?.data ?? response.data;
      return (Array.isArray(data) ? data : []) as string[];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch subscope statuses");
    }
  }
);

export const addSubscopeAssignees = createAsyncThunk(
  "subscope/addAssignees",
  async (
    { scopeId, subtaskId, employee_ids }: {
      scopeId: string | number; subtaskId: string | number; employee_ids: number[];
    },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.postEvents(
        `/api/v1/users/${userId}/scope/${scopeId}/subscope/${subtaskId}/assignees`,
        { employee_ids }
      );
      return { subtaskId, data: response.data };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to add subscope assignees");
    }
  }
);

export const removeSubscopeAssignees = createAsyncThunk(
  "subscope/removeAssignees",
  async (
    { scopeId, subtaskId, employee_ids }: {
      scopeId: string | number; subtaskId: string | number; employee_ids: number[];
    },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.deleteEvents(
        `/api/v1/users/${userId}/scope/${scopeId}/subscope/${subtaskId}/assignees`,
        { data: { employee_ids } }
      );
      return { subtaskId, data: response.data };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to remove subscope assignees");
    }
  }
);

export const fetchSubscopeSheets = createAsyncThunk(
  "subscope/fetchSheets",
  async ({ subtaskId, scopeType }: { subtaskId: string | number; scopeType: string }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/subscope/${subtaskId}/sheet`,
      "custom":   `/api/v1/users/${userId}/subscope/${subtaskId}/custom-sheet`,
    };
    const url = endpointMap[scopeType] || `/api/v1/users/${userId}/subscope/${subtaskId}/sheet`;
    try {
      const response = await api.getEvents(url);
      return (response.data?.response?.data ?? response.data?.data ?? response.data) as any[];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch subscope sheets");
    }
  }
);

export const createSubscopeSheet = createAsyncThunk(
  "subscope/createSheet",
  async ({ subtaskId, scopeType, payload }: { subtaskId: string | number; scopeType: string; payload: any }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/subscope/${subtaskId}/sheet`,
      "custom":   `/api/v1/users/${userId}/subscope/${subtaskId}/custom-sheet`,
    };
    const url = endpointMap[scopeType] || `/api/v1/users/${userId}/subscope/${subtaskId}/sheet`;
    try {
      const response = await api.postEvents(url, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to create sheet");
    }
  }
);

export const updateSubscopeSheet = createAsyncThunk(
  "subscope/updateSheet",
  async ({ subtaskId, sheetId, scopeType, payload }: { subtaskId: string | number; sheetId: string | number; scopeType: string; payload: any }, _thunkAPI) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/subscope/${subtaskId}/sheet/${sheetId}`,
      "custom":   `/api/v1/users/${userId}/subscope/${subtaskId}/custom-sheet/${sheetId}`,
    };
    const url = endpointMap[scopeType] || `/api/v1/users/${userId}/subscope/${subtaskId}/sheet/${sheetId}`;
    try {
      const response = await api.putEvent(url, payload);
      return response.data;
    } catch (err: any) {
    }
  }
);

export const addSubscopeSheetAssignees = createAsyncThunk(
  "subscope/addSheetAssignees",
  async ({ subtaskId, sheetId, scopeType, employee_ids }: { subtaskId: string | number; sheetId: string | number; scopeType: string; employee_ids: number[] }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/subscope/${subtaskId}/sheet/${sheetId}/assignees`,
      "custom":   `/api/v1/users/${userId}/subscope/${subtaskId}/custom-sheet/${sheetId}/assignees`,
    };
    const url = endpointMap[scopeType] || `/api/v1/users/${userId}/subscope/${subtaskId}/sheet/${sheetId}/assignees`;
    try {
      const response = await api.postEvents(url, { employee_ids });
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to add sheet assignees");
    }
  }
);

export const removeSubscopeSheetAssignees = createAsyncThunk(
  "subscope/removeSheetAssignees",
  async ({ subtaskId, sheetId, scopeType, employee_ids }: { subtaskId: string | number; sheetId: string | number; scopeType: string; employee_ids: number[] }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/subscope/${subtaskId}/sheet/${sheetId}/assignees`,
      "custom":   `/api/v1/users/${userId}/subscope/${subtaskId}/custom-sheet/${sheetId}/assignees`,
    };
    const url = endpointMap[scopeType] || `/api/v1/users/${userId}/subscope/${subtaskId}/sheet/${sheetId}/assignees`;
    try {
      const response = await api.deleteEvents(url, { data: { employee_ids } });
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to remove sheet assignees");
    }
  }
);

export const deleteSubscopeSheet = createAsyncThunk(
  "subscope/deleteSheet",
  async ({ subtaskId, sheetId, scopeType }: { subtaskId: string | number; sheetId: string | number; scopeType: string }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/subscope/${subtaskId}/sheet/${sheetId}`,
      "custom":   `/api/v1/users/${userId}/subscope/${subtaskId}/custom-sheet/${sheetId}`,
    };
    const url = endpointMap[scopeType] || `/api/v1/users/${userId}/subscope/${subtaskId}/sheet/${sheetId}`;
    try {
      await api.deleteEvents(url);
      return sheetId;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to delete sheet");
    }
  }
);

export const importSubscopeSheets = createAsyncThunk(
  "subscope/importSheets",
  async ({ subtaskId, scopeType, formData }: { subtaskId: string | number; scopeType: string; formData: FormData }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/subscope/${subtaskId}/sheet/import`,
      "custom":   `/api/v1/users/${userId}/subscope/${subtaskId}/custom-sheet/import`,
    };
    const url = endpointMap[scopeType] || `/api/v1/users/${userId}/subscope/${subtaskId}/sheet/import`;
    try {
      const response = await api.postEvents(url, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to import sheets");
    }
  }
);

export const fetchSubscopeSheetStatuses = createAsyncThunk(
  "subscope/fetchSheetStatuses",
  async ({ subtaskId,  scopeType }: { subtaskId: string | number;  scopeType: string }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/subscope/${subtaskId}/sheet/statuses`,
      "custom":   `/api/v1/users/${userId}/subscope/${subtaskId}/custom-sheet/statuses`,
    };
    const url = endpointMap[scopeType] || `/api/v1/users/${userId}/subscope/${subtaskId}/sheet/statuses`;
    try {
      const response = await api.getEvents(url);
      const data = response.data?.response?.data ?? response.data?.data ?? response.data;
      return (Array.isArray(data) ? data : []) as string[];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch sheet statuses");
    }
  }
);

export const updateSubscopeSheetStatus = createAsyncThunk(
  "subscope/updateSheetStatus",
  async ({ subtaskId, sheetId, scopeType, status }: { subtaskId: string | number; sheetId: string | number; scopeType: string; status: string }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/subscope/${subtaskId}/sheet/${sheetId}/status`,
      "custom":   `/api/v1/users/${userId}/subscope/${subtaskId}/custom-sheet/${sheetId}/status`,
    };
    const url = endpointMap[scopeType] || `/api/v1/users/${userId}/subscope/${subtaskId}/sheet/${sheetId}/status`;
    try {
      const response = await api.patchEvent(url, { status });
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update sheet status");
    }
  }
);

const subscopeSlice = createSlice({
  name: "subscope",
  initialState,
  reducers: {
    resetSubscopeStatus: (state) => {
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubscopes.pending, (state, action) => { 
        if (!action.meta.arg.silent) state.subscopesLoading = true; 
        state.error = null; 
      })
      .addCase(fetchSubscopes.fulfilled, (state, action) => {
        state.subscopesLoading = false;
        const data = Array.isArray(action.payload) ? action.payload : [];
        state.subscopes = data.map((s: any) => ({
          ...s,
          assignees: s.subtask_assignees || s.assignees || [],
        }));
      })
      .addCase(fetchSubscopes.rejected, (state, action) => { state.subscopesLoading = false; state.error = action.payload as string; })

      .addCase(fetchSubscopeById.pending, (state) => { state.selectedSubscopeLoading = true; state.error = null; state.selectedSubscope = null; })
      .addCase(fetchSubscopeById.fulfilled, (state, action) => {
        state.selectedSubscopeLoading = false;
        const s = action.payload as any;
        state.selectedSubscope = {
          ...s,
          assignees: s.subtask_assignees || s.assignees || [],
        };
      })
      .addCase(fetchSubscopeById.rejected, (state, action) => { state.selectedSubscopeLoading = false; state.error = action.payload as string; })

      .addCase(createSubscope.pending, (state) => { state.loading = true; state.error = null; state.success = false; })
      .addCase(createSubscope.fulfilled, (state) => { state.loading = false; state.success = true; })
      .addCase(createSubscope.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(updateSubscope.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(updateSubscope.fulfilled, (state) => { state.loading = false; })
      .addCase(updateSubscope.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(deleteSubscope.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(deleteSubscope.fulfilled, (state, action) => {
        state.loading = false;
        state.subscopes = state.subscopes.filter((s) => String(s.id) !== String(action.payload));
      })
      .addCase(deleteSubscope.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(addSubscopeAssignees.pending, (state) => { state.loading = true; })
      .addCase(addSubscopeAssignees.fulfilled, (state) => { state.loading = false; })
      .addCase(addSubscopeAssignees.rejected, (state) => { state.loading = false; })

      .addCase(removeSubscopeAssignees.pending, (state) => { state.loading = true; })
      .addCase(removeSubscopeAssignees.fulfilled, (state, action) => {
        state.loading = false;
        const { subtaskId } = action.payload;
        // Optional: Perform optimistic removal from the subscope's local assignees list
        const subscope = state.subscopes.find(s => String(s.id) === String(subtaskId));
        if (subscope && subscope.assignees) {
          const removedIds = action.meta.arg.employee_ids.map(String);
          subscope.assignees = subscope.assignees.filter(a => !removedIds.includes(String(a.employee_id)));
        }
      })
      .addCase(removeSubscopeAssignees.rejected, (state) => { state.loading = false; })

      .addCase(fetchSubscopeSheets.pending, (state) => { state.sheetsLoading = true; })
      .addCase(fetchSubscopeSheets.fulfilled, (state, action) => {
        state.sheetsLoading = false;
        state.sheets = action.payload || [];
      })
      .addCase(fetchSubscopeSheets.rejected, (state) => { state.sheetsLoading = false; })

      .addCase(createSubscopeSheet.pending, (state) => { state.loading = true; state.success = false; })
      .addCase(createSubscopeSheet.fulfilled, (state) => { state.loading = false; state.success = true; })
      .addCase(createSubscopeSheet.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(updateSubscopeSheet.pending, (state) => { state.loading = true; })
      .addCase(updateSubscopeSheet.fulfilled, (state) => { state.loading = false; state.success = true; })
      .addCase(updateSubscopeSheet.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(deleteSubscopeSheet.pending, (state) => { state.loading = true; })
      .addCase(deleteSubscopeSheet.fulfilled, (state, action) => {
        state.loading = false;
        state.sheets = state.sheets.filter(s => String(s.id) !== String(action.payload));
      })
      .addCase(deleteSubscopeSheet.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(importSubscopeSheets.pending, (state) => { state.loading = true; state.success = false; })
      .addCase(importSubscopeSheets.fulfilled, (state) => { state.loading = false; state.success = true; })
      .addCase(importSubscopeSheets.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(fetchSubscopeSheetStatuses.pending, () => {})
      .addCase(fetchSubscopeSheetStatuses.fulfilled, (state, action) => {
        state.subscopeSheetStatuses = action.payload;
      })
      .addCase(fetchSubscopeSheetStatuses.rejected, () => {})

      .addCase(fetchSubscopeStatuses.pending, () => {})
      .addCase(fetchSubscopeStatuses.fulfilled, (state, action) => { state.subscopeStatuses = action.payload; })
      .addCase(fetchSubscopeStatuses.rejected, () => {})

      .addCase(updateSubscopeSheetStatus.pending, (state) => { state.loading = true; })
      .addCase(updateSubscopeSheetStatus.fulfilled, (state) => { state.loading = false; })
      .addCase(updateSubscopeSheetStatus.rejected, (state) => { state.loading = false; });
  },
});

export const { resetSubscopeStatus } = subscopeSlice.actions;
export default subscopeSlice.reducer;
