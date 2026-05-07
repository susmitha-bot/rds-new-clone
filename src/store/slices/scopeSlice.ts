import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface SheetAssignee {
  sheet_id: number;
  employee_id: number;
  employee: {
    id: number;
    name: string;
    profilePic?: string;
    role?: string;
    employeeNo?: string;
  };
}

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
  assignees?: SheetAssignee[];
  [key: string]: unknown;
}

export interface ActivityClaim {
  id?: string | number;
  date: string;
  type?: string;
  hours?: number;
  description?: string;
  status?: string;
  employee?: {
    id: number;
    name: string;
    profilePic?: string;
    role?: string;
    employeeNo?: string;
  };
  [key: string]: unknown;
}

export interface TechnicalUpdate {
  id?: string | number;
  date: string;
  update_description: string;
  employee?: {
    id: number;
    name: string;
    profilePic?: string;
    role?: string;
    employeeNo?: string;
  };
  [key: string]: unknown;
}

export interface ScopeAssignee {
  scope_id: number;
  employee_id: number;
  employee: {
    id: number;
    name: string;
    profilePic: string;
    role: string;
    employeeNo?: string;
  };
}

export interface Scope {
  id: string | number;
  scope_title: string;
  scope_type: string;
  custom_type_name?: string;
  initial_fund: number;
  india_budget?: number;
  variation: number;
  pm_visibility: number;
  visible_amount: number;
  total_progress_percentage: number;
  section_type?: string;
  estimated_hours?: number;
  proposal_estimated_hours?: number;
  description?: string;
  start_date?: string;
  end_date?: string;
  status?: string;
  scope_assignees?: ScopeAssignee[]; // raw API field name
  assignees?: ScopeAssignee[];       // normalized field used by UI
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
  scopeStatuses: string[];
  addingAssignee: boolean;
  removingAssignee: boolean;
  technicalUpdates: TechnicalUpdate[];
  technicalUpdatesLoading: boolean;
  technicalUpdatesMeta: { page: number; limit: number; total_count: number; total_pages: number };
  activityClaims: ActivityClaim[];
  activityClaimsLoading: boolean;
  activityClaimsMeta: { page: number; limit: number; total_count: number; total_pages: number };
  progressUpdates: any[];
  progressUpdatesLoading: boolean;
  progressUpdatesMeta: { page: number; limit: number; total_count: number; total_pages: number };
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
  scopeStatuses: [],
  addingAssignee: false,
  removingAssignee: false,
  technicalUpdates: [],
  technicalUpdatesLoading: false,
  technicalUpdatesMeta: { page: 1, limit: 5, total_count: 0, total_pages: 1 },
  activityClaims: [],
  activityClaimsLoading: false,
  activityClaimsMeta: { page: 1, limit: 5, total_count: 0, total_pages: 1 },
  progressUpdates: [],
  progressUpdatesLoading: false,
  progressUpdatesMeta: { page: 1, limit: 10, total_count: 0, total_pages: 1 },
};

// ── Thunks ───────────────────────────────────────────────────────────────────

export const fetchScopes = createAsyncThunk(
  "scope/fetchAll",
  async (
    { projectId, silent = false }: { projectId: string | number; silent?: boolean },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.getEvents(`/api/v1/users/${userId}/project/${projectId}/scope`);
      // Handle all API response shapes
      const raw = response.data?.response?.data ?? response.data?.data ?? response.data;
      const scopes = (Array.isArray(raw) ? raw : []) as Scope[];
      // API returns `scope_assignees`; normalize to `assignees` and deduplicate
      const normalized = scopes.map((scope) => ({
        ...scope,
        assignees: Array.from(
          new Map(
            (
              (scope.scope_assignees as ScopeAssignee[]) ||
              (scope.assignees as ScopeAssignee[]) ||
              []
            ).map((a) => [a.employee_id, a])
          ).values()
        ),
      }));
      return { data: normalized, silent };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch scopes");
    }
  }
);

export const fetchScopeById = createAsyncThunk(
  "scope/fetchById",
  async (
    { projectId, scopeId, silent = false }: { projectId: string | number; scopeId: string | number; silent?: boolean },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.getEvents(`/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}`);
      return { data: (response.data?.response?.data ?? response.data?.data ?? response.data) as Scope, silent };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch scope");
    }
  }
);

export const createScope = createAsyncThunk(
  "scope/create",
  async ({ projectId, payload }: { projectId: string | number; payload: Record<string, unknown> }, { rejectWithValue }) => {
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

export const updateScopeStatus = createAsyncThunk(
  "scope/updateStatus",
  async (
    { projectId, scopeId, status }: { projectId: string | number; scopeId: string | number; status: string },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.patchEvent(
        `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/update_status`,
        { status }
      );
      return response.data?.response?.data ?? response.data?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update scope status");
    }
  }
);

export const fetchScopeStatuses = createAsyncThunk(
  "scope/fetchScopeStatuses",
  async ({ projectId }: { projectId: string | number }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.getEvents(`/api/v1/users/${userId}/project/${projectId}/scope/statuses`);
      const data = response.data?.response?.data ?? response.data?.data ?? response.data;
      return (Array.isArray(data) ? data : []) as string[];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch scope statuses");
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
  async (
    { projectId, scopeId, scopeType }: { projectId: string | number; scopeId: string | number; scopeType: string },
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
    { projectId, scopeId, sheetId, scopeType }: {
      projectId: string | number; scopeId: string | number; sheetId: string | number; scopeType: string;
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
      projectId: string | number; scopeId: string | number; scopeType: string; payload: Record<string, unknown>;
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
      projectId: string | number; scopeId: string | number; scopeType: string; file: File;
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
      projectId: string | number; scopeId: string | number; sheetId: string | number; scopeType: string; status: string;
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
  async (
    { projectId, file, scopeType, customTypeName, pmVisibility }: {
      projectId: string | number;
      file: File;
      scopeType?: string;
      customTypeName?: string;
      pmVisibility?: number;
    },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (scopeType) formData.append("scope_type", scopeType);
      if (customTypeName) formData.append("custom_type_name", customTypeName);
      if (pmVisibility !== undefined) formData.append("pm_visibility", String(pmVisibility));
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
      projectId: string | number; scopeId: string | number; sheetId: string | number; scopeType: string; payload: Record<string, unknown>;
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
    }
  }
);

export const addScopeSheetAssignees = createAsyncThunk(
  "scope/addSheetAssignees",
  async ({ projectId, scopeId, sheetId, scopeType, employee_ids }: { projectId: string | number; scopeId: string | number; sheetId: string | number; scopeType: string; employee_ids: number[] }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/sheet/${sheetId}/assignees`,
      "custom":   `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/custom_sheet/${sheetId}/assignees`,
    };
    const url = endpointMap[scopeType];
    try {
      await api.postEvents(url, { employee_ids });
      return { sheetId, employeeId: employee_ids[0] };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to add sheet assignees");
    }
  }
);

export const removeScopeSheetAssignees = createAsyncThunk(
  "scope/removeSheetAssignees",
  async ({ projectId, scopeId, sheetId, scopeType, employee_ids }: { projectId: string | number; scopeId: string | number; sheetId: string | number; scopeType: string; employee_ids: number[] }, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    const endpointMap: Record<string, string> = {
      "2d_model": `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/sheet/${sheetId}/assignees`,
      "custom":   `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/custom_sheet/${sheetId}/assignees`,
    };
    const url = endpointMap[scopeType];
    try {
      await api.deleteEvents(url, { data: { employee_ids } });
      return { sheetId, employeeId: employee_ids[0] };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to remove sheet assignees");
    }
  }
);

export const fetchTechnicalUpdates = createAsyncThunk(
  "scope/fetchTechnicalUpdates",
  async (
    { userId, scopeId, subtaskId, page, limit }: { userId: string | number; scopeId?: string | number; subtaskId?: string | number; page?: number; limit?: number },
    { rejectWithValue }
  ) => {
    try {
      const qs = new URLSearchParams();
      if (scopeId) qs.set("scope_id", String(scopeId));
      if (subtaskId) qs.set("subtask_id", String(subtaskId));
      if (page) qs.set("page", String(page));
      if (limit) qs.set("limit", String(limit));
      const query = qs.toString() ? `?${qs.toString()}` : "";
      const response = await api.getEvents(
        `/api/v1/users/${userId}/employee/technical-update${query}`
      );
      const res = response.data?.response ?? response.data;
      const data = res?.data ?? res;
      const updates = (Array.isArray(data?.updates ?? data) ? (data?.updates ?? data) : []) as TechnicalUpdate[];
      return {
        updates,
        meta: {
          page: res?.page ?? page ?? 1,
          limit: res?.limit ?? limit ?? 5,
          total_pages: res?.total_pages ?? 1,
          total_count: res?.total_count ?? updates.length,
        },
      };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch technical updates");
    }
  }
);

export const createTechnicalUpdate = createAsyncThunk(
  "scope/createTechnicalUpdate",
  async (
    { payload, scopeId, subtaskId }: { payload: Record<string, unknown>; scopeId?: string | number; subtaskId?: string | number },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const qs = new URLSearchParams();
      if (scopeId) qs.set("scope_id", String(scopeId));
      if (subtaskId) qs.set("subtask_id", String(subtaskId));
      const query = qs.toString() ? `?${qs.toString()}` : "";
      const response = await api.postEvents(
        `/api/v1/users/${userId}/employee/technical-update${query}`,
        payload
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to create technical update");
    }
  }
);

export const deleteActivityClaim = createAsyncThunk(
  "scope/deleteActivityClaim",
  async (claimId: string | number, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    try {
      await api.deleteEvents(
        `/api/v1/users/${userId}/employee/activity-claim/${claimId}`
      );
      return claimId;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to delete activity claim");
    }
  }
);

export const updateActivityClaim = createAsyncThunk(
  "scope/updateActivityClaim",
  async (
    { claimId, payload }: { claimId: string | number; payload: Record<string, unknown> },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.patchEvent(
        `/api/v1/users/${userId}/employee/activity-claim/${claimId}`,
        payload
      );
      return response.data?.response?.data ?? response.data?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update activity claim");
    }
  }
);

export const fetchActivityClaims = createAsyncThunk(
  "scope/fetchActivityClaims",
  async (params: Record<string, any> = {}, { rejectWithValue }) => {
    const userId = localStorage.getItem("userId");
    try {
      const queryString = new URLSearchParams(params as any).toString();
      const url = `/api/v1/users/${userId}/employee/activity-claim${queryString ? `?${queryString}` : ""}`;
      const response = await api.getEvents(url);
      const res = response.data?.response ?? response.data;
      const data = res?.data ?? res;
      const claims = (Array.isArray(data?.claims ?? data) ? (data?.claims ?? data) : []) as ActivityClaim[];
      return {
        claims,
        meta: {
          page: res?.page ?? params.page ?? 1,
          limit: res?.limit ?? params.limit ?? 5,
          total_pages: res?.total_pages ?? 1,
          total_count: res?.total_count ?? claims.length,
        },
      };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch activity claims");
    }
  }
);

export const updateActivityClaimStatus = createAsyncThunk(
  "scope/updateActivityClaimStatus",
  async (
    { claimId, status }: { claimId: string | number; status: string },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.patchEvent(
        `/api/v1/users/${userId}/employee/activity-claim/${claimId}/status`,
        { status }
      );
      return response.data?.response?.data ?? response.data?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update claim status");
    }
  }
);

export const createActivityClaim = createAsyncThunk(
  "scope/createActivityClaim",
  async (
    { payload, scopeId, subtaskId }: { payload: Record<string, unknown>; scopeId?: string | number; subtaskId?: string | number },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const qs = new URLSearchParams();
      if (scopeId) qs.set("scope_id", String(scopeId));
      if (subtaskId) qs.set("subtask_id", String(subtaskId));
      const query = qs.toString() ? `?${qs.toString()}` : "";
      const response = await api.postEvents(
        `/api/v1/users/${userId}/employee/activity-claim${query}`,
        payload
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to create activity claim");
    }
  }
);

export const fetchScopeProgressUpdates = createAsyncThunk(
  "scope/fetchScopeProgressUpdates",
  async (
    { projectId, scopeId, page = 1, limit = 10 }: { projectId: string | number; scopeId: string | number; page?: number; limit?: number },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.getEvents(
        `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/progress?page=${page}&limit=${limit}`
      );
      const res = response.data?.response ?? response.data;
      const data = res?.data ?? res;
      const finalData = (Array.isArray(data) ? data : []) as any[];
      return {
        data: finalData,
        page: res?.page ?? page,
        limit: res?.limit ?? limit,
        total_count: res?.total_count ?? finalData.length,
        total_pages: res?.total_pages ?? 1,
      };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch progress updates");
    }
  }
);

export const fetchSubtaskProgressUpdates = createAsyncThunk(
  "scope/fetchSubtaskProgressUpdates",
  async (
    { scopeId, subtaskId, page = 1, limit = 10 }: { scopeId: string | number; subtaskId: string | number; page?: number; limit?: number },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.getEvents(
        `/api/v1/users/${userId}/scope/${scopeId}/subscope/${subtaskId}/progress?page=${page}&limit=${limit}`
      );
      const res = response.data?.response ?? response.data;
      const data = res?.data ?? res;
      const finalData = (Array.isArray(data) ? data : []) as any[];
      return {
        data: finalData,
        page: res?.page ?? page,
        limit: res?.limit ?? limit,
        total_count: res?.total_count ?? finalData.length,
        total_pages: res?.total_pages ?? 1,
      };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch subtask progress updates");
    }
  }
);

export const submitProgressUpdate = createAsyncThunk(
  "scope/submitProgressUpdate",
  async (
    {
      projectId,
      scopeId,
      subtaskId,
      progress,
      notes,
    }: {
      projectId: string | number;
      scopeId?: string | number;
      subtaskId?: string | number;
      progress: number;
      notes: string;
    },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    const params = new URLSearchParams();
    if (scopeId) params.set("scope_id", String(scopeId));
    if (subtaskId) params.set("subtask_id", String(subtaskId));
    const queryString = params.toString();
    const url = `/api/v1/users/${userId}/project/${projectId}/progress${queryString ? `?${queryString}` : ""}`;
    try {
      const response = await api.postEvents(url, { progress_percentage: progress, note: notes });
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.error || err.response?.data?.message || "Failed to submit progress update"
      );
    }
  }
);

export const deleteTechnicalUpdate = createAsyncThunk(
  "scope/deleteTechnicalUpdate",
  async (
    { updateId }: { updateId: string | number },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      await api.deleteEvents(
        `/api/v1/users/${userId}/employee/technical-update/${updateId}`
      );
      return updateId;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to delete technical update");
    }
  }
);

export const updateTechnicalUpdate = createAsyncThunk(
  "scope/updateTechnicalUpdate",
  async (
    { updateId, payload }: {updateId: string | number; payload: Record<string, unknown> },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.patchEvent(
        `/api/v1/users/${userId}/employee/technical-update/${updateId}`,
        payload
      );
      return response.data?.response?.data ?? response.data?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update technical update");
    }
  }
);
 
// Write → then sync: no optimistic payload, return full API response for toast
export const addScopeAssignees = createAsyncThunk(
  "scope/addAssignees",
  async (
    { projectId, scopeId, employee_ids }: {
      projectId: string | number; scopeId: string | number; employee_ids: number[];
    },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.postEvents(
        `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/assignees`,
        { employee_ids }
      );
      return { scopeId, data: response.data };
    } catch (err: any) {
      return rejectWithValue({
        message: err.response?.data?.message || err.response?.data?.error || "Failed to add scope assignees",
      });
    }
  }
);

export const removeScopeAssignees = createAsyncThunk(
  "scope/removeAssignees",
  async (
    { projectId, scopeId, employee_ids }: {
      projectId: string | number; scopeId: string | number; employee_ids: number[];
    },
    { rejectWithValue }
  ) => {
    const userId = localStorage.getItem("userId");
    try {
      const response = await api.deleteEvents(
        `/api/v1/users/${userId}/project/${projectId}/scope/${scopeId}/assignees`,
        { data: { employee_ids } }
      );
      return { scopeId, data: response.data };
    } catch (err: any) {
      return rejectWithValue({
        message: err.response?.data?.message || err.response?.data?.error || "Failed to remove scope assignees",
      });
    }
  }
);

// ── Slice ─────────────────────────────────────────────────────────────────────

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
      // ── fetchScopes ── silent flag skips the loading indicator
      .addCase(fetchScopes.pending, (state, action) => {
        if (!action.meta.arg.silent) state.scopesLoading = true;
        state.error = null;
      })
      .addCase(fetchScopes.fulfilled, (state, action) => {
        state.scopesLoading = false;
        state.scopes = action.payload.data ?? [];
      })
      .addCase(fetchScopes.rejected, (state, action) => {
        state.scopesLoading = false;
        state.error = action.payload as string;
      })

      .addCase(fetchScopeById.pending, (state, action) => {
        if (!action.meta.arg.silent) {
          state.scopeDetailLoading = true;
          state.selectedScope = null;
        }
        state.error = null;
      })
      .addCase(fetchScopeById.fulfilled, (state, action) => {
        state.scopeDetailLoading = false;
        const raw = action.payload.data;
        // Normalize scope_assignees → assignees (deduplicated by employee_id)
        const assignees = Array.from(
          new Map(
            ((raw.scope_assignees as ScopeAssignee[]) || (raw.assignees as ScopeAssignee[]) || [])
              .map((a) => [a.employee_id, a])
          ).values()
        );
        state.selectedScope = { ...raw, assignees };
      })
      .addCase(fetchScopeById.rejected, (state, action) => { state.scopeDetailLoading = false; state.error = action.payload as string; })

      .addCase(createScope.pending, (state) => { state.loading = true; state.error = null; state.success = false; })
      .addCase(createScope.fulfilled, (state) => { state.loading = false; state.success = true; })
      .addCase(createScope.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(updateScope.pending, (state) => { state.loading = true; state.error = null; state.success = false; })
      .addCase(updateScope.fulfilled, (state) => { state.loading = false; state.success = true; })
      .addCase(updateScope.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(fetchSheets.pending, (state) => { state.sheetsLoading = true; state.error = null; })
      .addCase(fetchSheets.fulfilled, (state, action) => { state.sheetsLoading = false; state.sheets = Array.isArray(action.payload) ? action.payload : []; })
      .addCase(fetchSheets.rejected, (state, action) => { state.sheetsLoading = false; state.error = action.payload as string; })

      .addCase(deleteScope.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(deleteScope.fulfilled, (state, action) => { state.loading = false; state.scopes = state.scopes.filter((s) => s.id !== action.payload); })
      .addCase(deleteScope.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(deleteSheet.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(deleteSheet.fulfilled, (state, action) => { state.loading = false; state.sheets = state.sheets.filter((s) => s.id !== action.payload); })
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
      .addCase(updateSheetStatus.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(addScopeSheetAssignees.fulfilled, (state, action) => {
        const { sheetId, employeeId } = action.payload as { sheetId: string | number; employeeId: number };
        const sheet = state.sheets.find((s) => String(s.id) === String(sheetId));
        if (!sheet) return;
        if (!sheet.assignees) sheet.assignees = [];
        const alreadyAssigned = sheet.assignees.some((a) => a.employee_id === employeeId);
        if (!alreadyAssigned) {
          sheet.assignees.push({ sheet_id: Number(sheetId), employee_id: employeeId, employee: { id: employeeId, name: "" } });
        }
      })
      .addCase(removeScopeSheetAssignees.fulfilled, (state, action) => {
        const { sheetId, employeeId } = action.payload as { sheetId: string | number; employeeId?: number };
        const sheet = state.sheets.find((s) => String(s.id) === String(sheetId));
        if (!sheet || !sheet.assignees) return;
        if (employeeId !== undefined) {
          sheet.assignees = sheet.assignees.filter((a) => a.employee_id !== employeeId);
        } else {
          sheet.assignees = [];
        }
      })

      .addCase(fetchScopeStatuses.pending, () => {})
      .addCase(fetchScopeStatuses.fulfilled, (state, action) => { state.scopeStatuses = action.payload; })
      .addCase(fetchScopeStatuses.rejected, () => {})

      .addCase(fetchTechnicalUpdates.pending, (state) => { state.technicalUpdatesLoading = true; state.error = null; })
      .addCase(fetchTechnicalUpdates.fulfilled, (state, action) => { state.technicalUpdatesLoading = false; state.technicalUpdates = action.payload.updates; state.technicalUpdatesMeta = action.payload.meta; })
      .addCase(fetchTechnicalUpdates.rejected, (state, action) => { state.technicalUpdatesLoading = false; state.error = action.payload as string; })

      .addCase(createTechnicalUpdate.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createTechnicalUpdate.fulfilled, (state) => { state.loading = false; })
      .addCase(createTechnicalUpdate.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(deleteTechnicalUpdate.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(deleteTechnicalUpdate.fulfilled, (state, action) => {
        state.loading = false;
        state.technicalUpdates = state.technicalUpdates.filter((u) => String(u.id) !== String(action.payload));
      })
      .addCase(deleteTechnicalUpdate.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(updateTechnicalUpdate.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(updateTechnicalUpdate.fulfilled, (state) => { state.loading = false; })
      .addCase(updateTechnicalUpdate.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(fetchActivityClaims.pending, (state) => { state.activityClaimsLoading = true; state.error = null; })
      .addCase(fetchActivityClaims.fulfilled, (state, action) => { state.activityClaimsLoading = false; state.activityClaims = action.payload.claims; state.activityClaimsMeta = action.payload.meta; })
      .addCase(fetchActivityClaims.rejected, (state, action) => { state.activityClaimsLoading = false; state.error = action.payload as string; })

      .addCase(createActivityClaim.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createActivityClaim.fulfilled, (state) => { state.loading = false; })
      .addCase(createActivityClaim.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(submitProgressUpdate.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(submitProgressUpdate.fulfilled, (state) => { state.loading = false; })
      .addCase(submitProgressUpdate.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(fetchScopeProgressUpdates.pending, (state) => { state.progressUpdatesLoading = true; state.error = null; })
      .addCase(fetchScopeProgressUpdates.fulfilled, (state, action) => {
        state.progressUpdatesLoading = false;
        state.progressUpdates = action.payload.data;
        state.progressUpdatesMeta = { page: action.payload.page, limit: action.payload.limit, total_count: action.payload.total_count, total_pages: action.payload.total_pages };
      })
      .addCase(fetchScopeProgressUpdates.rejected, (state, action) => { state.progressUpdatesLoading = false; state.error = action.payload as string; })

      .addCase(fetchSubtaskProgressUpdates.pending, (state) => { state.progressUpdatesLoading = true; state.error = null; })
      .addCase(fetchSubtaskProgressUpdates.fulfilled, (state, action) => {
        state.progressUpdatesLoading = false;
        state.progressUpdates = action.payload.data;
        state.progressUpdatesMeta = { page: action.payload.page, limit: action.payload.limit, total_count: action.payload.total_count, total_pages: action.payload.total_pages };
      })
      .addCase(fetchSubtaskProgressUpdates.rejected, (state, action) => { state.progressUpdatesLoading = false; state.error = action.payload as string; })

      .addCase(deleteActivityClaim.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(deleteActivityClaim.fulfilled, (state, action) => {
        state.loading = false;
        state.activityClaims = state.activityClaims.filter((c) => String(c.id) !== String(action.payload));
      })
      .addCase(deleteActivityClaim.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(updateActivityClaim.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(updateActivityClaim.fulfilled, (state) => { state.loading = false; })
      .addCase(updateActivityClaim.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(updateActivityClaimStatus.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(updateActivityClaimStatus.fulfilled, (state) => { state.loading = false; })
      .addCase(updateActivityClaimStatus.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      // ── addScopeAssignees / removeScopeAssignees ────────────────────────────
      // State tracks in-flight flag; scopes[] is refreshed via silent fetchScopes.
      // selectedScope.assignees is patched optimistically so ScopeDetailPage stays live.
      .addCase(addScopeAssignees.pending, (state) => { state.addingAssignee = true; })
      .addCase(addScopeAssignees.fulfilled, (state) => { state.addingAssignee = false; })
      .addCase(addScopeAssignees.rejected, (state) => { state.addingAssignee = false; })

      .addCase(removeScopeAssignees.pending, (state) => { state.removingAssignee = true; })
      .addCase(removeScopeAssignees.fulfilled, (state, action) => {
        state.removingAssignee = false;
        const { scopeId, employee_ids } = action.meta.arg;
        const removeSet = new Set(employee_ids.map(String));
        // Patch scopes[] list
        const scope = state.scopes.find((s) => String(s.id) === String(scopeId));
        if (scope?.assignees) {
          scope.assignees = scope.assignees.filter((a) => !removeSet.has(String(a.employee_id)));
        }
        // Patch selectedScope so ScopeDetailPage reflects the change immediately
        if (state.selectedScope && String(state.selectedScope.id) === String(scopeId)) {
          const current = (state.selectedScope.assignees as ScopeAssignee[]) ?? [];
          state.selectedScope = {
            ...state.selectedScope,
            assignees: current.filter((a) => !removeSet.has(String(a.employee_id))),
          };
        }
      })
      .addCase(removeScopeAssignees.rejected, (state) => { state.removingAssignee = false; })
 
  },
});

export const { resetScopeStatus } = scopeSlice.actions;
export default scopeSlice.reducer;
