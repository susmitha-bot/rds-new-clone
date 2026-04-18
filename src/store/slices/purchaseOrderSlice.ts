import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/services/EventService";

interface PurchaseOrderState {
    loading: boolean;
    loadingList: boolean;
    error: string | null;
    purchaseOrders: any[];
    purchaseOrder: any | null;
}

const initialState: PurchaseOrderState = {
    loading: false,
    loadingList: false,
    error: null,
    purchaseOrders: [],
    purchaseOrder: null,
};

const getUserId = () => {
    const id = localStorage.getItem("userId");
    return id ? Number(id) : 1;
};

// Helper to map backend PO to frontend Type
const mapBackendToFrontendPO = (backendPo: any) => {
    // Try to extract an attached quote file from a few possible backend field names
    const rawFileUrl = backendPo.file_url || backendPo.quote_file || backendPo.attachment_url || backendPo.file || null;
    const rawFileName = backendPo.file_name || backendPo.quote_file_name || (typeof rawFileUrl === 'string' ? rawFileUrl.split('/').pop() : null) || null;
    const quoteFile = rawFileUrl ? { name: rawFileName || 'quotation.pdf', url: rawFileUrl } : undefined;

    return {
    id: backendPo.id,
    date: backendPo.issue_date?.split('T')[0] || new Date().toISOString().split('T')[0],
    ventureId: backendPo.vendor_id,
    company_id: backendPo.company_id,
    totalAmount: backendPo.total_amount,
    paymentTerms: backendPo.payment_terms || "",
    gst: backendPo.gst || "",
    notes: backendPo.notes || "",
    quoteFile,
    status: backendPo.status === 'waiting_for_approval' ? 'Waiting for Approval' :
            backendPo.status === 'approved' ? 'Approved' :
            backendPo.status === 'rejected' ? 'Rejected' :
            backendPo.status === 'purchased' ? 'Purchased' : 'Waiting for Approval',
    clientDetails: {
        name: backendPo.client_details?.name || "Unknown",
        address: backendPo.client_details?.address || "",
        attn: backendPo.client_details?.contactPersons?.[0]?.name || "",
        email: backendPo.client_details?.email || "",
        phone: backendPo.client_details?.phone || ""
    },
    items: backendPo.items?.map((item: any) => ({
        id: item.id,
        specification_id: item.specification_id,
        asset_type_id: item.asset_type_id,
        // Preserve newlines exactly as returned by the backend (\n stays \n)
        description: item.description || "",
        no_of_items: item.no_of_items,
        price_per_quantity: item.price_per_quantity,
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
    async (_, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.getEvents(`/api/v1/users/${userId}/purchase-order`);
            return response.data.data.map(mapBackendToFrontendPO);
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to get purchase orders");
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
                state.purchaseOrders = action.payload || [];
            })
            .addCase(getPurchaseOrders.rejected, (state, action) => {
                state.loadingList = false;
                state.error = action.payload as string;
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
            });
    }
});

export default purchaseOrderSlice.reducer;
