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
  error: string | null;
}

const initialState: PermissionState = {
  permissions: [],
  loading: false,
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
      // Response: { data: { "Module Name": [{ id, role_id, permission_id, permission, permissions: {...} }] } }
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
      await api.patchEvent(
        `/api/v1/users/${userId}/permissions/${permissionId}`,
        [{ permission_id: permissionId, permission: !currentIsEnabled }]
      );
      return assignmentId;
    } catch (err: any) {
      dispatch(optimisticToggle(assignmentId)); // revert on failure
      return rejectWithValue(err.response?.data?.error || "Failed to update permission");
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
      });
  },
});

export const { clearPermissions, optimisticToggle } = permissionSlice.actions;
export default permissionSlice.reducer;
