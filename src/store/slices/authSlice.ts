import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/services/EventService";
import type { Employee } from "@/pages/employees/employee-types";

// Module-based permission map from /permissions/by-employee.
// Structure: { "Invoice_Management": { "can_view_invoice": true }, ... }
export type EmployeePermissions = Record<string, Record<string, boolean>>;

function loadPermissionsFromSession(): EmployeePermissions {
    try {
        const stored = sessionStorage.getItem("employeePermissions");
        if (stored) return JSON.parse(stored);
    } catch { /* ignore */ }
    return {};
}

interface AuthState {
    user: Employee | null;
    token: string | null;
    loading: boolean;
    error: string | null;
    permissions: EmployeePermissions;
    permissionsLoaded: boolean;
    permissionsLoading: boolean;
    permissionsFailed: boolean;
}

const initialState: AuthState = {
    user: null,
    token: localStorage.getItem("token"),
    loading: false,
    error: null,
    permissions: loadPermissionsFromSession(),
    permissionsLoaded: !!sessionStorage.getItem("employeePermissions"),
    permissionsLoading: false,
    permissionsFailed: false,
};

export const fetchEmployeePermissions = createAsyncThunk(
    "auth/fetchEmployeePermissions",
    async (_, { rejectWithValue }) => {
        try {
            const userId = localStorage.getItem("userId");
            const token = localStorage.getItem("token");
            if (!userId || !token) return rejectWithValue("Not authenticated");

            const response = await api.getEvents(
                `/api/v1/users/${userId}/permissions/by-employee`
            );
            const data = (response.data?.data ?? {}) as EmployeePermissions;
            sessionStorage.setItem("employeePermissions", JSON.stringify(data));
            return data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || "Failed to fetch permissions");
        }
    }
);

export const loginUser = createAsyncThunk(
    "auth/login",
    async (payload: { email: string; password: string }, { dispatch, rejectWithValue }) => {
        try {
            const response = await api.postEvents("/api/v1/auth/login", payload);
            const result = response.data.response;
            const token: string = result.token;
            const access_control: string = result.access_control || "admin";

            let role = "admin";
            try {
                const jwtPayload = JSON.parse(
                    atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
                );
                role = jwtPayload.role || "admin";
            } catch { /* keep default */ }

            localStorage.setItem("token", token);
            localStorage.setItem("userId", String(result.id));
            localStorage.setItem("userName", result.name || "");
            localStorage.setItem("userEmail", payload.email);
            localStorage.setItem("userRole", role);
            localStorage.setItem("isLoggedIn", "true");
            localStorage.setItem("access_control", access_control);

            dispatch(fetchCurrentUser(String(result.id)));
            dispatch(fetchEmployeePermissions());

            return { token, id: result.id, name: result.name, access_control };
        } catch (err: any) {
            return rejectWithValue(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Invalid credentials"
            );
        }
    }
);

export const forgotPassword = createAsyncThunk(
    "auth/forgotPassword",
    async (email: string, { rejectWithValue }) => {
        try {
            const response = await api.postEvents("/api/v1/auth/forgot-password", { email });
            return response.data.response?.message || "Reset link sent";
        } catch (err: any) {
            return rejectWithValue(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Failed to send reset link"
            );
        }
    }
);

export const resetPassword = createAsyncThunk(
    "auth/resetPassword",
    async (
        payload: { token: string; password: string; confirm_password: string },
        { rejectWithValue }
    ) => {
        try {
            const { token, ...body } = payload;
            const response = await api.postEvents(
                `/api/v1/auth/reset-password?token=${token}`,
                body
            );
            return response.data.response?.message || "Password reset successfully";
        } catch (err: any) {
            return rejectWithValue(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Failed to reset password"
            );
        }
    }
);

export const fetchCurrentUser = createAsyncThunk(
    "auth/fetchCurrentUser",
    async (id: string, { rejectWithValue }) => {
        try {
            const userId = localStorage.getItem("userId");
            const accessControl = localStorage.getItem("access_control");
            const url = accessControl === "staff"
                ? `/api/v1/staff/${userId}/employee/profile`
                : `/api/v1/users/${userId}/employee/${id}`;
            const response = await api.getEvents(url);
            return response.data.data as Employee;
        } catch (err: any) {
            return rejectWithValue(
                err?.response?.data?.error || "Failed to fetch user profile"
            );
        }
    }
);

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        updateAuthUser(state, action: { payload: Partial<Employee> }) {
            if (state.user) {
                const clean = Object.fromEntries(
                    Object.entries(action.payload).filter(([, v]) => v !== undefined)
                ) as Partial<Employee>;
                state.user = { ...state.user, ...clean };
            }
        },
        logout(state) {
            state.user = null;
            state.token = null;
            state.error = null;
            state.permissions = {};
            state.permissionsLoaded = false;
            state.permissionsFailed = false;
            localStorage.removeItem("token");
            localStorage.removeItem("userId");
            localStorage.removeItem("userName");
            localStorage.removeItem("userEmail");
            localStorage.removeItem("userRole");
            localStorage.removeItem("isLoggedIn");
            localStorage.removeItem("access_control");
            sessionStorage.removeItem("employeePermissions");
        },
    },
    extraReducers: (builder) => {
        builder
            // Login
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                state.token = action.payload.token;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Forgot password
            .addCase(forgotPassword.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(forgotPassword.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(forgotPassword.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Reset password
            .addCase(resetPassword.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(resetPassword.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(resetPassword.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Fetch current user
            .addCase(fetchCurrentUser.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchCurrentUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
            })
            .addCase(fetchCurrentUser.rejected, (state) => {
                state.loading = false;
            })
            // Fetch employee permissions
            .addCase(fetchEmployeePermissions.pending, (state) => {
                state.permissionsLoading = true;
                state.permissionsFailed = false;
            })
            .addCase(fetchEmployeePermissions.fulfilled, (state, action) => {
                state.permissionsLoading = false;
                state.permissions = action.payload;
                state.permissionsLoaded = true;
                state.permissionsFailed = false;
            })
            .addCase(fetchEmployeePermissions.rejected, (state) => {
                state.permissionsLoading = false;
                state.permissionsLoaded = true;
                state.permissionsFailed = true;
            });
    },
});

export const { logout, updateAuthUser } = authSlice.actions;
export default authSlice.reducer;
