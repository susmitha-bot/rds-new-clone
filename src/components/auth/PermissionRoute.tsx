import { Navigate, Outlet } from "react-router-dom";
import { usePermission, usePermissionsLoaded } from "@/hooks/use-permission";

interface PermissionRouteProps {
    permission: string;
    /** Where to redirect if access is denied. Defaults to /403. */
    redirectTo?: string;
}

/**
 * Route-level permission guard. Wraps a <Route> to redirect if the user
 * lacks the required permission. Must only be used inside an authed route.
 *
 * Usage in App.tsx:
 *   <Route element={<PermissionRoute permission="can list invoice" />}>
 *     <Route path="/invoices" element={<InvoicesPage />} />
 *   </Route>
 */
export function PermissionRoute({ permission, redirectTo = "/403" }: PermissionRouteProps) {
    const loaded = usePermissionsLoaded();
    const granted = usePermission(permission);

    // While permissions are loading (first-time API fetch), render nothing.
    // sessionStorage rehydration means this state is almost never visible on refresh.
    if (!loaded) return null;

    return granted ? <Outlet /> : <Navigate to={redirectTo} replace />;
}
