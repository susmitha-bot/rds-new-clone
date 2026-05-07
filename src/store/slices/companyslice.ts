import { api } from "@/services/EventService";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { Company } from "@/pages/companies/company-types";

interface CompanyState {
  companies: Company[];
  companyDetail: Company | null;
  loading: boolean;
  error: string | null;
  pagination: {
    page?: number;
    limit?: number;
    total: number;
    totalPages: number;
  };
  filterOptions: {
    status: string[];
    currencyType: string[];
    taxType: string[];
  };
}

const initialState: CompanyState = {
  companies: [],
  companyDetail: null,
  loading: false,
  error: null,
  pagination: { total: 0, totalPages: 1 },
  filterOptions: {
    status: ["Active", "Inactive"],
    currencyType: ["INR", "USD", "AED", "EUR", "GBP", "AUD"],
    taxType: ["VAT", "GST"],
  },
};
// Fetch company list
export const fetchCompanyList = createAsyncThunk(
  "company/fetchList",
  async (params: { page?: number; limit?: number; search?: string; filters?: any[] } = {}, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append("page", params.page.toString());
      if (params.limit) queryParams.append("limit", params.limit.toString());
      if (params.search) queryParams.append("search", params.search);
      if (params.filters && params.filters.length > 0) {
        params.filters.forEach(filter => {
          // Map frontend filter IDs to backend keys
          const filterMap: Record<string, string> = {
            taxType: "tax_type",
            currencyType: "currency_type",
            status: "status"
          };
          const backendKey = filterMap[filter.id] || filter.id;

          if (Array.isArray(filter.value)) {
            if (filter.value.length > 0) {
              queryParams.append(backendKey, filter.value.join(","));
            }
          } else if (filter.value !== undefined && filter.value !== null) {
            queryParams.append(backendKey, filter.value.toString());
          }
        });
      }

      const queryString = queryParams.toString();
      const userId = localStorage.getItem("userId");
      const url = `/api/v1/users/${userId}/company${queryString ? `?${queryString}` : ""}`;

      const response = await api.getEvents(url);
      return response.data.response;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

// Fetch company detail
export const fetchCompanyDetail = createAsyncThunk(
  "company/fetchDetail",
  async (id: string, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/company/${id}`);
      // Assuming singular company is also nested under response
      return response.data.company;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

// Create company
export const createCompany = createAsyncThunk(
  "company/create",
  async (payload: FormData | any, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      // If payload is FormData, keep it as is; otherwise, use it directly
      const response = await api.postEvents(`/api/v1/users/${userId}/company`, payload, { headers: { 'Content-Type': 'multipart/form-data' } });
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

// Edit company
export const editCompany = createAsyncThunk(
  "company/edit",
  async ({ id, payload }: { id: string; payload: FormData | any }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(`/api/v1/users/${userId}/company/${id}/update`, payload, { headers: { 'Content-Type': 'multipart/form-data' } });
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

// Change company status (to be implemented)
export const changeCompanyStatus = createAsyncThunk(
  "company/changeStatus",
  async ({ id, status }: { id: string; status: string }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(`/api/v1/users/${userId}/company/${id}/status?status=${status}`, {});
      return response.data.response.company;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

// Delete company logo
export const deleteCompanyLogo = createAsyncThunk(
  "company/deleteLogo",
  async (id: string, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.deleteEvents(`/api/v1/users/${userId}/company/${id}/logo`);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

// Fetch filter options
export const fetchFilterOptions = createAsyncThunk(
  "company/fetchFilterOptions",
  async (category: string, { rejectWithValue }) => {
    try {
      // Map frontend category IDs to backend keys if necessary
      const categoryMap: Record<string, string> = {
        taxType: "tax_type",
        currencyType: "currency_code",
        status: "status"
      };
      const backendCategory = categoryMap[category] || category;

      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/company/filter?category=${backendCategory}`);

      return { category, data: response.data.data };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed");
    }
  }
);

const companySlice = createSlice({
  name: "company",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompanyList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCompanyList.fulfilled, (state, action) => {
        state.loading = false;
        state.companies = action.payload.companies || [];
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total_banks || action.payload.total_companies || 0,
          totalPages: action.payload.total_pages || 1,
        };
      })
      .addCase(fetchCompanyList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(fetchCompanyDetail.pending, (state) => {
        state.loading = true;
        state.companyDetail = null;
        state.error = null;
      })
      .addCase(fetchCompanyDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.companyDetail = action.payload;
      })
      .addCase(fetchCompanyDetail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(createCompany.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCompany.fulfilled, (state, action) => {
        state.loading = false;
        state.companies.push(action.payload);
      })
      .addCase(createCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(editCompany.fulfilled, (state, action) => {
        state.companyDetail = action.payload;
        // Optionally update in companies list
      })

      .addCase(changeCompanyStatus.fulfilled, (state, action) => {
        state.companyDetail = action.payload;
        // Optionally update in companies list
      })

      .addCase(deleteCompanyLogo.fulfilled, (state) => {
        if (state.companyDetail) {
          state.companyDetail = { ...state.companyDetail, logo: "" };
        }
      })

      .addCase(fetchFilterOptions.fulfilled, (state, action) => {
        const { category, data } = action.payload;

        if (category in state.filterOptions) {
          (state.filterOptions as any)[category] = data ?? [];
        }
      });
  },
});

export default companySlice.reducer;
export const { } = companySlice.actions;
