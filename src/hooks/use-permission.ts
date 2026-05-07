import { useAppSelector } from "@/store/hooks";

/**
 * Returns true if the user has the given permission within a module.
 *
 * module     — top-level key from the by-employee API, e.g. "Invoice_Management"
 * permissionKey — the specific flag, e.g. "can_view_invoice"
 */
export function useEmployeePermission(module: string, permissionKey: string): boolean {
    return useAppSelector(
        (s) => s.auth.permissions?.[module]?.[permissionKey] === true
    );
}

/** Returns true once the permissions have been fetched (or rehydrated from sessionStorage). */
export function usePermissionsLoaded(): boolean {
    return useAppSelector((s) => s.auth.permissionsLoaded);
}

/** Returns true if the user is an admin (access_control !== "staff"). */
export function useIsAdmin(): boolean {
    return localStorage.getItem("access_control") !== "staff";
}
