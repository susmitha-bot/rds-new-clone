import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/services/EventService";
import type { Employee } from "@/pages/employees/employee-types";

// userPermissions is a flat map of permission name → granted (true/false).
// Stored in sessionStorage so it survives page refreshes within a browser session
// but is re-fetched on a new session, preventing stale permission caches.
export type UserPermissions = Record<string, boolean>;

function decodeRoleIdFromToken(token: string): number | null {
    try {
        const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
        return payload.role_id ?? null;
    } catch {
        return null;
    }
}

function loadPermissionsFromSession(): UserPermissions {
    try {
        const stored = sessionStorage.getItem("userPermissions");
        if (stored) return JSON.parse(stored);
    } catch { /* ignore parse errors */ }
    return {};
}

interface AuthState {
    user: Employee | null;
    token: string | null;
    loading: boolean;
    error: string | null;
    userPermissions: UserPermissions;
    permissionsLoaded: boolean;
    permissionsLoading: boolean;
    permissionsFetchFailed: boolean;
}

const initialState: AuthState = {
    user: null,
    token: localStorage.getItem("token"),
    loading: false,
    error: null,
    // Rehydrate from sessionStorage so page refreshes don't flash a 403
    userPermissions: loadPermissionsFromSession(),
    permissionsLoaded: !!sessionStorage.getItem("userPermissions"),
    permissionsLoading: false,
    permissionsFetchFailed: false,
};

export const fetchUserPermissions = createAsyncThunk(
    "auth/fetchUserPermissions",
    async (_, { rejectWithValue }) => {
        try {
            const userId = localStorage.getItem("userId");
            const token = localStorage.getItem("token");
            if (!userId || !token) return rejectWithValue("Not authenticated");

            const roleId = decodeRoleIdFromToken(token);
            if (!roleId) return rejectWithValue("Could not read role from token");

            const response = await api.getEvents(
                `/api/v1/users/${userId}/permissions?role_id=${roleId}`
            );
            const rawData = response.data?.data;
            let items: any[] = [];
            if (Array.isArray(rawData)) {
                items = rawData;
            } else if (rawData && typeof rawData === "object") {
                items = (Object.values(rawData) as any[][]).flat();
            }

            const permissions: UserPermissions = {};
            for (const entry of items) {
                const name: string = entry.permissions?.name ?? entry.name ?? "";
                const granted: boolean = entry.permission ?? false;
                if (name) permissions[name] = granted;
            }

            sessionStorage.setItem("userPermissions", JSON.stringify(permissions));
            return permissions;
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
            } catch {
                // keep default
            }

            localStorage.setItem("token", token);
            localStorage.setItem("userId", String(result.id));
            localStorage.setItem("userName", result.name || "");
            localStorage.setItem("userEmail", payload.email);
            localStorage.setItem("userRole", role);
            localStorage.setItem("isLoggedIn", "true");
            localStorage.setItem("access_control", access_control);

            // Fetch full profile and permissions after login
            dispatch(fetchCurrentUser(String(result.id)));
            dispatch(fetchUserPermissions());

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
                ) as Partial<Employee>
                state.user = { ...state.user, ...clean }
            }
        },
        logout(state) {
            state.user = null;
            state.token = null;
            state.error = null;
            state.userPermissions = {};
            state.permissionsLoaded = false;
            state.permissionsFetchFailed = false;
            localStorage.removeItem("token");
            localStorage.removeItem("userId");
            localStorage.removeItem("userName");
            localStorage.removeItem("userEmail");
            localStorage.removeItem("userRole");
            localStorage.removeItem("isLoggedIn");
            localStorage.removeItem("access_control");
            sessionStorage.removeItem("userPermissions");
        },
        // Allows App.tsx to reset the failed state and trigger a fresh fetch
        // (e.g. after window focus — admin may have granted permissions in another tab)
        retryPermissions(state) {
            state.permissionsLoaded = false;
            state.permissionsFetchFailed = false;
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
            // Fetch user permissions
            .addCase(fetchUserPermissions.pending, (state) => {
                state.permissionsLoading = true;
                state.permissionsFetchFailed = false;
            })
            .addCase(fetchUserPermissions.fulfilled, (state, action) => {
                state.permissionsLoading = false;
                state.userPermissions = action.payload;
                state.permissionsLoaded = true;
                state.permissionsFetchFailed = false;
            })
            .addCase(fetchUserPermissions.rejected, (state) => {
                state.permissionsLoading = false;
                // Mark as loaded so the app doesn't hang, but flag the failure
                // so the UI can prompt the user to reload after an admin grants access.
                state.permissionsLoaded = true;
                state.permissionsFetchFailed = true;
            });
    },
});

export const { logout, updateAuthUser, retryPermissions } = authSlice.actions;
export default authSlice.reducer;
