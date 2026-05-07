import { api } from "@/services/EventService";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

export interface Role {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  usersCount?: number;
  access_control?: string;
}

interface RolesState {
  roles: Role[];
  loading: boolean;
  error: string | null;
  totalPages: number;
  totalRoles: number;
}

const initialState: RolesState = {
  roles: [],
  loading: false,
  error: null,
  totalPages: 1,
  totalRoles: 0,
};

// Fetch role list
export const fetchRoleList = createAsyncThunk(
  "roles/fetchList",
  async (params: { page?: number; limit?: number; search?: string; status?: string } = {}, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append("page", params.page.toString());
      if (params.limit) queryParams.append("limit", params.limit.toString());
      if (params.search) queryParams.append("search", params.search);
      if (params.status && params.status !== "all") queryParams.append("status", params.status);
      const userId = localStorage.getItem("userId");
      const url = `/api/v1/users/${userId}/roles${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
      const response = await api.getEvents(url);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch roles");
    }
  }
);

// Create role
export const createRole = createAsyncThunk(
  "roles/create",
  async (payload: { name: string; access_control?: string; description?: string }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.postEvents(`/api/v1/users/${userId}/roles`, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to create role");
    }
  }
);

// Update role
export const updateRole = createAsyncThunk(
  "roles/update",
  async ({ id, payload }: { id: number; payload: { name?: string; description?: string; isActive?: boolean; access_control?: string } }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      await api.patchEvent(`/api/v1/users/${userId}/roles/${id}`, payload);
      return { id, payload };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update role");
    }
  }
);

// Delete role
export const deleteRole = createAsyncThunk(
  "roles/delete",
  async (id: number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      await api.deleteEvents(`/api/v1/users/${userId}/roles/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to delete role");
    }
  }
);

const rolesSlice = createSlice({
  name: "roles",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRoleList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRoleList.fulfilled, (state, action) => {
        state.loading = false;
        state.roles = action.payload.roles || [];
        state.totalPages = action.payload.totalPages || 1;
        state.totalRoles = action.payload.totalRoles || 0;
      })
      .addCase(fetchRoleList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(createRole.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRole.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(updateRole.fulfilled, (state, action) => {
        state.loading = false;
        const { id, payload } = action.payload;
        const role = state.roles.find((r) => r.id === id);
        if (role) {
          if (payload.isActive !== undefined) role.isActive = payload.isActive;
          if (payload.name !== undefined) role.name = payload.name;
          if (payload.description !== undefined) role.description = payload.description;
        }
      })
      .addCase(deleteRole.fulfilled, (state, action) => {
        state.roles = state.roles.filter((r) => r.id !== action.payload);
      });
  },
});

export default rolesSlice.reducer;
