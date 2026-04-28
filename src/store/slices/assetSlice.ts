import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/services/EventService";

interface AssetState {
    loading: boolean;
    error: string | null;
    nextAssetId: string | null;
    nextAssetIdLoading: boolean;
    assetList: any[];
    assetListLoading: boolean;
    assetPagination: { total: number; totalPages: number; page?: number };
    assetFilterOptions: Record<string, string[]>;
    filterOptionsLoading: boolean;
    distribution: {
        total_inventory: number;
        active_distribution: number;
        damaged_stock: number;
        available_stock: number;
        distribution_registry: {
            employee_id: number;
            employee_number: string;
            employee_name: string;
            employee_role: string;
            quantity_assigned: number | null;
        }[];
    } | null;
    distributionLoading: boolean;
    distributionSaving: boolean;
    currentAsset: any | null;
    currentAssetLoading: boolean;
    updating: boolean;
}

const initialState: AssetState = {
    loading: false,
    error: null,
    nextAssetId: null,
    nextAssetIdLoading: false,
    assetList: [],
    assetListLoading: false,
    assetPagination: { total: 0, totalPages: 1 },
    assetFilterOptions: {},
    filterOptionsLoading: false,
    distribution: null,
    distributionLoading: false,
    distributionSaving: false,
    currentAsset: null,
    currentAssetLoading: false,
    updating: false,
};

const getUserId = () => {
    const id = localStorage.getItem("userId");
    return id ? Number(id) : 1;
};

const buildFilterValue = (values: string[]) =>
    `%5B${values.map(v => encodeURIComponent(v)).join(",")}%5D`;

export const createAsset = createAsyncThunk(
    "asset/create",
    async (payload: {
        specification_id: number | string;
        asset_type_id: number | string;
        company_id: string;
        no_of_items: number;
        assigned_to: number | null;
        price_per_quantity: number;
        vendor_id: string;
        description?: string;
        specification_values: { custom_specification_id: number; field_value: string }[];
    }, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.postEvents(`/api/v1/users/${userId}/asset`, payload);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to create asset");
        }
    }
);

export const fetchNextAssetId = createAsyncThunk(
    "asset/fetchNextId",
    async (assetTypeId: number | string, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.getEvents(`/api/v1/users/${userId}/asset/next-id?asset_type_id=${assetTypeId}`);
            return response.data.response.next_id as string;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to fetch next asset ID");
        }
    }
);

export const fetchAssetList = createAsyncThunk(
    "asset/fetchList",
    async (params: {
        specId: number | string;
        page?: number;
        limit?: number;
        search?: string;
        filters?: { id: string; value: string[] }[];
    }, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const parts: string[] = [];
            if (params.page) parts.push(`page=${params.page}`);
            if (params.limit) parts.push(`limit=${params.limit}`);
            if (params.search) parts.push(`search=${encodeURIComponent(params.search)}`);
            if (params.filters && params.filters.length > 0) {
                params.filters.forEach(f => {
                    if (!f.value || f.value.length === 0) return;
                    const key = f.id === "assignee" ? "assignee" : `cf_${f.id}`;
                    parts.push(`${key}=${buildFilterValue(f.value)}`);
                });
            }
            const qs = parts.length ? `?${parts.join("&")}` : "";
            const response = await api.getEvents(`/api/v1/users/${userId}/asset/spec/${params.specId}${qs}`);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to fetch assets");
        }
    }
);

export const fetchAssetFilterOptions = createAsyncThunk(
    "asset/fetchFilterOptions",
    async ({ specId, category }: { specId: number | string; category: string }, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.getEvents(
                `/api/v1/users/${userId}/asset/spec/${specId}/filter?category=${encodeURIComponent(category)}`
            );
            return { category, options: (response.data.data || []) as string[] };
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to fetch filter options");
        }
    }
);

export const fetchAssetDistribution = createAsyncThunk(
    "asset/fetchDistribution",
    async (assetId: string, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.getEvents(`/api/v1/users/${userId}/asset/${assetId}/distribution`);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to fetch distribution");
        }
    }
);

export const saveAssetDistribution = createAsyncThunk(
    "asset/saveDistribution",
    async ({ assetId, payload }: {
        assetId: string;
        payload: { damaged_stock: number; distributions: { employee_id: number; quantity_assigned: number }[] }
    }, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.patchEvent(`/api/v1/users/${userId}/asset/${assetId}/distribution`, payload);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to save distribution");
        }
    }
);

export const deleteAsset = createAsyncThunk(
    "asset/delete",
    async (assetId: string, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            await api.deleteEvents(`/api/v1/users/${userId}/asset/${assetId}/delete`);
            return assetId;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to delete asset");
        }
    }
);

export const fetchAssetById = createAsyncThunk(
    "asset/fetchById",
    async (assetId: string, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.getEvents(`/api/v1/users/${userId}/asset/${assetId}`);
            return response.data?.data || response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to fetch asset");
        }
    }
);

export const updateAsset = createAsyncThunk(
    "asset/update",
    async ({ assetId, payload }: {
        assetId: string;
        payload: {
            assigned_to: number | null;
            vendor_id: string;
            company_id: string;
            description?: string;
            specification_values: { id?: number; custom_specification_id: number; field_value: string }[];
        }
    }, { rejectWithValue }) => {
        try {
            const userId = getUserId();
            const response = await api.patchEvent(`/api/v1/users/${userId}/asset/${assetId}/update`, payload);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || err.message || "Failed to update asset");
        }
    }
);

const assetSlice = createSlice({
    name: "asset",
    initialState,
    reducers: {
        clearAssetFilterOptions(state) {
            state.assetFilterOptions = {};
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(createAsset.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createAsset.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(createAsset.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(fetchNextAssetId.pending, (state) => {
                state.nextAssetIdLoading = true;
                state.nextAssetId = null;
            })
            .addCase(fetchNextAssetId.fulfilled, (state, action) => {
                state.nextAssetIdLoading = false;
                state.nextAssetId = action.payload;
            })
            .addCase(fetchNextAssetId.rejected, (state) => {
                state.nextAssetIdLoading = false;
                state.nextAssetId = null;
            })
            .addCase(fetchAssetList.pending, (state) => {
                state.assetListLoading = true;
            })
            .addCase(fetchAssetList.fulfilled, (state, action) => {
                state.assetListLoading = false;
                const payload = action.payload;
                const list = payload?.data || payload?.assets || [];
                state.assetList = list;
                state.assetPagination = {
                    total: payload?.total || payload?.total_assets || 0,
                    totalPages: payload?.total_pages || 1,
                    page: payload?.page,
                };
            })
            .addCase(fetchAssetList.rejected, (state) => {
                state.assetListLoading = false;
                state.assetList = [];
            })
            .addCase(fetchAssetFilterOptions.pending, (state) => {
                state.filterOptionsLoading = true;
            })
            .addCase(fetchAssetFilterOptions.fulfilled, (state, action) => {
                state.filterOptionsLoading = false;
                state.assetFilterOptions[action.payload.category] = action.payload.options;
            })
            .addCase(fetchAssetFilterOptions.rejected, (state) => {
                state.filterOptionsLoading = false;
            })
            .addCase(fetchAssetDistribution.pending, (state) => {
                state.distributionLoading = true;
            })
            .addCase(fetchAssetDistribution.fulfilled, (state, action) => {
                state.distributionLoading = false;
                state.distribution = action.payload?.data || null;
            })
            .addCase(fetchAssetDistribution.rejected, (state) => {
                state.distributionLoading = false;
                state.distribution = null;
            })
            .addCase(saveAssetDistribution.pending, (state) => {
                state.distributionSaving = true;
            })
            .addCase(saveAssetDistribution.fulfilled, (state) => {
                state.distributionSaving = false;
            })
            .addCase(saveAssetDistribution.rejected, (state) => {
                state.distributionSaving = false;
            })
            .addCase(deleteAsset.fulfilled, (state, action) => {
                state.assetList = state.assetList.filter((a: any) => a.id !== action.payload);
            })
            .addCase(fetchAssetById.pending, (state) => {
                state.currentAssetLoading = true;
                state.currentAsset = null;
            })
            .addCase(fetchAssetById.fulfilled, (state, action) => {
                state.currentAssetLoading = false;
                state.currentAsset = action.payload;
            })
            .addCase(fetchAssetById.rejected, (state) => {
                state.currentAssetLoading = false;
                state.currentAsset = null;
            })
            .addCase(updateAsset.pending, (state) => {
                state.updating = true;
            })
            .addCase(updateAsset.fulfilled, (state, action) => {
                state.updating = false;
                const updated = action.payload?.data;
                if (updated) {
                    const idx = state.assetList.findIndex((a: any) => a.id === updated.id);
                    if (idx !== -1) state.assetList[idx] = updated;
                    state.currentAsset = updated;
                }
            })
            .addCase(updateAsset.rejected, (state) => {
                state.updating = false;
            });
    }
});

export const { clearAssetFilterOptions } = assetSlice.actions;
export default assetSlice.reducer;
