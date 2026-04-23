import { api } from "@/services/EventService";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { Bank } from "@/components/banks/bank-types";

interface BankState {
  banks: Bank[];
  loading: boolean;
  error: string | null;
  bankDetail: Bank | null;
  pagination: {
    page?: number;
    limit?: number;
    total: number;
    totalPages: number;
  };
}

const initialState: BankState = {
  banks: [],
  loading: false,
  error: null,
  bankDetail: null,
  pagination: { total: 0, totalPages: 1 },
};

// List all banks
export const fetchBankList = createAsyncThunk(
  "bank/fetchList",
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
            companyId: "company_id",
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
      const url = `/api/v1/users/${userId}/banks${queryString ? `?${queryString}` : ""}`;
      const response = await api.getEvents(url);
      return response.data.response;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed to fetch banks");
    }
  }
);

// Get bank detail
export const fetchBankDetail = createAsyncThunk(
  "bank/fetchDetail",
  async (id: string | number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/banks/${id.toString()}`);
      return response.data.response?.bank || response.data.bank || response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed to fetch bank details");
    }
  }
);

// Create bank
export const createBank = createAsyncThunk(
  "bank/create",
  async (payload: Partial<Bank>, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.postEvents(`/api/v1/users/${userId}/banks`, payload);
      return response.data.response?.bank || response.data.bank || response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed to create bank");
    }
  }
);

// Update bank
export const updateBank = createAsyncThunk(
  "bank/update",
  async ({ id, payload }: { id: string | number; payload: Partial<Bank> }, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(`/api/v1/users/${userId}/banks/${id.toString()}/update`, payload);
      return response.data.response?.bank || response.data.bank || response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed to update bank");
    }
  }
);

// Delete bank
export const deleteBank = createAsyncThunk(
  "bank/delete",
  async (id: string | number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      await api.deleteEvents(`/api/v1/users/${userId}/banks/${id.toString()}/delete`);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed to delete bank");
    }
  }
);

const bankSlice = createSlice({
  name: "bank",
  initialState,
  reducers: {
    clearBankDetail: (state) => {
      state.bankDetail = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch List
      .addCase(fetchBankList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBankList.fulfilled, (state, action) => {
        state.loading = false;
        state.banks = action.payload.banks || [];
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total_banks || action.payload.total_companies || 0,
          totalPages: action.payload.total_pages || 1,
        };
      })
      .addCase(fetchBankList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Fetch Detail
      .addCase(fetchBankDetail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBankDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.bankDetail = action.payload;
      })
      .addCase(fetchBankDetail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Create
      .addCase(createBank.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBank.fulfilled, (state, action) => {
        state.loading = false;
        state.banks.unshift(action.payload);
      })
      .addCase(createBank.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Update
      .addCase(updateBank.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateBank.fulfilled, (state, action) => {
        state.loading = false;
        state.bankDetail = action.payload;
        state.banks = state.banks.map((b) =>
          b.id === action.payload.id ? action.payload : b
        );
      })
      .addCase(updateBank.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "failed to update bank";
      })

      // Delete
      .addCase(deleteBank.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteBank.fulfilled, (state, action) => {
        state.loading = false;
        state.banks = state.banks.filter((b) => b.id !== action.payload);
      })
      .addCase(deleteBank.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "failed to delete bank";
      });
  },
});


export const { clearBankDetail } = bankSlice.actions;
export default bankSlice.reducer;
