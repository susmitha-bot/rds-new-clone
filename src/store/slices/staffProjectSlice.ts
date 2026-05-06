import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface StaffProject {
  id: string | number;
  [key: string]: unknown;
}

interface StaffProjectState {
  loading: boolean;
  projectLoading: boolean;
  error: string | null;
  projects: StaffProject[];
  selectedProject: StaffProject | null;
  total: number;
  totalPages: number;
}

const initialState: StaffProjectState = {
  loading: false,
  projectLoading: false,
  error: null,
  projects: [],
  selectedProject: null,
  total: 0,
  totalPages: 0,
};

export const fetchStaffProjects = createAsyncThunk(
  "staffProject/fetchAll",
  async (
    params: { page?: number; limit?: number; search?: string; status?: string } = {},
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const queryString = new URLSearchParams(params as any).toString();
      const response = await api.getEvents(
        `/api/v1/staff/${userId}/project${queryString ? `?${queryString}` : ""}`
      );
      // Response: { success, response: { page, limit, total_pages, total_projects, projects: [...] } }
      return response.data?.response ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch staff projects");
    }
  }
);

export const fetchStaffProjectById = createAsyncThunk(
  "staffProject/fetchById",
  async ({ id }: { id: string | number }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/staff/${userId}/project/${id}`);
      // GetProjectByID returns { success, data: {...} }
      return response.data?.data ?? response.data?.response?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch staff project");
    }
  }
);

const staffProjectSlice = createSlice({
  name: "staffProject",
  initialState,
  reducers: {
    resetStaffProjectStatus: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStaffProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStaffProjects.fulfilled, (state, action) => {
        state.loading = false;
        const data = action.payload;
        state.projects = Array.isArray(data) ? data : (data?.projects ?? data?.data ?? []);
        state.total = data?.total_projects ?? data?.total_count ?? data?.total ?? state.projects.length;
        state.totalPages = data?.total_pages ?? 1;
      })
      .addCase(fetchStaffProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || "Unexpected error occurred";
      })

      .addCase(fetchStaffProjectById.pending, (state) => {
        state.projectLoading = true;
        state.selectedProject = null;
        state.error = null;
      })
      .addCase(fetchStaffProjectById.fulfilled, (state, action) => {
        state.projectLoading = false;
        state.selectedProject = action.payload;
      })
      .addCase(fetchStaffProjectById.rejected, (state, action) => {
        state.projectLoading = false;
        state.error = action.payload as string || "Unexpected error occurred";
      });
  },
});

export const { resetStaffProjectStatus } = staffProjectSlice.actions;
export default staffProjectSlice.reducer;
