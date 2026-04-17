import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/services/EventService";

interface SpecificationState {
    loading: boolean;
    error: string | null;
    specifications: any[];
}

const initialState: SpecificationState = {
    loading: false,
    error: null,
    specifications: [],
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
    async ({ id, payload }: { id: string | number, payload: { specification: string } }, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.patchEvent(`/api/v1/users/${userId}/purchase/spec/${id}/update`, payload);
            return response.data;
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
                const updatedField = action.payload?.data;
                const { specId, fieldId } = action.meta.arg;
                if (updatedField && specId) {
                    const spec = state.specifications.find((s: any) => s.id == specId);
                    if (spec && spec.custom_properties) {
                        const fieldIndex = spec.custom_properties.findIndex((f: any) => f.id == fieldId);
                        if (fieldIndex !== -1) {
                            spec.custom_properties[fieldIndex] = updatedField;
                        }
                    }
                }
            });
    }
});

export default specificationSlice.reducer;
