import type { Vendor } from "@/components/vendors/vendor-types";
import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface vendorType {
    loading: boolean;
    loadingvendor: boolean;
    loadingprimary: boolean;
    error: string | null;
    vendor: Vendor[];
    vendorbyid: Vendor | null;
    total: number;
    totalPages: number;
}
const initialState: vendorType = {
    loading: false,
    loadingvendor: false,
    loadingprimary: false,
    error: null,
    vendor: [],
    vendorbyid: null,
    total: 0,
    totalPages: 0
}
export const createVendor = createAsyncThunk(
    "vendor/create",
    async ({ data }: { data: {} }, { rejectWithValue }) => {
        try {
            const userId = localStorage.getItem("userId");
            const response = await api.postEvents(`/api/v1/users/${userId}/vendor`, data);
            return response.data
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || "failed to create vendor");
        }
    }
);
type GetVendorsParams = {
    page: number
    limit: number
    filters?: any[]
    sorting?: any[]
    search?: string
}

export const getVendors = createAsyncThunk(
    "vendor/getvendor",
    async (params: GetVendorsParams, { rejectWithValue }) => {
        try {
            const queryParams: any = {
                page: params.page,
                limit: params.limit,
            };

            // Only add search if it's not empty
            if (params.search && params.search.trim() !== "") {
                queryParams.search = params.search;
            }

            // Only add sorting if it's not empty
            if (params.sorting && params.sorting.length > 0) {
                queryParams.sorting = JSON.stringify(params.sorting);
            }

            // If there are filters, spread them into the params object
            // Only add if the filter value is not empty
            if (params.filters && params.filters.length > 0) {
                params.filters.forEach((filter) => {
                    const value = filter.value;
                    const isValid = Array.isArray(value) ? value.length > 0 : (value !== undefined && value !== null && value !== "");
                    
                    if (isValid) {
                        queryParams[filter.id] = value;
                    }
                });
            }

            const userId = localStorage.getItem("userId");
            const response = await api.getEvents(`/api/v1/users/${userId}/vendor`, {
                params: queryParams,
                paramsSerializer: {
                    indexes: null, 
                }
            });

            return response.data
        } catch (err: any) {
            return rejectWithValue(
                err.response?.data?.error || "failed to get vendor"
            );
        }
    }
);
export const getVendorById = createAsyncThunk(
    "vendor/getvendorbyid",
    async ({ vendor_id }: { vendor_id: string }, { rejectWithValue }) => {
        try {
            const userId = localStorage.getItem("userId");
            const response = await api.getEvents(`/api/v1/users/${userId}/vendor/${vendor_id}`);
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
            const userId = localStorage.getItem("userId");
            const response = await api.patchEvent(`/api/v1/users/${userId}/vendor/${vendor_id}/update?update_type=${type}`, data);
            return response.data
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || "failed to update vendor");
        }
    }
)
export const editContactPerson = createAsyncThunk(
    "vendor/editcontactperson",
    async ({ type, data, vendor_id, contact_id }: { type: string, data: {}, vendor_id: string, contact_id: string }, { rejectWithValue }) => {
        try {
            const userId = localStorage.getItem("userId");
            const response = await api.patchEvent(`/api/v1/users/${userId}/vendor/${vendor_id}/update?update_type=${type}&contact_id=${contact_id}`, data);
            return response.data
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || "failed to edit contact person");
        }
    }
)
export const addContact = createAsyncThunk(
    "vendor/addcontact",
    async ({ data, vendor_id }: { data: {}, vendor_id: string }, { rejectWithValue }) => {
        try {
            const userId = localStorage.getItem("userId");
            const response = await api.postEvents(`/api/v1/users/${userId}/vendor/${vendor_id}/contact_person`, data);
            return response.data
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || "failed to add contact person");
        }
    }
)
export const removeContactPerson = createAsyncThunk(
    "vendor/removecontact",
    async ({ contact_id, vendor_id }: { contact_id: string, vendor_id: string }, { rejectWithValue }) => {
        try {
            const userId = localStorage.getItem("userId");
            await api.deleteEvents(`/api/v1/users/${userId}/vendor/${vendor_id}/contact_person/${contact_id}/delete`);
            return contact_id
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || "failed to remove contactperson");
        }
    }
)

export const deleteVendor = createAsyncThunk(
    "vendor/deletevendor",
    async ({ vendor_id }: { vendor_id: string }, { rejectWithValue }) => {
        try {
            const userId = localStorage.getItem("userId");
            await api.deleteEvents(`/api/v1/users/${userId}/vendor/${vendor_id}/delete`);
            return vendor_id
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || "failed to delete vendor");
        }
    }
)
export const setPrimaryContact = createAsyncThunk(
    "vendor/primarycontact",
    async ({ contact_id, vendor_id, previous }: { contact_id: string, vendor_id: string, previous: number }, { rejectWithValue }) => {
        try {
            const userId = localStorage.getItem("userId");
            await api.patchEvent(`/api/v1/users/${userId}/vendor/${vendor_id}/contact_person/${contact_id}/update_primary`, {
                "is_primary": true
            });
            return { previous, contact_id }
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || "failed to set primary contact person  ");
        }
    }
)
export const updateStatus = createAsyncThunk(
    "vendor/updatestatus",
    async ({ vendor_id,data }: { vendor_id: string,data:{} }, { rejectWithValue }) => {
        try {
            const userId = localStorage.getItem("userId");
            const response =await api.patchEvent(`/api/v1/users/${userId}/vendor/${vendor_id}/update_status`, data);
            return response.data
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || "failed to set primary contact person  ");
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
                state.total = action.payload.response.total_count
                state.totalPages = action.payload.response.total_pages
            })
            .addCase(getVendors.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string || "Failed to fetch vendors"
            })
            .addCase(getVendorById.pending, (state) => {
                state.loadingvendor = true;
                state.vendorbyid = null;
                state.error = null;
            })
            .addCase(getVendorById.fulfilled, (state, action) => {
                state.loadingvendor = false;
                state.error = null;
                state.vendorbyid = action.payload.data
            })
            .addCase(getVendorById.rejected, (state, action) => {
                state.loadingvendor = false;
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
            .addCase(editContactPerson.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(editContactPerson.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.vendorbyid = action.payload.response.data
            })
            .addCase(editContactPerson.rejected, (state, action) => {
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
            .addCase(removeContactPerson.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(removeContactPerson.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                if (state.vendorbyid) {
                    state.vendorbyid.contactPersons = state.vendorbyid.contactPersons.filter((item) => item.id !== Number(action.payload))
                }
            })
            .addCase(removeContactPerson.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string || "failed to delete contact person"
            })
            .addCase(deleteVendor.pending, (state) => {

                state.error = null;
            })
            .addCase(deleteVendor.fulfilled, (state, action) => {

                state.error = null;
                state.vendor = state.vendor.filter((item) => item.id !== action.payload)
                state.total = Math.max(0, state.total - 1);
            })
            .addCase(deleteVendor.rejected, (state, action) => {

                state.error = action.payload as string || "failed to delete vendor"
            })
            .addCase(setPrimaryContact.pending, (state) => {
                state.loadingprimary = true;
                state.error = null;
            })
            .addCase(setPrimaryContact.fulfilled, (state, action) => {
                state.loadingprimary = false;
                state.error = null;

                const { contact_id, previous } = action.payload;

                if (state.vendorbyid) {
                    state.vendorbyid.contactPersons =
                        state.vendorbyid.contactPersons.map((item) => {
                            if (item.id === Number(contact_id)) {
                                return { ...item, isPrimary: true };
                            }

                            if (item.id === previous) {
                                return { ...item, isPrimary: false };
                            }

                            return item;
                        });
                }
            })
            .addCase(setPrimaryContact.rejected, (state, action) => {
                state.loadingprimary = false;
                state.error = action.payload as string || "failed to set primary contact person"
            })
            .addCase(updateStatus.pending,(state)=>{
                state.loading = true;
                state.error = null;
            })
            .addCase(updateStatus.fulfilled,(state,action)=>{
                state.loading = false;
                state.error = null;
                state.vendorbyid = action.payload.response.data
            })
            .addCase(updateStatus.rejected,(state,action)=>{
                state.loading = true;
                state.error = action.payload as string || "failed to update status" ;
            })


    }
})
export default vendorSlice.reducer;