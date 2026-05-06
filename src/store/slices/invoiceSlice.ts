import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface RdsToRdsFormState {
  indianInvoiceIds: string[];
  companyId: string;
  issuedDate: string;
  dueDate: string;
  notes: string;
}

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
  progressDetail: any[];
  progressDetailLoading: boolean;
  rdsToRdsInvoices: any[];
  rdsToRdsInvoicesLoading: boolean;
  rdsToRdsInvoicesError: string | null;
  rdsToRdsSubmitting: boolean;
  rdsToRdsSuccess: boolean;
  rdsToRdsCreateError: string | null;
  rdsToRdsForm: RdsToRdsFormState;
  receivedInvoices: any[];
  receivedInvoicesLoading: boolean;
  receivedInvoicesError: string | null;
  receivedInvoiceDetail: any | null;
  receivedInvoiceDetailLoading: boolean;
  receivedInvoiceDetailError: string | null;
  rdsToRdsInvoiceDetail: any | null;
  rdsToRdsInvoiceDetailLoading: boolean;
  rdsToRdsInvoiceDetailError: string | null;
  nextInvoiceId: string | null;
  nextInvoiceIdLoading: boolean;
  nextRdsToRdsInvoiceId: string | null;
  nextRdsToRdsInvoiceIdLoading: boolean;
  batchedIndianInvoices: any[];
  batchedIndianInvoicesLoading: boolean;
  uploadReceivedInvoiceLoading: boolean;
  uploadReceivedInvoiceError: string | null;
  paymentSubmitting: boolean;
  submitting: boolean;
  rejectSubmitting: boolean;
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
  progressDetail: [],
  progressDetailLoading: false,
  rdsToRdsInvoices: [],
  rdsToRdsInvoicesLoading: false,
  rdsToRdsInvoicesError: null,
  rdsToRdsSubmitting: false,
  rdsToRdsSuccess: false,
  rdsToRdsCreateError: null,
  rdsToRdsForm: {
    indianInvoiceIds: [],
    companyId: "",
    issuedDate: "",
    dueDate: "",
    notes: "",
  },
  receivedInvoices: [],
  receivedInvoicesLoading: false,
  receivedInvoicesError: null,
  receivedInvoiceDetail: null,
  receivedInvoiceDetailLoading: false,
  receivedInvoiceDetailError: null,
  rdsToRdsInvoiceDetail: null,
  rdsToRdsInvoiceDetailLoading: false,
  rdsToRdsInvoiceDetailError: null,
  nextInvoiceId: null,
  nextInvoiceIdLoading: false,
  nextRdsToRdsInvoiceId: null,
  nextRdsToRdsInvoiceIdLoading: false,
  batchedIndianInvoices: [],
  batchedIndianInvoicesLoading: false,
  uploadReceivedInvoiceLoading: false,
  uploadReceivedInvoiceError: null,
  paymentSubmitting: false,
  submitting: false,
  rejectSubmitting: false,
  error: null,
  success: false,
};

// GET /api/v1/users/{userId}/invoice
export const fetchIssuedInvoices = createAsyncThunk(
  "invoice/fetchIssued",
  async ({ page = 1, limit = 50, projectId, customerId, status, search }: { page?: number; limit?: number; projectId?: string | number; customerId?: string | number; status?: string; search?: string } = {}, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      let url = `/api/v1/users/${userId}/invoice?page=${page}&limit=${limit}`;
      if (projectId) url += `&projectId=${projectId}`;
      if (customerId) url += `&customerId=${customerId}`;
      if (status) url += `&status=${status}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      
      const response = await api.getEvents(url);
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

// GET /api/v1/users/{userId}/invoice/customer-summary/{customerId}
export const fetchCustomerInvoiceSummary = createAsyncThunk(
  "invoice/fetchSummary",
  async (customerId: string | number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/invoice/customer-summary/${customerId}`);
      return response.data?.data ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch invoice summary");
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
  async ({ page = 1, limit = 10, search }: { page?: number; limit?: number; search?: string } = {}, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      let url = `/api/v1/users/${userId}/indian-invoice?page=${page}&limit=${limit}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      const response = await api.getEvents(url);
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

// GET /api/v1/users/{userId}/progress-invoice/detail?projectId=X
export const fetchProgressByProject = createAsyncThunk(
  "invoice/fetchProgressByProject",
  async (projectId: string | number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/progress-invoice/detail?projectId=${projectId}`);
      const res = response.data?.response;
      return Array.isArray(res?.data) ? res.data : (Array.isArray(response.data?.data) ? response.data.data : (Array.isArray(response.data) ? response.data : []));
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch progress detail");
    }
  }
);

// PATCH /api/v1/user/{userId}/invoice/{invoiceId}/payment
export const recordInvoicePayment = createAsyncThunk(
  "invoice/recordPayment",
  async (
    { invoiceId, payload }: {
      invoiceId: string;
      payload: { paymentType: string; transactionId: string; bankName: string; paymentAmount: number; paymentDate: string; receivedAmount?: number }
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

// PATCH /api/v1/users/{userId}/rds-to-rds-invoice/{invoiceId}/payment
export const recordRdsToRdsInvoicePayment = createAsyncThunk(
  "invoice/recordRdsToRdsPayment",
  async (
    { invoiceId, payload }: {
      invoiceId: string;
      payload: { paymentType: string; transactionId: string; bankName: string; paymentAmount: number; paymentDate: string; receivedAmount?: number }
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.patchEvent(`/api/v1/users/${userId}/rds-to-rds-invoice/${invoiceId}/payment`, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to record RDS to RDS payment");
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

// GET /api/v1/users/{userId}/rds-to-rds-invoice/{invoiceId}
export const fetchRdsToRdsInvoiceDetail = createAsyncThunk(
  "invoice/fetchRdsToRdsDetail",
  async (invoiceId: string, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/rds-to-rds-invoice/${invoiceId}`);
      return response.data?.data ?? response.data?.response ?? response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch RDS to RDS invoice detail");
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

// PATCH /api/v1/users/{userId}/invoice/{invoiceId}/reject
export const rejectInvoice = createAsyncThunk(
  "invoice/reject",
  async (invoiceId: string, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      await api.patchEvent(`/api/v1/users/${userId}/invoice/${invoiceId}/reject`, {});
      return invoiceId;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to reject invoice");
    }
  }
);

// GET /api/v1/users/{userId}/rds-to-rds-invoice/next-id/{projectId}
export const fetchNextRdsToRdsInvoiceId = createAsyncThunk(
  "invoice/fetchNextRdsToRdsId",
  async (projectId: string | number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/rds-to-rds-invoice/next-id/${projectId}`);
      const res = response.data?.response ?? response.data;
      return (res?.next_invoice_id ?? res?.nextInvoiceId ?? res?.next_id ?? res?.id) as string;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch next RDS to RDS invoice ID");
    }
  }
);

// GET /api/v1/users/{userId}/invoice/next-id/{projectId}
export const fetchNextInvoiceId = createAsyncThunk(
  "invoice/fetchNextId",
  async (projectId: string | number, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.getEvents(`/api/v1/users/${userId}/invoice/next-id/${projectId}`);
      const res = response.data?.response ?? response.data;
      return (res?.next_invoice_id ?? res?.nextInvoiceId ?? res?.next_id ?? res?.id) as string;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch next invoice ID");
    }
  }
);

// GET /api/v1/users/{userId}/indian-invoice/{id} × N (parallel batch)
export const fetchIndianInvoiceDetailBatch = createAsyncThunk(
  "invoice/fetchIndianDetailBatch",
  async (ids: string[], { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const results = await Promise.all(
        ids.map((id) => api.getEvents(`/api/v1/users/${userId}/indian-invoice/${id}`))
      );
      return results.map((r) => r.data?.data ?? r.data?.response ?? r.data);
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch invoice details");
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

// POST /api/v1/users/{userId}/rds-to-rds-invoice
export const createRdsToRdsInvoice = createAsyncThunk(
  "invoice/createRdsToRds",
  async (
    payload: {
      indianInvoiceIds: string[];
      companyId: string;
      issuedDate: string;
      dueDate: string;
      notes: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await api.postEvents(`/api/v1/users/${userId}/rds-to-rds-invoice`, payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.error || "Failed to create RDS to RDS invoice");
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
    },
    // Sync the Indian invoice IDs collected by the calculation table
    setRdsToRdsIndianInvoiceIds: (state, action: { payload: string[] }) => {
      state.rdsToRdsForm.indianInvoiceIds = action.payload;
    },
    // Sync individual form fields (companyId, issuedDate, dueDate, notes)
    setRdsToRdsFormField: (
      state,
      action: { payload: { field: keyof Omit<RdsToRdsFormState, "indianInvoiceIds">; value: string } }
    ) => {
      state.rdsToRdsForm[action.payload.field] = action.payload.value;
    },
    resetRdsToRdsForm: (state) => {
      state.rdsToRdsForm = initialState.rdsToRdsForm;
      state.rdsToRdsSubmitting = false;
      state.rdsToRdsSuccess = false;
      state.rdsToRdsCreateError = null;
    },
    clearBatchedIndianInvoices: (state) => {
      state.batchedIndianInvoices = [];
      state.batchedIndianInvoicesLoading = false;
    },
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
      // fetchProgressByProject
      .addCase(fetchProgressByProject.pending, (state) => {
        state.progressDetailLoading = true;
        state.progressDetail = [];
      })
      .addCase(fetchProgressByProject.fulfilled, (state, action) => {
        state.progressDetailLoading = false;
        state.progressDetail = action.payload;
      })
      .addCase(fetchProgressByProject.rejected, (state) => {
        state.progressDetailLoading = false;
        state.progressDetail = [];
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
      // recordRdsToRdsInvoicePayment
      .addCase(recordRdsToRdsInvoicePayment.pending, (state) => {
        state.paymentSubmitting = true;
        state.error = null;
      })
      .addCase(recordRdsToRdsInvoicePayment.fulfilled, (state) => {
        state.paymentSubmitting = false;
      })
      .addCase(recordRdsToRdsInvoicePayment.rejected, (state, action) => {
        state.paymentSubmitting = false;
        state.error = action.payload as string;
      })
      // fetchIndianInvoiceDetailBatch
      .addCase(fetchIndianInvoiceDetailBatch.pending, (state) => {
        state.batchedIndianInvoicesLoading = true;
        state.batchedIndianInvoices = [];
      })
      .addCase(fetchIndianInvoiceDetailBatch.fulfilled, (state, action) => {
        state.batchedIndianInvoicesLoading = false;
        state.batchedIndianInvoices = action.payload;
      })
      .addCase(fetchIndianInvoiceDetailBatch.rejected, (state) => {
        state.batchedIndianInvoicesLoading = false;
      })
      // fetchNextInvoiceId
      .addCase(fetchNextInvoiceId.pending, (state) => {
        state.nextInvoiceIdLoading = true;
        state.nextInvoiceId = null;
      })
      .addCase(fetchNextInvoiceId.fulfilled, (state, action) => {
        state.nextInvoiceIdLoading = false;
        state.nextInvoiceId = action.payload;
      })
      .addCase(fetchNextInvoiceId.rejected, (state) => {
        state.nextInvoiceIdLoading = false;
      })
      // fetchNextRdsToRdsInvoiceId
      .addCase(fetchNextRdsToRdsInvoiceId.pending, (state) => {
        state.nextRdsToRdsInvoiceIdLoading = true;
        state.nextRdsToRdsInvoiceId = null;
      })
      .addCase(fetchNextRdsToRdsInvoiceId.fulfilled, (state, action) => {
        state.nextRdsToRdsInvoiceIdLoading = false;
        state.nextRdsToRdsInvoiceId = action.payload;
      })
      .addCase(fetchNextRdsToRdsInvoiceId.rejected, (state) => {
        state.nextRdsToRdsInvoiceIdLoading = false;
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
      // createRdsToRdsInvoice
      .addCase(createRdsToRdsInvoice.pending, (state) => {
        state.rdsToRdsSubmitting = true;
        state.rdsToRdsSuccess = false;
        state.rdsToRdsCreateError = null;
      })
      .addCase(createRdsToRdsInvoice.fulfilled, (state) => {
        state.rdsToRdsSubmitting = false;
        state.rdsToRdsSuccess = true;
        state.rdsToRdsForm = initialState.rdsToRdsForm;
      })
      .addCase(createRdsToRdsInvoice.rejected, (state, action) => {
        state.rdsToRdsSubmitting = false;
        state.rdsToRdsCreateError = action.payload as string;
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
     
      .addCase(fetchRdsToRdsInvoiceDetail.pending, (state) => {
        state.rdsToRdsInvoiceDetailLoading = true;
        state.rdsToRdsInvoiceDetail = null;
        state.rdsToRdsInvoiceDetailError = null;
      })
      .addCase(fetchRdsToRdsInvoiceDetail.fulfilled, (state, action) => {
        state.rdsToRdsInvoiceDetailLoading = false;
        state.rdsToRdsInvoiceDetail = action.payload;
      })
      .addCase(fetchRdsToRdsInvoiceDetail.rejected, (state, action) => {
        state.rdsToRdsInvoiceDetailLoading = false;
        state.rdsToRdsInvoiceDetailError = action.payload as string;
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
      })
      // rejectInvoice
      .addCase(rejectInvoice.pending, (state) => {
        state.rejectSubmitting = true;
        state.error = null;
      })
      .addCase(rejectInvoice.fulfilled, (state) => {
        state.rejectSubmitting = false;
      })
      .addCase(rejectInvoice.rejected, (state, action) => {
        state.rejectSubmitting = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  resetInvoiceState,
  clearHistoryEntries,
  setRdsToRdsIndianInvoiceIds,
  setRdsToRdsFormField,
  resetRdsToRdsForm,
  clearBatchedIndianInvoices,
} = invoiceSlice.actions;
export default invoiceSlice.reducer;
