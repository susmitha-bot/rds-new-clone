import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Project, ProjectAssignee } from "@/types/project";

// ── State ────────────────────────────────────────────────────────────────────

interface LoadingState {
  list: boolean;          // create / update / delete (list-level)
  project: boolean;       // fetching full project detail (skipped on silent)
  addAssignee: boolean;
  removeAssignee: boolean;
}

interface ProjectState {
  // List page
  projects: Project[];
  pagination: {
    limit: number;
    page: number;
    total_pages: number;
    total_projects: number;
  };
  managers: any[];
  managersLoading: boolean;
  createdProject: Project | null;
  industryTypes: string[];

  // Detail page
  project: Project | null;

  loading: LoadingState;
  error: string | null;
  success: boolean;
}

const initialState: ProjectState = {
  projects: [],
  pagination: { limit: 10, page: 1, total_pages: 1, total_projects: 0 },
  managers: [],
  managersLoading: false,
  createdProject: null,
  industryTypes: [],
  project: null,
  loading: {
    list: false,
    project: false,
    addAssignee: false,
    removeAssignee: false,
  },
  error: null,
  success: false,
};

// ── Thunks ───────────────────────────────────────────────────────────────────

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
  async (params: { limit?: number; page?: number; search?: string; status?: string; customer_id?: number } = {}, { rejectWithValue }) => {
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

/**
 * Fetch full project detail.
 * Pass `silent: true` for background syncs — skips the loading.project flag
 * so the UI never enters a global loading state.
 */
export const fetchProjectDetail = createAsyncThunk(
  "project/fetchDetail",
  async ({ id, silent = false }: { id: string | number; silent?: boolean }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/project/${id}`);
      return { data: response.data.data, silent };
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
  async (
    { projectId, employee_ids }: { projectId: string | number; employee_ids: number[] },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.postEvents(
        `/api/v1/users/${userId}/project/${projectId}/assignees`,
        { employee_ids }
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to add assignee");
    }
  }
);

export const deleteAssignee = createAsyncThunk(
  "project/removeAssignee",
  async (
    { projectId, employee_ids }: { projectId: string | number; employee_ids: number[] },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.deleteEvents(
        `/api/v1/users/${userId}/project/${projectId}/assignees`,
        { data: { employee_ids } }
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to remove assignee");
    }
  }
);

export const updateProjectStatus = createAsyncThunk(
  "project/updateStatus",
  async ({ projectId, status }: { projectId: string | number; status: string }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(`/api/v1/users/${userId}/project/${projectId}/update_status`, { status });
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update project status");
    }
  }
);

export const updateProjectFinancials = createAsyncThunk(
  "project/updateFinancials",
  async (
    { projectId, payload }: { projectId: string | number; payload: { advanceAmount?: number; deductionPercentage?: number } },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(`/api/v1/users/${userId}/project/${projectId}/financials`, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update project financials");
    }
  }
);

export const updateProgressUpdate = createAsyncThunk(
  "project/updateProgress",
  async ({ id, payload }: { id: number; payload: any }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(`/api/v1/users/${userId}/project/progress/${id}`, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to update progress");
    }
  }
);

export const deleteProgressUpdate = createAsyncThunk(
  "project/deleteProgress",
  async (id: number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.deleteEvents(`/api/v1/users/${userId}/project/progress/${id}`);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to delete progress");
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

// ── Slice ─────────────────────────────────────────────────────────────────────

const projectSlice = createSlice({
  name: "project",
  initialState,
  reducers: {
    resetProjectStatus: (state) => {
      state.success = false;
      state.error = null;
    },
    // Optimistic removal — fires before API call, UI updates instantly
    removeAssigneeOptimistic: (state, action: PayloadAction<number[]>) => {
      if (state.project) {
        state.project.projectAssignees = state.project.projectAssignees.filter(
          (a) => !action.payload.includes(a.employee_id)
        );
      }
    },
    // Rollback — restores previous assignee list on API failure
    rollbackAssignees: (state, action: PayloadAction<ProjectAssignee[]>) => {
      if (state.project) {
        state.project.projectAssignees = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // ── createProject ───────────────────────────────────────────────────────
      .addCase(createProject.pending, (state) => {
        state.loading.list = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.loading.list = false;
        state.success = true;
        state.createdProject = action.payload.response.data;
      })
      .addCase(createProject.rejected, (state, action) => {
        state.loading.list = false;
        state.error = action.payload as string;
      })

      // ── fetchProjects ───────────────────────────────────────────────────────
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.projects = action.payload.projects || [];
        state.pagination = {
          limit: action.payload.limit,
          page: action.payload.page,
          total_pages: action.payload.total_pages,
          total_projects: action.payload.total_projects,
        };
      })

      // ── fetchProjectManagers ────────────────────────────────────────────────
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

      // ── fetchProjectDetail ──────────────────────────────────────────────────
      // silent=true: background sync — no loading spinner, no page flicker
      .addCase(fetchProjectDetail.pending, (state, action) => {
        if (!action.meta.arg.silent) {
          state.loading.project = true;
          state.project = null;
        }
        state.error = null;
      })
      .addCase(fetchProjectDetail.fulfilled, (state, action) => {
        state.loading.project = false;
        state.project = action.payload.data;
      })
      .addCase(fetchProjectDetail.rejected, (state, action) => {
        state.loading.project = false;
        state.error = action.payload as string;
      })

      // ── updateProject ───────────────────────────────────────────────────────
      .addCase(updateProject.pending, (state) => {
        state.loading.list = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateProject.fulfilled, (state) => {
        state.loading.list = false;
        state.success = true;
      })
      .addCase(updateProject.rejected, (state, action) => {
        state.loading.list = false;
        state.error = action.payload as string;
      })

      // ── deleteProject ───────────────────────────────────────────────────────
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.projects = state.projects.filter((p) => p.id !== action.payload);
        state.pagination.total_projects -= 1;
      })

      // ── fetchIndustryTypes ──────────────────────────────────────────────────
      .addCase(fetchIndustryTypes.fulfilled, (state, action) => {
        state.industryTypes = action.payload || [];
      })

      // ── addAssignee ─────────────────────────────────────────────────────────
      // assignees list is synced via silent fetchProjectDetail after success
      .addCase(addAssignee.pending, (state) => {
        state.loading.addAssignee = true;
        state.error = null;
      })
      .addCase(addAssignee.fulfilled, (state) => {
        state.loading.addAssignee = false;
        state.success = true;
      })
      .addCase(addAssignee.rejected, (state, action) => {
        state.loading.addAssignee = false;
        state.error = action.payload as string;
      })

      // ── deleteAssignee ──────────────────────────────────────────────────────
      // assignees list is managed via removeAssigneeOptimistic + rollbackAssignees
      .addCase(deleteAssignee.pending, (state) => {
        state.loading.removeAssignee = true;
        state.error = null;
      })
      .addCase(deleteAssignee.fulfilled, (state) => {
        state.loading.removeAssignee = false;
      })
      .addCase(deleteAssignee.rejected, (state, action) => {
        state.loading.removeAssignee = false;
        state.error = action.payload as string;
      })

      // ── updateProjectStatus ─────────────────────────────────────────────────
      .addCase(updateProjectStatus.pending, (state) => {
        state.error = null;
      })
      .addCase(updateProjectStatus.fulfilled, (state, action) => {
        if (state.project && action.payload?.response?.data?.status) {
          state.project.status = action.payload.response.data.status;
        }
      })
      .addCase(updateProjectStatus.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // ── updateProjectFinancials ─────────────────────────────────────────────
      .addCase(updateProjectFinancials.pending, (state) => {
        state.error = null;
        state.success = false;
      })
      .addCase(updateProjectFinancials.fulfilled, (state, action) => {
        state.success = true;
        if (state.project && action.payload?.data) {
          state.project.advanceAmount = action.payload.data.advanceAmount;
          state.project.deductionPercentage = action.payload.data.deductionPercentage;
        }
      })
      .addCase(updateProjectFinancials.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { resetProjectStatus, removeAssigneeOptimistic, rollbackAssignees } = projectSlice.actions;
export default projectSlice.reducer;
