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
  error: string | null;
}

const initialState: PermissionState = {
  permissions: [],
  loading: false,
  togglingAll: false,
  error: null,
};

export const fetchPermissions = createAsyncThunk(
  "permission/fetchByRole",
  async (roleId: number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(
        `/api/v1/users/${userId}/permissions?role_id=${roleId}`
      );
      const grouped: Record<string, any[]> = response.data?.data ?? {};
      const flat: PermissionItem[] = Object.values(grouped)
        .flat()
        .map((entry) => ({
          id: entry.id,
          permissionId: entry.permission_id,
          roleId: entry.role_id,
          isEnabled: entry.permission,
          name: entry.permissions.name,
          description: entry.permissions.description ?? "",
          moduleName: entry.permissions.module_name,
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
    { assignmentId, permissionId, currentIsEnabled }: { assignmentId: number; permissionId: number; currentIsEnabled: boolean },
    { dispatch, rejectWithValue }
  ) => {
    dispatch(optimisticToggle(assignmentId));
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(
        `/api/v1/users/${userId}/permissions/${permissionId}`,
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
