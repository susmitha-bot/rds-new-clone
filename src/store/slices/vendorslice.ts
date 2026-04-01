import type { Vendor } from "@/components/vendors/vendor-types";
import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface vendorType {
    loading: boolean;
    error: string | null;
    vendor: Vendor[]
    vendorbyid: Vendor | null
}
const initialState: vendorType = {
    loading: false,
    error: null,
    vendor: [],
    vendorbyid: null
}
export const createVendor = createAsyncThunk(
    "vendor/create",
    async ({ data }: { data: {} }, { rejectWithValue }) => {
        try {
            const response = await api.postEvents("/api/v1/vendor", data);
            return response.data
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || "failed to create vendor");
        }
    }
);
export const getVendors = createAsyncThunk(
    "vendor/getvendor",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.getEvents("/api/v1/vendor");
            return response.data
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || "failed to get vendor");
        }
    }
);
export const getVendorById = createAsyncThunk(
    "vendor/getvendorbyid",
    async ({ vendor_id }: { vendor_id: string }, { rejectWithValue }) => {
        try {
            const response = await api.getEvents(`/api/v1/vendor/${vendor_id}`);
            return response.data
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || "failed to get vendor");
        }
    }
);
export const editVendor = createAsyncThunk(
    "vendor/editvendor",
    async ({ type, data, vendor_id }: { type: string, data: {}, vendor_id: string }, { rejectWithValue }) => {
        try {
            const response = await api.patchEvent(`/api/v1/vendor/${vendor_id}/update?update_type=${type}`, data);
            return response.data
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || "failed to update vendor");
        }
    }
)
export const addContact = createAsyncThunk(
    "vendor/addcontact",
    async ({ data, vendor_id }: { data: {}, vendor_id: string }, { rejectWithValue }) => {
        try {
            const response = await api.postEvents(`/api/v1/vendor/${vendor_id}/contact_person`, data);
            return response.data
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || "failed to update vendor");
        }
    }
)

const vendorSlice = createSlice({

    name: "vendor",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(createVendor.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createVendor.fulfilled, (state) => {
                state.loading = false;
                state.error = null;
            })
            .addCase(createVendor.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string || "Unexpected error occured"
            })
            .addCase(getVendors.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getVendors.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.vendor = action.payload.response.data
            })
            .addCase(getVendorById.pending, (state) => {
                state.loading = true;
                state.error = null;

            })
            .addCase(getVendorById.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.vendorbyid = action.payload.data
            })
            .addCase(getVendorById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string || "Unexpected error occured"
            })
            .addCase(editVendor.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(editVendor.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.vendorbyid = action.payload.response.data
            })
            .addCase(editVendor.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string || "Unexpected error occured"
            })
            .addCase(addContact.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addContact.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                if (state.vendorbyid) {
                    state.vendorbyid.contactPersons = [
                        ...state.vendorbyid.contactPersons, action.payload.response.data
                    ]
                }
            })
            .addCase(addContact.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

    }
})
export default vendorSlice.reducer;