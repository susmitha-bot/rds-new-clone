import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/services/EventService";

export interface POLogEntry {
    id: number;
    purchase_order_id: string;
    phase: number;
    user_id: number;
    status: string;
    description: string;
    date: string;
    cycle: number;
    user: {
        id: number;
        name: string;
        profilePic: string;
        role: string;
        email: string;
    };
}

interface PurchaseOrderState {
    loading: boolean;
    loadingList: boolean;
    loadingLog: boolean;
    error: string | null;
    purchaseOrders: any[];
    purchaseOrder: any | null;
    nextPOId: string | null;
    poLog: POLogEntry[];
    pagination: {
        page?: number;
        limit?: number;
        total: number;
        totalPages: number;
    };
    filterOptions: {
        status: string[];
        vendor: string[];
    };
}

const initialState: PurchaseOrderState = {
    loading: false,
    loadingList: false,
    loadingLog: false,
    error: null,
    purchaseOrders: [],
    purchaseOrder: null,
    nextPOId: null,
    poLog: [],
    pagination: { total: 0, totalPages: 1 },
    filterOptions: {
        status: ["waiting_for_approval", "approved", "rejected", "purchased", "Waiting for Approval", "Approved", "Rejected", "Purchased"],
        vendor: [],
    },
};

const getUserId = () => {
    const id = localStorage.getItem("userId");
    return id ? Number(id) : 1;
};

const mapBackendToFrontendPO = (backendPo: any) => {
    // Try to extract an attached quote file from a few possible backend field names
    const rawFileUrl = backendPo.file_url || backendPo.quote_file || backendPo.attachment_url || backendPo.file || null;
    const rawFileName = backendPo.file_name || backendPo.quote_file_name || (typeof rawFileUrl === 'string' ? rawFileUrl.split('/').pop() : null) || null;
    const quoteFile = rawFileUrl ? { name: rawFileName || 'quotation.pdf', url: rawFileUrl } : undefined;

    return {
        ...backendPo,
        issue_date: backendPo.issue_date?.split('T')[0] || new Date().toISOString().split('T')[0],
        vendor_id: backendPo.vendor_id,
        company_id: backendPo.company_id || null,
        company_details: (() => {
            const c = backendPo.company || backendPo.company_details;
            if (!c) return null;
            return {
                name: c.name,
                addressline1: c.addressline1 || c.address?.addressline1,
                addressline2: c.addressline2 || c.address?.addressline2,
                city: c.city || c.address?.city,
                state: c.state || c.address?.state,
                pincode: c.pincode || c.address?.pincode,
                taxType: c.taxType,
                taxNumber: c.taxNumber,
                registrationNumber: c.registrationNumber,
                email: c.email || c.address?.email,
                phone: c.phone || c.address?.phone,
            };
        })(),
        total_amount: backendPo.total_amount,
        payment_terms: backendPo.payment_terms || "",
        gst: backendPo.gst || "",
        notes: backendPo.notes || "",
        quoteFile,
        client_details: {
            ...backendPo.client_details,
            name: backendPo.client_details?.name || "Unknown",
            address: backendPo.client_details?.address || "",
            attn: backendPo.client_details?.contactPersons?.[0]?.name || "",
            email: backendPo.client_details?.email || "",
            phone: backendPo.client_details?.phone || "",
            contactPersons: backendPo.client_details?.contactPersons || [],
        },
        items: backendPo.items?.map((item: any) => ({
            ...item,
            total: (item.no_of_items || 0) * (item.price_per_quantity || 0),
            specification_values: (item.SpecificationValues || item.specification_values)?.map((sv: any) => ({
                custom_specification_id: sv.custom_specification_id,
                field_value: sv.field_value,
                field_title: sv.field_title,
                field_type: sv.field_type
            })) || []
        })) || []
    };
};

export const fetchPOLog = createAsyncThunk(
    "purchaseOrder/fetchLog",
    async (poId: string, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.getEvents(`/api/v1/users/${userId}/purchase-order/${poId}/approved`);
            return response.data.data as POLogEntry[];
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to fetch PO log");
        }
    }
);

export const fetchNextPOId = createAsyncThunk(
    "purchaseOrder/fetchNextId",
    async (_, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.getEvents(`/api/v1/users/${userId}/purchase-orders/next-id`);
            return response.data.response.next_id as string;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to fetch next PO ID");
        }
    }
);

export const createPurchaseOrder = createAsyncThunk(
    "purchaseOrder/create",
    async (payload: any, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.postEvents(`/api/v1/users/${userId}/purchase-order`, payload);
            return mapBackendToFrontendPO(response.data.data);
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to create purchase order");
        }
    }
);

export const getPurchaseOrders = createAsyncThunk(
    "purchaseOrder/getList",
    async (params: { page?: number; limit?: number; search?: string; filters?: any[] } = {}, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const queryParams = new URLSearchParams();
            if (params?.page) queryParams.append("page", params.page.toString());
            if (params?.limit) queryParams.append("limit", params.limit.toString());
            if (params?.search) queryParams.append("search", params.search);
            
            if (params?.filters && params.filters.length > 0) {
                params.filters.forEach(filter => {
                    const backendKey = filter.id === 'status' ? 'status' : filter.id;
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
            const url = `/api/v1/users/${userId}/purchase-order${queryString ? `?${queryString}` : ""}`;
            
            const response = await api.getEvents(url);
            // Handling both formats: response.data.response (standard) or legacy response.data.data
            const result = response.data.response || response.data;
            return result;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to get purchase orders");
        }
    }
);

export const fetchPOFilterOptions = createAsyncThunk(
    "purchaseOrder/fetchFilterOptions",
    async (category: string, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.getEvents(`/api/v1/users/${userId}/purchase-order/filter?category=${category}`);
            // Robust data extraction: prioritize arrays within different common keys
            let data = response.data;
            if (response.data.response && Array.isArray(response.data.response)) {
                data = response.data.response;
            } else if (response.data.data && Array.isArray(response.data.data)) {
                data = response.data.data;
            } else if (response.data.results && Array.isArray(response.data.results)) {
                data = response.data.results;
            } else if (response.data.response?.data && Array.isArray(response.data.response.data)) {
                data = response.data.response.data;
            }
            
            return { category, data: Array.isArray(data) ? data : [] };
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to fetch filter options");
        }
    }
);

export const updatePurchaseOrder = createAsyncThunk(
    "purchaseOrder/update",
    async ({ poId, payload }: { poId: string, payload: any }, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.patchEvent(`/api/v1/users/${userId}/purchase-order/${poId}/update`, payload);
            return mapBackendToFrontendPO(response.data.data);
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to update purchase order");
        }
    }
);

export const cancelPurchaseOrder = createAsyncThunk(
    "purchaseOrder/cancel",
    async (poId: string, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            await api.patchEvent(`/api/v1/users/${userId}/purchase-order/${poId}/status?status=cancelled`, {});
            return poId;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to cancel purchase order");
        }
    }
);

export const deletePurchaseOrder = createAsyncThunk(
    "purchaseOrder/delete",
    async (poId: string, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            await api.deleteEvents(`/api/v1/users/${userId}/purchase-order/${poId}/delete`);
            return poId;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to delete purchase order");
        }
    }
);

export const approvePurchaseOrder = createAsyncThunk(
    "purchaseOrder/approve",
    async ({ poId, payload }: { poId: string; payload: { status: 'approved' | 'rejected'; description: string } }, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            await api.postEvents(`/api/v1/users/${userId}/purchase-order/${poId}/approve`, payload);
            return { poId, status: payload.status };
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to process approval");
        }
    }
);

const purchaseOrderSlice = createSlice({
    name: "purchaseOrder",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // CREATE
            .addCase(createPurchaseOrder.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createPurchaseOrder.fulfilled, (state, action) => {
                state.loading = false;
                state.purchaseOrder = action.payload;
                state.purchaseOrders.unshift(action.payload);
            })
            .addCase(createPurchaseOrder.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // GET LIST
            .addCase(getPurchaseOrders.pending, (state) => {
                state.loadingList = true;
                state.error = null;
            })
            .addCase(getPurchaseOrders.fulfilled, (state, action) => {
                state.loadingList = false;
                // Handle different response formats
                const data = action.payload.purchase_orders || action.payload.data || [];
                state.purchaseOrders = data.map(mapBackendToFrontendPO);
                state.pagination = {
                    page: action.payload.page,
                    limit: action.payload.limit,
                    total: action.payload.total_purchase_orders || action.payload.total || 0,
                    totalPages: action.payload.total_pages || 1,
                };
            })
            .addCase(getPurchaseOrders.rejected, (state, action) => {
                state.loadingList = false;
                state.error = action.payload as string;
            })
            .addCase(fetchPOFilterOptions.fulfilled, (state, action) => {
                const { category, data } = action.payload;
                if (category === 'vendor') {
                    state.filterOptions.vendor = data;
                } else if (category === 'status') {
                    state.filterOptions.status = data;
                }
            })
            // UPDATE
            .addCase(updatePurchaseOrder.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updatePurchaseOrder.fulfilled, (state, action) => {
                state.loading = false;
                state.purchaseOrder = action.payload;
                const index = state.purchaseOrders.findIndex(p => p.id === action.payload.id);
                if (index !== -1) {
                    state.purchaseOrders[index] = action.payload;
                }
            })
            .addCase(updatePurchaseOrder.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // CANCEL
            .addCase(cancelPurchaseOrder.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(cancelPurchaseOrder.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.purchaseOrders.findIndex(p => p.id === action.payload);
                if (index !== -1) {
                    state.purchaseOrders[index] = { ...state.purchaseOrders[index], status: 'cancelled' };
                }
            })
            .addCase(cancelPurchaseOrder.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // DELETE
            .addCase(deletePurchaseOrder.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deletePurchaseOrder.fulfilled, (state, action) => {
                state.loading = false;
                state.purchaseOrders = state.purchaseOrders.filter(p => p.id !== action.payload);
            })
            .addCase(deletePurchaseOrder.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // APPROVE / REJECT
            .addCase(approvePurchaseOrder.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(approvePurchaseOrder.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.purchaseOrders.findIndex(p => p.id === action.payload.poId);
                if (index !== -1) {
                    state.purchaseOrders[index] = { ...state.purchaseOrders[index], status: action.payload.status };
                }
            })
            .addCase(approvePurchaseOrder.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // FETCH NEXT PO ID
            .addCase(fetchNextPOId.fulfilled, (state, action) => {
                state.nextPOId = action.payload;
            })
            .addCase(fetchNextPOId.rejected, (state) => {
                state.nextPOId = null;
            })
            // FETCH PO LOG
            .addCase(fetchPOLog.pending, (state) => {
                state.loadingLog = true;
                state.poLog = [];
            })
            .addCase(fetchPOLog.fulfilled, (state, action) => {
                state.loadingLog = false;
                state.poLog = action.payload;
            })
            .addCase(fetchPOLog.rejected, (state) => {
                state.loadingLog = false;
                state.poLog = [];
            });
    }
});

export default purchaseOrderSlice.reducer;
