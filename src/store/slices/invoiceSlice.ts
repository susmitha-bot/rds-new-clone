import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface InvoiceState {
  issuedInvoices: any[];
  issuedLoading: boolean;
  issuedMeta: { page: number; limit: number; total_count: number; total_pages: number };
  invoiceDetail: any | null;
  invoiceDetailLoading: boolean;
  indianInvoices: any[];
  indianInvoicesLoading: boolean;
  indianInvoicesMeta: { page: number; limit: number; total_count: number; total_pages: number };
  indianInvoiceDetail: any | null;
  indianInvoiceDetailLoading: boolean;
  historyEntries: any[];
  historyLoading: boolean;
  progressInvoices: any[];
  progressInvoicesLoading: boolean;
  progressInvoicesMeta: { page: number; limit: number; total_count: number; total_pages: number };
  rdsToRdsInvoices: any[];
  rdsToRdsInvoicesLoading: boolean;
  rdsToRdsInvoicesError: string | null;
  receivedInvoices: any[];
  receivedInvoicesLoading: boolean;
  receivedInvoicesError: string | null;
  receivedInvoiceDetail: any | null;
  receivedInvoiceDetailLoading: boolean;
  receivedInvoiceDetailError: string | null;
  uploadReceivedInvoiceLoading: boolean;
  uploadReceivedInvoiceError: string | null;
  paymentSubmitting: boolean;
  submitting: boolean;
  error: string | null;
  success: boolean;
}

const initialState: InvoiceState = {
  issuedInvoices: [],
  issuedLoading: false,
  issuedMeta: { page: 1, limit: 10, total_count: 0, total_pages: 1 },
  invoiceDetail: null,
  invoiceDetailLoading: false,
  indianInvoices: [],
  indianInvoicesLoading: false,
  indianInvoicesMeta: { page: 1, limit: 10, total_count: 0, total_pages: 1 },
  indianInvoiceDetail: null,
  indianInvoiceDetailLoading: false,
  historyEntries: [],
  historyLoading: false,
  progressInvoices: [],
  progressInvoicesLoading: false,
  progressInvoicesMeta: { page: 1, limit: 10, total_count: 0, total_pages: 1 },
  rdsToRdsInvoices: [],
  rdsToRdsInvoicesLoading: false,
  rdsToRdsInvoicesError: null,
  receivedInvoices: [],
  receivedInvoicesLoading: false,
  receivedInvoicesError: null,
  receivedInvoiceDetail: null,
  receivedInvoiceDetailLoading: false,
  receivedInvoiceDetailError: null,
  uploadReceivedInvoiceLoading: false,
  uploadReceivedInvoiceError: null,
  paymentSubmitting: false,
  submitting: false,
  error: null,
  success: false,
};

// GET /api/v1/users/{userId}/invoice
export const fetchIssuedInvoices = createAsyncThunk(
  "invoice/fetchIssued",
  async ({ page = 1, limit = 50 }: { page?: number; limit?: number } = {}, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/invoice?page=${page}&limit=${limit}`);
      const res = response.data?.response ?? response.data;
      return {
        data: res?.data ?? res?.invoices ?? (Array.isArray(res) ? res : []),
        page: res?.page ?? page,
        limit: res?.limit ?? limit,
        total_count: res?.total_count ?? 0,
        total_pages: res?.total_pages ?? 1,
      };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch issued invoices");
    }
  }
);

// GET /api/v1/users/{userId}/invoice/{invoiceId}
export const fetchInvoiceDetail = createAsyncThunk(
  "invoice/fetchDetail",
  async (invoiceId: string, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/invoice/${invoiceId}`);
      return response.data?.data ?? response.data?.response ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch invoice detail");
    }
  }
);

// GET /api/v1/users/{userId}/indian-invoice?page=X&limit=Y
export const fetchIndianInvoices = createAsyncThunk(
  "invoice/fetchIndian",
  async ({ page = 1, limit = 10 }: { page?: number; limit?: number } = {}, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/indian-invoice?page=${page}&limit=${limit}`);
      const res = response.data?.response ?? response.data;
      return {
        data: res?.data ?? res?.invoices ?? (Array.isArray(res) ? res : []),
        page: res?.page ?? page,
        limit: res?.limit ?? limit,
        total_count: res?.total_count ?? 0,
        total_pages: res?.total_pages ?? 1,
      };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch Indian invoices");
    }
  }
);

// GET /api/v1/users/{userId}/indian-invoice/{invoiceId}
export const fetchIndianInvoiceDetail = createAsyncThunk(
  "invoice/fetchIndianDetail",
  async (invoiceId: string, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/indian-invoice/${invoiceId}`);
      return response.data?.data ?? response.data?.response ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch Indian invoice detail");
    }
  }
);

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

// POST /api/v1/user/{userId}/invoice/{invoiceId}/payment
export const recordInvoicePayment = createAsyncThunk(
  "invoice/recordPayment",
  async (
    { invoiceId, payload }: {
      invoiceId: string;
      payload: { paymentType: string; transactionId: string; bankName: string; paymentAmount: number; paymentDate: string }
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(`/api/v1/users/${userId}/invoice/${invoiceId}/payment`, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to record payment");
    }
  }
);

// GET /api/v1/users/{userId}/received-invoice/{invoiceId}
export const fetchReceivedInvoiceDetail = createAsyncThunk(
  "invoice/fetchReceivedDetail",
  async (invoiceId: string, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/received-invoice/${invoiceId}`);
      return response.data?.data ?? response.data?.response ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch received invoice detail");
    }
  }
);

// GET /api/v1/users/{userId}/rds-to-rds-invoice
export const fetchRdsToRdsInvoices = createAsyncThunk<any[], void>(
  "invoice/fetchRdsToRds",
  async (_, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/rds-to-rds-invoice`);
      const res = response.data?.response ?? response.data;
      return res?.data ?? res?.invoices ?? (Array.isArray(res) ? res : []);
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch RDS to RDS invoices");
    }
  }
);

// GET /api/v1/users/{userId}/received-invoice
export const fetchReceivedInvoices = createAsyncThunk<any[], void>(
  "invoice/fetchReceived",
  async (_, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/received-invoice`);
      const res = response.data?.response ?? response.data;
      return res?.data ?? res?.invoices ?? (Array.isArray(res) ? res : []);
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch received invoices");
    }
  }
);

// POST /api/v1/users/{userId}/received-invoice (multipart/form-data)
export const uploadReceivedInvoice = createAsyncThunk(
  "invoice/uploadReceived",
  async (
    payload: {
      vendorId: string;
      description: string;
      issuedDate: string;
      dueDate: string;
      status: string;
      amount: number;
      currencyId: number;
      notes: string;
      files: File;
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const data: Record<string, any> = {
        vendorId: payload.vendorId,
        description: payload.description,
        issuedDate: payload.issuedDate,
        status: payload.status,
        amount: payload.amount,
        currencyId: payload.currencyId,
      };
      if (payload.dueDate) data.dueDate = payload.dueDate;
      if (payload.notes) data.notes = payload.notes;
      const formData = new FormData();
      formData.append("data", JSON.stringify(data));
      formData.append("file", payload.files);
      const response = await api.postEvents(`/api/v1/users/${userId}/received-invoice`, formData);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message ?? err.response?.data?.error ?? "Failed to upload received invoice"
      );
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
      // fetchIssuedInvoices
      .addCase(fetchIssuedInvoices.pending, (state) => {
        state.issuedLoading = true;
        state.error = null;
      })
      .addCase(fetchIssuedInvoices.fulfilled, (state, action) => {
        state.issuedLoading = false;
        state.issuedInvoices = action.payload.data;
        state.issuedMeta = {
          page: action.payload.page,
          limit: action.payload.limit,
          total_count: action.payload.total_count,
          total_pages: action.payload.total_pages,
        };
      })
      .addCase(fetchIssuedInvoices.rejected, (state, action) => {
        state.issuedLoading = false;
        state.error = action.payload as string;
      })
      // fetchInvoiceDetail
      .addCase(fetchInvoiceDetail.pending, (state) => {
        state.invoiceDetailLoading = true;
        state.invoiceDetail = null;
        state.error = null;
      })
      .addCase(fetchInvoiceDetail.fulfilled, (state, action) => {
        state.invoiceDetailLoading = false;
        state.invoiceDetail = action.payload;
      })
      .addCase(fetchInvoiceDetail.rejected, (state, action) => {
        state.invoiceDetailLoading = false;
        state.error = action.payload as string;
      })
      // fetchIndianInvoices
      .addCase(fetchIndianInvoices.pending, (state) => {
        state.indianInvoicesLoading = true;
        state.error = null;
      })
      .addCase(fetchIndianInvoices.fulfilled, (state, action) => {
        state.indianInvoicesLoading = false;
        state.indianInvoices = action.payload.data;
        state.indianInvoicesMeta = {
          page: action.payload.page,
          limit: action.payload.limit,
          total_count: action.payload.total_count,
          total_pages: action.payload.total_pages,
        };
      })
      .addCase(fetchIndianInvoices.rejected, (state, action) => {
        state.indianInvoicesLoading = false;
        state.error = action.payload as string;
      })
      // fetchIndianInvoiceDetail
      .addCase(fetchIndianInvoiceDetail.pending, (state) => {
        state.indianInvoiceDetailLoading = true;
        state.indianInvoiceDetail = null;
        state.error = null;
      })
      .addCase(fetchIndianInvoiceDetail.fulfilled, (state, action) => {
        state.indianInvoiceDetailLoading = false;
        state.indianInvoiceDetail = action.payload;
      })
      .addCase(fetchIndianInvoiceDetail.rejected, (state, action) => {
        state.indianInvoiceDetailLoading = false;
        state.error = action.payload as string;
      })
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
      // recordInvoicePayment
      .addCase(recordInvoicePayment.pending, (state) => {
        state.paymentSubmitting = true;
        state.error = null;
      })
      .addCase(recordInvoicePayment.fulfilled, (state) => {
        state.paymentSubmitting = false;
      })
      .addCase(recordInvoicePayment.rejected, (state, action) => {
        state.paymentSubmitting = false;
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
      })
      // fetchReceivedInvoiceDetail
      .addCase(fetchReceivedInvoiceDetail.pending, (state) => {
        state.receivedInvoiceDetailLoading = true;
        state.receivedInvoiceDetail = null;
        state.receivedInvoiceDetailError = null;
      })
      .addCase(fetchReceivedInvoiceDetail.fulfilled, (state, action) => {
        state.receivedInvoiceDetailLoading = false;
        state.receivedInvoiceDetail = action.payload;
      })
      .addCase(fetchReceivedInvoiceDetail.rejected, (state, action) => {
        state.receivedInvoiceDetailLoading = false;
        state.receivedInvoiceDetailError = action.payload as string;
      })
      // fetchRdsToRdsInvoices
      .addCase(fetchRdsToRdsInvoices.pending, (state) => {
        state.rdsToRdsInvoicesLoading = true;
        state.rdsToRdsInvoicesError = null;
      })
      .addCase(fetchRdsToRdsInvoices.fulfilled, (state, action) => {
        state.rdsToRdsInvoicesLoading = false;
        state.rdsToRdsInvoices = action.payload;
      })
      .addCase(fetchRdsToRdsInvoices.rejected, (state, action) => {
        state.rdsToRdsInvoicesLoading = false;
        state.rdsToRdsInvoicesError = action.payload as string;
      })
      // fetchReceivedInvoices
      .addCase(fetchReceivedInvoices.pending, (state) => {
        state.receivedInvoicesLoading = true;
        state.receivedInvoicesError = null;
      })
      .addCase(fetchReceivedInvoices.fulfilled, (state, action) => {
        state.receivedInvoicesLoading = false;
        state.receivedInvoices = action.payload;
      })
      .addCase(fetchReceivedInvoices.rejected, (state, action) => {
        state.receivedInvoicesLoading = false;
        state.receivedInvoicesError = action.payload as string;
      })
      // uploadReceivedInvoice
      .addCase(uploadReceivedInvoice.pending, (state) => {
        state.uploadReceivedInvoiceLoading = true;
        state.uploadReceivedInvoiceError = null;
      })
      .addCase(uploadReceivedInvoice.fulfilled, (state) => {
        state.uploadReceivedInvoiceLoading = false;
      })
      .addCase(uploadReceivedInvoice.rejected, (state, action) => {
        state.uploadReceivedInvoiceLoading = false;
        state.uploadReceivedInvoiceError = action.payload as string;
      });
  },
});

export const { resetInvoiceState, clearHistoryEntries } = invoiceSlice.actions;
export default invoiceSlice.reducer;
