import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/services/EventService";

interface SpecificationState {
    loading: boolean;
    error: string | null;
    specifications: any[];
    assetTypes: { id: number | string; name: string; shortKey: string }[];
}

const initialState: SpecificationState = {
    loading: false,
    error: null,
    specifications: [],
    assetTypes: [],
};

const getUserId = () => {
    const id = localStorage.getItem("userId");
    return id ? Number(id) : 1;
};

export const getSpecifications = createAsyncThunk(
    "specification/getList",
    async (_, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.getEvents(`/api/v1/users/${userId}/purchase/spec`);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to get specifications");
        }
    }
);

export const createSpecification = createAsyncThunk(
    "specification/create",
    async (payload: { specification: string }, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.postEvents(`/api/v1/users/${userId}/purchase/spec`, payload);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to create specification");
        }
    }
);

export const updateSpecification = createAsyncThunk(
    "specification/update",
    async ({ id, payload }: {
        id: string | number;
        payload: {
            specification: string;
            custom_properties?: {
                field_title: string;
                field_type: string;
                is_mandatory: boolean;
                field_select?: { options: string; name: string }[];
            }[];
        }
    }, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.patchEvent(`/api/v1/users/${userId}/purchase/spec/${id}/update`, payload);
            return { id, data: response.data };
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to update specification");
        }
    }
);

export const createCustomField = createAsyncThunk(
    "specification/createCustomField",
    async ({ specId, payload }: { specId: string | number, payload: any }, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.postEvents(`/api/v1/users/${userId}/purchase/spec/${specId}/customs`, payload);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to create custom field");
        }
    }
);

export const getCustomFields = createAsyncThunk(
    "specification/getCustomFields",
    async (specId: string | number, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.getEvents(`/api/v1/users/${userId}/purchase/spec/${specId}/customs`);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to get custom fields");
        }
    }
);

export const updateCustomFieldOption = createAsyncThunk(
    "specification/updateCustomFieldOption",
    async ({ specId, fieldId, payload }: { specId: string | number, fieldId: string | number, payload: any }, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.patchEvent(`/api/v1/users/${userId}/purchase/spec/${specId}/customs/${fieldId}/option`, payload);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to update custom field option");
        }
    }
);

export const deleteCustomField = createAsyncThunk(
    "specification/deleteCustomField",
    async ({ specId, fieldId }: { specId: string | number, fieldId: string | number }, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            await api.deleteEvents(`/api/v1/users/${userId}/purchase/spec/${specId}/customs/${fieldId}`);
            return { specId, fieldId };
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to delete custom field");
        }
    }
);

export const deleteSpecification = createAsyncThunk(
    "specification/delete",
    async (id: number | string, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            await api.deleteEvents(`/api/v1/users/${userId}/purchase/spec/${id}`);
            return id;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to delete specification");
        }
    }
);

export const fetchAssetTypes = createAsyncThunk(
    "specification/fetchAssetTypes",
    async (_, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.getEvents(`/api/v1/users/${userId}/purchase/asset-type`);
            return response.data.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to fetch asset types");
        }
    }
);

export const createAssetType = createAsyncThunk(
    "specification/createAssetType",
    async (payload: { name: string; shortKey: string }, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.postEvents(`/api/v1/users/${userId}/purchase/asset-type`, {
                name: payload.name,
                short_key: payload.shortKey
            });
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to create asset type");
        }
    }
);

export const deleteAssetType = createAsyncThunk(
    "specification/deleteAssetType",
    async (id: number | string, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            await api.deleteEvents(`/api/v1/users/${userId}/purchase/asset-type/${id}/delete`);
            return id;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to delete asset type");
        }
    }
);

const specificationSlice = createSlice({
    name: "specification",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getSpecifications.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getSpecifications.fulfilled, (state, action) => {
                state.loading = false;
                state.specifications = action.payload?.data || [];
            })
            .addCase(getSpecifications.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(updateSpecification.fulfilled, (state, action) => {
                const { id, data } = action.payload;
                const index = state.specifications.findIndex((s: any) => s.id == id);
                if (index !== -1 && data?.data?.custom_properties) {
                    state.specifications[index].custom_properties = data.data.custom_properties;
                }
            })
            .addCase(createSpecification.fulfilled, (state, action) => {
                const newSpec = action.payload?.data;
                if (newSpec) {
                    state.specifications.push({ ...newSpec, custom_properties: [] });
                }
            })
            .addCase(createCustomField.fulfilled, (state, action) => {
                const newField = action.payload?.data;
                if (newField && action.meta.arg.specId) {
                    const spec = state.specifications.find((s: any) => s.id == action.meta.arg.specId);
                    if (spec) {
                        if (!spec.custom_properties) {
                            spec.custom_properties = [];
                        }
                        spec.custom_properties.push(newField);
                    }
                }
            })
            .addCase(updateCustomFieldOption.fulfilled, (state, action) => {
                const updatedOptions = action.payload?.data;
                const { specId, fieldId } = action.meta.arg;
                if (specId) {
                    const spec = state.specifications.find((s: any) => s.id == specId);
                    if (spec && spec.custom_properties) {
                        const field = spec.custom_properties.find((f: any) => f.id == fieldId);
                        // Only update field_select (options); preserve field_title and other metadata
                        if (field && updatedOptions) {
                            field.field_select = Array.isArray(updatedOptions) ? updatedOptions : updatedOptions.field_select;
                        }
                    }
                }
            })
            .addCase(deleteCustomField.fulfilled, (state, action) => {
                const { specId, fieldId } = action.payload;
                const spec = state.specifications.find((s: any) => s.id == specId);
                if (spec && spec.custom_properties) {
                    spec.custom_properties = spec.custom_properties.filter((f: any) => f.id != fieldId);
                }
            })
            .addCase(deleteSpecification.fulfilled, (state, action) => {
                state.specifications = state.specifications.filter(s => s.id != action.payload);
            })
            .addCase(fetchAssetTypes.fulfilled, (state, action) => {
                state.assetTypes = action.payload || [];
            })
            .addCase(createAssetType.fulfilled, (state, action) => {
                const newType = action.payload?.data;
                if (newType) {
                    state.assetTypes.push(newType);
                }
            })
            .addCase(deleteAssetType.fulfilled, (state, action) => {
                state.assetTypes = state.assetTypes.filter(t => t.id != action.payload);
            });
    }
});

export default specificationSlice.reducer;
