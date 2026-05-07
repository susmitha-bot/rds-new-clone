import { Outlet } from "react-router-dom";
import { usePermissionsLoaded } from "@/hooks/use-permission";
import { useAppSelector } from "@/store/hooks";
import { ShieldOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface PermissionCheck {
    module: string;
    permissionKey: string;
}

interface PermissionRouteProps {
    module?: string;
    permissionKey?: string;
    /** Grant access if ANY of these module+key pairs is true (OR logic). */
    anyOf?: PermissionCheck[];
}

function NoPermissionPage() {
    const navigate = useNavigate();
    return (
        <div className="flex h-screen w-full flex-col items-center justify-center gap-6 bg-slate-50">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-rose-50 border border-rose-100">
                <ShieldOff className="h-9 w-9 text-rose-400" />
            </div>
            <div className="text-center">
                <h1 className="text-2xl font-bold text-slate-900">Access Denied</h1>
                <p className="mt-2 text-sm text-slate-500 max-w-xs">
                    You don't have permission to view this page. Contact your administrator to request access.
                </p>
            </div>
            <Button variant="outline" onClick={() => navigate(-1)}>
                Go Back
            </Button>
        </div>
    );
}

/**
 * Route-level permission guard using the module-based permission system.
 *
 * Single check:  <PermissionRoute module="Invoice_Management" permissionKey="can_view_invoice" />
 * OR check:      <PermissionRoute anyOf={[{ module: "Role_Management", permissionKey: "can_view_role_and_permission" }, ...]} />
 */
export function PermissionRoute({ module, permissionKey, anyOf }: PermissionRouteProps) {
    const loaded = usePermissionsLoaded();
    const permissions = useAppSelector((s) => s.auth.permissions);

    if (!loaded) {
        return (
            <div className="flex items-center justify-center h-screen w-full">
                <div className="flex flex-col items-center gap-3">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800" />
                    <p className="text-sm text-slate-500">Loading…</p>
                </div>
            </div>
        );
    }

    let granted: boolean;
    if (anyOf && anyOf.length > 0) {
        granted = anyOf.some((c) => permissions?.[c.module]?.[c.permissionKey] === true);
    } else {
        granted = permissions?.[module!]?.[permissionKey!] === true;
    }

    return granted ? <Outlet /> : <NoPermissionPage />;
}
