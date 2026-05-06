import { usePermission, useAnyPermission, useAllPermissions } from "@/hooks/use-permission";

interface PermissionGateProps {
    /** Single permission name — renders children only if granted. */
    permission?: string;
    /** Require ALL of these permissions. */
    allOf?: string[];
    /** Require ANY of these permissions. */
    anyOf?: string[];
    /** What to render when the permission check fails. Defaults to null (render nothing). */
    fallback?: React.ReactNode;
    children: React.ReactNode;
}

/**
 * Conditionally renders children based on the current user's permissions.
 *
 * Usage:
 *   <PermissionGate permission="can create invoice">
 *     <Button>New Invoice</Button>
 *   </PermissionGate>
 *
 *   <PermissionGate permission="can delete employee" fallback={<Button disabled>Delete</Button>}>
 *     <Button>Delete</Button>
 *   </PermissionGate>
 *
 * This is a UX guard only. Backend middleware enforces the real access control.
 */
export function PermissionGate({ permission, allOf, anyOf, fallback = null, children }: PermissionGateProps) {
    const single = usePermission(permission ?? "");
    const all = useAllPermissions(...(allOf ?? []));
    const any = useAnyPermission(...(anyOf ?? []));

    let granted = true;
    if (permission !== undefined) granted = granted && single;
    if (allOf !== undefined && allOf.length > 0) granted = granted && all;
    if (anyOf !== undefined && anyOf.length > 0) granted = granted && any;

    return granted ? <>{children}</> : <>{fallback}</>;
}
