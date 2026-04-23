import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { Project } from "@/types/project";

interface ProjectState {
  projects: Project[];
  pagination: {
    limit: number;
    page: number;
    total_pages: number;
    total_projects: number;
  };
  managers: any[];
  createdProject: Project | null;
  projectDetail: Project | null;
  loading: boolean;
  detailLoading: boolean;
  managersLoading: boolean;
  error: string | null;
  success: boolean;
  industryTypes: string[];
}

const initialState: ProjectState = {
  projects: [],
  pagination: {
    limit: 10,
    page: 1,
    total_pages: 1,
    total_projects: 0,
  },
  managers: [],
  createdProject: null,
  projectDetail: null,
  loading: false,
  detailLoading: false,
  managersLoading: false,
  error: null,
  success: false,
  industryTypes: [],
};

export const createProject = createAsyncThunk(
  "project/create",
  async (payload: FormData, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.postEvents(`/api/v1/users/${userId}/project`, payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to create project");
    }
  }
);

export const fetchProjects = createAsyncThunk(
  "project/fetchAll",
  async (params: { limit?: number; page?: number; search?: string; status?: string } = {}, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const queryString = new URLSearchParams(params as any).toString();
      const response = await api.getEvents(`/api/v1/users/${userId}/project?${queryString}`);
      return response.data.response;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch projects");
    }
  }
);

export const fetchProjectManagers = createAsyncThunk(
  "project/fetchManagers",
  async (_, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/project/managers`);
      return response.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch managers");
    }
  }
);

export const fetchProjectDetail = createAsyncThunk(
  "project/fetchDetail",
  async (projectId: string | number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/project/${projectId}`);
      return response.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch project detail");
    }
  }
);

export const updateProject = createAsyncThunk(
  "project/update",
  async ({ projectId, payload }: { projectId: string | number; payload: FormData }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.putEvent(`/api/v1/users/${userId}/project/${projectId}`, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update project");
    }
  }
);

export const deleteProject = createAsyncThunk(
  "project/delete",
  async (projectId: string | number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      await api.deleteEvents(`/api/v1/users/${userId}/project/${projectId}`);
      return projectId;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to delete project");
    }
  }
);

export const addAssignee = createAsyncThunk(
  "project/addAssignee",
  async ({ projectId, employeeId }: { projectId: string | number; employeeId: number }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.postEvents(`/api/v1/user/${userId}/project/${projectId}/assignee`, { employeeId });
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to add assignee");
    }
  }
);

export const fetchIndustryTypes = createAsyncThunk(
  "project/fetchIndustryTypes",
  async (_, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/project/industry-types`);
      return response.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch industry types");
    }
  }
);

const projectSlice = createSlice({
  name: "project",
  initialState,
  reducers: {
    resetProjectStatus: (state) => {
      state.success = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(createProject.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.createdProject = action.payload.response.data;
      })
      .addCase(createProject.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.projects = action.payload.projects || [];
        state.pagination = {
          limit: action.payload.limit,
          page: action.payload.page,
          total_pages: action.payload.total_pages,
          total_projects: action.payload.total_projects,
        };
      })
      .addCase(fetchProjectManagers.pending, (state) => {
        state.managersLoading = true;
      })
      .addCase(fetchProjectManagers.fulfilled, (state, action) => {
        state.managersLoading = false;
        state.managers = action.payload || [];
      })
      .addCase(fetchProjectManagers.rejected, (state) => {
        state.managersLoading = false;
      })
      .addCase(fetchProjectDetail.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchProjectDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.projectDetail = action.payload;
      })
      .addCase(fetchProjectDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.payload as string;
      })
      .addCase(updateProject.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateProject.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(updateProject.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.projects = state.projects.filter(p => p.id !== action.payload);
        state.pagination.total_projects -= 1;
      })
      .addCase(fetchIndustryTypes.fulfilled, (state, action) => {
        state.industryTypes = action.payload || [];
      })
      .addCase(addAssignee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addAssignee.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(addAssignee.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetProjectStatus } = projectSlice.actions;
export default projectSlice.reducer;
