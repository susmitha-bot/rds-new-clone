import { api } from "@/services/EventService";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { Employee } from "@/pages/employees/employee-types";

interface EmployeeState {
  employees: Employee[];
  managerList: Employee[];
  employeeDetail: Employee | null;
  loading: boolean;
  managerLoading: boolean;
  error: string | null;
  hierarchyData: any | null;
  pagination: {
    page?: number;
    limit?: number;
    total: number;
    totalPages: number;
  };
}

const initialState: EmployeeState = {
  employees: [],
  managerList: [],
  employeeDetail: null,
  loading: false,
  managerLoading: false,
  error: null,
  hierarchyData: null,
  pagination: { total: 0, totalPages: 1 },
};


export const fetchEmployeeList = createAsyncThunk(
  "employee/fetchList",
  async (params: { page?: number; limit?: number; search?: string; filters?: any[] } = {}, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append("page", params.page.toString());
      if (params.limit) queryParams.append("limit", params.limit.toString());
      if (params.search) queryParams.append("search", params.search);

      if (params.filters && params.filters.length > 0) {
        params.filters.forEach(filter => {
          if (Array.isArray(filter.value)) {
            if (filter.value.length > 0) {
              queryParams.append(filter.id, filter.value.join(","));
            }
          } else if (filter.value !== undefined && filter.value !== null) {
            queryParams.append(filter.id, filter.value.toString());
          }
        });
      }

      const queryString = queryParams.toString();
      const userId = localStorage.getItem("userId");
      const url = `/api/v1/users/${userId}/employee${queryString ? `?${queryString}` : ""}`;

      const response = await api.getEvents(url);
      return response.data.response;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

export const fetchManagerList = createAsyncThunk(
  "employee/fetchManagerList",
  async (_, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/employee?page=1&limit=1000&type=permanent`);
      return response.data.response.employees || [];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

const transformHierarchy = (node: any): any => {
  return {
    name: node.name || 'Unknown',
    attributes: {
      role: node.role || 'No Role',
      employeeNo: node.employeeNo || "",
      profilePic: node.profilePic || ""
    },
    children: node.children?.map((child: any) => transformHierarchy(child)) || []
  };
};

export const fetchEmployeeHierarchy = createAsyncThunk(
  "employee/fetchHierarchy",
  async (_, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/employee/hierarchy`);
      const data = response.data.response.data;
      
      if (data && data.length > 0) {
        if (data.length === 1) {
          return transformHierarchy(data[0]);
        } else {
          return {
            name: "Organization",
            attributes: { isVirtualRoot: true },
            children: data.map((item: any) => transformHierarchy(item))
          };
        }
      }
      return null;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);



export const fetchEmployeeDetail = createAsyncThunk(
  "employee/fetchDetail",
  async (id: string, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/employee/${id}`);
      return response.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

export const createEmployee = createAsyncThunk(
  "employee/create",
  async (payload: FormData, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.postEvents(`/api/v1/users/${userId}/employee`, payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

export const editEmployee = createAsyncThunk(
  "employee/edit",
  async ({ id, payload }: { id: string; payload: FormData }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.putEvent(`/api/v1/users/${userId}/employee/${id}`, payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

export const deleteEmployee = createAsyncThunk(
  "employee/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      await api.deleteEvents(`/api/v1/users/${userId}/employee/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

export const removeEmployeeFile = createAsyncThunk(
  "employee/removeFile",
  async ({ id, type }: { id: string; type: "profile_picture" | "signature" }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.deleteEvents(`/api/v1/users/${userId}/employee/${id}/file-remove?type=${type}`);
      return { id, type, data: response.data };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

// ─── Staff-side thunks ────────────────────────────────────────────────────────

export const fetchStaffProfile = createAsyncThunk(
  "employee/fetchStaffProfile",
  async (_, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/staff/${userId}/employee/profile`);
      return response.data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

export const updateStaffContact = createAsyncThunk(
  "employee/updateStaffContact",
  async (payload: { personalMobile?: string; personalEmail?: string }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(`/api/v1/staff/${userId}/employee/profile`, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

export const uploadStaffFile = createAsyncThunk(
  "employee/uploadStaffFile",
  async ({ file, type }: { file: File; type: "profile_picture" | "signature" }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const formData = new FormData();
      formData.append(type, file);
      const response = await api.postEvents(
        `/api/v1/staff/${userId}/employee/profile/files?type=${type}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return { type, url: response.data.data?.url as string };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

export const removeStaffFile = createAsyncThunk(
  "employee/removeStaffFile",
  async (type: "profile_picture" | "signature", { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      await api.deleteEvents(`/api/v1/staff/${userId}/employee/profile/files?type=${type}`);
      return type;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

const employeeSlice = createSlice({
  name: "employee",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployeeList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeList.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = action.payload.employees || [];
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total_employees || 0,
          totalPages: action.payload.total_pages || 1,
        };
      })
      .addCase(fetchEmployeeList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(fetchEmployeeDetail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.employeeDetail = action.payload;
      })
      .addCase(fetchEmployeeDetail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(createEmployee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createEmployee.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createEmployee.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(editEmployee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(editEmployee.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(editEmployee.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.employees = state.employees.filter((emp) => emp.id.toString() !== action.payload.toString());
      })
      
      .addCase(fetchManagerList.pending, (state) => {
        state.managerLoading = true;
      })
      .addCase(fetchManagerList.fulfilled, (state, action) => {
        state.managerLoading = false;
        state.managerList = action.payload;
      })
      .addCase(fetchManagerList.rejected, (state) => {
        state.managerLoading = false;
      })
      
      .addCase(fetchEmployeeHierarchy.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeHierarchy.fulfilled, (state, action) => {
        state.loading = false;
        state.hierarchyData = action.payload;
      })
      .addCase(fetchEmployeeHierarchy.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(fetchStaffProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStaffProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.employeeDetail = action.payload;
      })
      .addCase(fetchStaffProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(updateStaffContact.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateStaffContact.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateStaffContact.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(uploadStaffFile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(uploadStaffFile.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(uploadStaffFile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(removeStaffFile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeStaffFile.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(removeStaffFile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

  },
});

export default employeeSlice.reducer;
export const { } = employeeSlice.actions;
