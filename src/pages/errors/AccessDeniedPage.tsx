import { useNavigate } from "react-router-dom";
import { ShieldOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AccessDeniedPage() {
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
