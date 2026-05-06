import { useEmployeePermission } from "@/hooks/use-permission";

interface PermissionGateProps {
    module: string;
    permissionKey: string;
    fallback?: React.ReactNode;
    children: React.ReactNode;
}

/**
 * Conditionally renders children based on the current user's module permission.
 *
 * Usage:
 *   <PermissionGate module="Invoice_Management" permissionKey="can_change_invoice">
 *     <Button>New Invoice</Button>
 *   </PermissionGate>
 *
 * This is a UX guard only. Backend middleware enforces the real access control.
 */
export function PermissionGate({ module, permissionKey, fallback = null, children }: PermissionGateProps) {
    const granted = useEmployeePermission(module, permissionKey);
    return granted ? <>{children}</> : <>{fallback}</>;
}
