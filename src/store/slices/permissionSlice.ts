import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "@/services/EventService";

export interface PermissionItem {
  id: number;           // role-permission assignment id
  permissionId: number;
  roleId: number;
  isEnabled: boolean;   // `permission` field from API
  name: string;
  description: string;
  moduleName: string;
}

interface PermissionState {
  permissions: PermissionItem[];
  loading: boolean;
  togglingAll: boolean;
  togglingId: number | null;
  error: string | null;
}

const initialState: PermissionState = {
  permissions: [],
  loading: false,
  togglingAll: false,
  togglingId: null,
  error: null,
};

export const fetchPermissions = createAsyncThunk(
  "permission/fetchByRole",
  async ({ roleId }: { roleId: number }, { rejectWithValue }) => {
    if (!roleId || !Number.isFinite(roleId) || roleId <= 0) {
      return rejectWithValue("Invalid role ID");
    }
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(
        `/api/v1/users/${userId}/permissions?role_id=${roleId}`
      );
      const rawData = response.data?.data;
      let items: any[] = [];
      if (Array.isArray(rawData)) {
        items = rawData;
      } else if (rawData && typeof rawData === "object") {
        items = (Object.values(rawData) as any[][]).flat();
      }
      const flat: PermissionItem[] = items.map((entry) => ({
        id: entry.id,
        permissionId: entry.permission_id,
        roleId: entry.role_id,
        isEnabled: entry.permission ?? false,
        name: entry.permissions?.name ?? entry.name ?? "",
        description: entry.permissions?.description ?? entry.description ?? "",
        moduleName: entry.permissions?.module_name ?? entry.module_name ?? "General",
      }));
      return flat;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch permissions");
    }
  }
);

export const togglePermission = createAsyncThunk(
  "permission/toggle",
  async (
    { assignmentId, permissionId, roleId, currentIsEnabled }: { assignmentId: number; permissionId: number; roleId: number; currentIsEnabled: boolean },
    { dispatch, rejectWithValue }
  ) => {
    dispatch(optimisticToggle(assignmentId));
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(
        `/api/v1/users/${userId}/permissions/${roleId}`,
        [{ permission_id: permissionId, permission: !currentIsEnabled }]
      );
      return response.data.message;
    } catch (err: any) {
      dispatch(optimisticToggle(assignmentId));
      return rejectWithValue(err.response?.data?.error || "Failed to update permission");
    }
  }
);

export const toggleAllPermissions = createAsyncThunk(
  "permission/toggleAll",
  async (
    { roleId, newState, snapshot }: { roleId: number; newState: boolean; snapshot: { id: number; isEnabled: boolean }[] },
    { dispatch, rejectWithValue }
  ) => {
    dispatch(batchOptimisticToggle(newState));
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(
        `/api/v1/users/${userId}/permissions/${roleId}/set-all?permission=${newState}`,
        {}
      );
      return response.data.message as string;
    } catch (err: any) {
      dispatch(restorePermissions(snapshot));
      return rejectWithValue(err.response?.data?.error || "Failed to update permissions");
    }
  }
);

const permissionSlice = createSlice({
  name: "permission",
  initialState,
  reducers: {
    clearPermissions(state) {
      state.permissions = [];
      state.error = null;
    },
    optimisticToggle(state, action: { payload: number }) {
      const item = state.permissions.find((p) => p.id === action.payload);
      if (item) item.isEnabled = !item.isEnabled;
    },
    batchOptimisticToggle(state, action: { payload: boolean }) {
      state.permissions = state.permissions.map((p) => ({ ...p, isEnabled: action.payload }));
    },
    restorePermissions(state, action: { payload: { id: number; isEnabled: boolean }[] }) {
      const map = new Map(action.payload.map((s) => [s.id, s.isEnabled]));
      state.permissions = state.permissions.map((p) => ({
        ...p,
        isEnabled: map.has(p.id) ? map.get(p.id)! : p.isEnabled,
      }));
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPermissions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPermissions.fulfilled, (state, action) => {
        state.loading = false;
        state.permissions = action.payload;
      })
      .addCase(fetchPermissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(togglePermission.pending, (state, action) => {
        state.togglingId = action.meta.arg.assignmentId;
      })
      .addCase(togglePermission.fulfilled, (state) => {
        state.togglingId = null;
      })
      .addCase(togglePermission.rejected, (state) => {
        state.togglingId = null;
      })
      .addCase(toggleAllPermissions.pending, (state) => {
        state.togglingAll = true;
      })
      .addCase(toggleAllPermissions.fulfilled, (state) => {
        state.togglingAll = false;
      })
      .addCase(toggleAllPermissions.rejected, (state) => {
        state.togglingAll = false;
      });
  },
});

export const { clearPermissions, optimisticToggle, batchOptimisticToggle, restorePermissions } = permissionSlice.actions;
export default permissionSlice.reducer;
