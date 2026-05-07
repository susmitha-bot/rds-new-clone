import { api } from "@/services/EventService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface Employee {
    id: number;
    name: string;
    role: string;
    profile_pic: string;
}

export interface ActivityLog {
    id: number;
    user_id: number;
    action: string;
    module: string;
    resource_id: string;
    resource_name: string;
    description: string;
    created_at: string;
    employee: Employee;
}

interface ActivityState {
    logs: ActivityLog[];
    totalPages: number;
    totalCount: number;
    isInitialLoading: boolean;
    error: string | null;
}

const initialState: ActivityState = {
    logs: [],
    totalPages: 1,
    totalCount: 0,
    isInitialLoading: true,
    error: null,
};

export interface FetchActivityParams {
    page: number;
    limit: number;
    search?: string;
}

export const fetchActivityLogs = createAsyncThunk(
    "activity/fetchList",
    async (params: FetchActivityParams, { rejectWithValue }) => {
        try {
            const { page, limit, search } = params;
            const query = new URLSearchParams({
                page: String(page),
                limit: String(limit),
                ...(search ? { search } : {}),
            });
            const response = await api.getEvents(`/api/v1/activity-logs?${query}`);
            return response.data.response as {
                page: number;
                limit: number;
                total_pages: number;
                total_count: number;
                data: ActivityLog[];
            };
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error);
        }
    }
);

const activitySlice = createSlice({
    name: "activity",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchActivityLogs.pending, (state) => {
                state.isInitialLoading = true;
                state.error = null;
            })
            .addCase(fetchActivityLogs.fulfilled, (state, action) => {
                state.isInitialLoading = false;
                state.logs = action.payload.data || [];
                state.totalPages = action.payload.total_pages;
                state.totalCount = action.payload.total_count;
            })
            .addCase(fetchActivityLogs.rejected, (state, action) => {
                state.isInitialLoading = false;
                state.error = action.payload as string;
            });
    },
});

export default activitySlice.reducer;
