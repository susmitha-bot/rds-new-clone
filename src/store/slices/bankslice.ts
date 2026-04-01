import { api } from "@/services/EventService";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { Bank } from "@/components/banks/bank-types";

interface BankState {
  banks: Bank[];
  loading: boolean;
  error: string | null;
  bankDetail: Bank | null;
}

const initialState: BankState = {
  banks: [],
  loading: false,
  error: null,
  bankDetail: null,
};

// List all banks
export const fetchBankList = createAsyncThunk(
  "bank/fetchList",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getEvents("/api/v1/banks");
      // Adjust path if the response is nested like companies
      return response.data.response?.banks || response.data.banks || response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed to fetch banks");
    }
  }
);

// Get bank detail
export const fetchBankDetail = createAsyncThunk(
  "bank/fetchDetail",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.getEvents(`/api/v1/banks/${id}`);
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
      const response = await api.postEvents("/api/v1/banks", payload);
      return response.data.response?.bank || response.data.bank || response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed to create bank");
    }
  }
);

// Update bank
export const updateBank = createAsyncThunk(
  "bank/update",
  async ({ id, payload }: { id: string; payload: Partial<Bank> }, { rejectWithValue }) => {
    try {
      const response = await api.patchEvent(`/api/v1/banks/${id}/update`, payload);
      return response.data.response?.bank || response.data.bank || response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "failed to update bank");
    }
  }
);

// Delete bank
export const deleteBank = createAsyncThunk(
  "bank/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      await api.deleteEvents(`/api/v1/banks/${id}/delete`);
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
        state.banks = Array.isArray(action.payload) ? action.payload : [];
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
