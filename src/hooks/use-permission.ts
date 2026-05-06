import { useAppSelector } from "@/store/hooks";

/**
 * Returns true if the current user has the given permission granted.
 * Permission names match exactly what's in the backend `permissions.name` column,
 * e.g. "can list invoice", "can create employee".
 *
 * This is a UX guard only — the backend middleware is the real enforcement layer.
 */
export function usePermission(permission: string): boolean {
    return useAppSelector((s) => s.auth.userPermissions[permission] === true);
}

/**
 * Returns true if the user has ALL of the given permissions.
 */
export function useAllPermissions(...permissions: string[]): boolean {
    return useAppSelector((s) =>
        permissions.every((p) => s.auth.userPermissions[p] === true)
    );
}

/**
 * Returns true if the user has ANY of the given permissions.
 */
export function useAnyPermission(...permissions: string[]): boolean {
    return useAppSelector((s) =>
        permissions.some((p) => s.auth.userPermissions[p] === true)
    );
}

/** Returns true if the user is an admin (access_control === "admin"). */
export function useIsAdmin(): boolean {
    return localStorage.getItem("access_control") !== "staff";
}

/** Returns true once the permissions have been loaded from the API. */
export function usePermissionsLoaded(): boolean {
    return useAppSelector((s) => s.auth.permissionsLoaded);
}
