import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface InvoiceState {
  historyEntries: any[];
  historyLoading: boolean;
  progressInvoices: any[];
  progressInvoicesLoading: boolean;
  progressInvoicesMeta: { page: number; limit: number; total_count: number; total_pages: number };
  submitting: boolean;
  error: string | null;
  success: boolean;
}

const initialState: InvoiceState = {
  historyEntries: [],
  historyLoading: false,
  progressInvoices: [],
  progressInvoicesLoading: false,
  progressInvoicesMeta: { page: 1, limit: 10, total_count: 0, total_pages: 1 },
  submitting: false,
  error: null,
  success: false,
};

// GET /api/v1/users/{userId}/invoice/scope-subtask-history/{projectId}
export const fetchScopeSubtaskHistory = createAsyncThunk(
  "invoice/fetchScopeSubtaskHistory",
  async (projectId: string | number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/invoice/scope-subtask-history/${projectId}`);
      // Usually data comes in response.data.data or response.data.response or response.data
      return response.data.data || response.data.response || response.data || [];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch scope subtask history");
    }
  }
);

// GET /api/v1/users/{userId}/progress-invoice?page=X&limit=Y
export const fetchProgressInvoices = createAsyncThunk(
  "invoice/fetchProgressInvoices",
  async ({ page = 1, limit = 10 }: { page?: number; limit?: number } = {}, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/progress-invoice?page=${page}&limit=${limit}`);
      const res = response.data?.response;
      return {
        data: res?.data ?? response.data?.data ?? [],
        page: res?.page ?? page,
        limit: res?.limit ?? limit,
        total_count: res?.total_count ?? 0,
        total_pages: res?.total_pages ?? 1,
      };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch progress invoices");
    }
  }
);

// POST /api/v1/users/{userId}/invoice
export const createInvoice = createAsyncThunk(
  "invoice/createInvoice",
  async (payload: any, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.postEvents(`/api/v1/users/${userId}/invoice`, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to create invoice");
    }
  }
);

const invoiceSlice = createSlice({
  name: "invoice",
  initialState,
  reducers: {
    resetInvoiceState: (state) => {
      state.historyEntries = [];
      state.historyLoading = false;
      state.submitting = false;
      state.error = null;
      state.success = false;
    },
    clearHistoryEntries: (state) => {
      state.historyEntries = [];
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchScopeSubtaskHistory
      .addCase(fetchScopeSubtaskHistory.pending, (state) => {
        state.historyLoading = true;
        state.error = null;
      })
      .addCase(fetchScopeSubtaskHistory.fulfilled, (state, action) => {
        state.historyLoading = false;
        // The API might return an object with a field containing the array, 
        // fallback to action.payload directly if it's an array.
        const data = action.payload;
        if (Array.isArray(data)) {
          state.historyEntries = data;
        } else if (data && data.historyEntries) {
          state.historyEntries = data.historyEntries;
        } else if (data && data.data && Array.isArray(data.data)) {
           state.historyEntries = data.data;
        } else {
          state.historyEntries = Array.isArray(data) ? data : [];
        }
      })
      .addCase(fetchScopeSubtaskHistory.rejected, (state, action) => {
        state.historyLoading = false;
        state.error = action.payload as string;
      })
      // fetchProgressInvoices
      .addCase(fetchProgressInvoices.pending, (state) => {
        state.progressInvoicesLoading = true;
        state.error = null;
      })
      .addCase(fetchProgressInvoices.fulfilled, (state, action) => {
        state.progressInvoicesLoading = false;
        state.progressInvoices = action.payload.data;
        state.progressInvoicesMeta = {
          page: action.payload.page,
          limit: action.payload.limit,
          total_count: action.payload.total_count,
          total_pages: action.payload.total_pages,
        };
      })
      .addCase(fetchProgressInvoices.rejected, (state, action) => {
        state.progressInvoicesLoading = false;
        state.error = action.payload as string;
      })
      // createInvoice
      .addCase(createInvoice.pending, (state) => {
        state.submitting = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createInvoice.fulfilled, (state) => {
        state.submitting = false;
        state.success = true;
      })
      .addCase(createInvoice.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetInvoiceState, clearHistoryEntries } = invoiceSlice.actions;
export default invoiceSlice.reducer;
