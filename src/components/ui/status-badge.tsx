export type ValidStatus =
    | "Paid"
    | "Pending"
    | "Overdue"
    | "Approved"
    | "Partially Paid"
    | "Rejected"
    | "Issued"
    | "Waiting for Approval"
    | "Processing"
    | "Delivered"
    | "Active"
    | "In Active"
    | "Completed"
    | "Archived"
    | string;

export const StatusBadge = ({ status }: { status: ValidStatus }) => {
    // Styles match InvoiceTable exact appearance with fallbacks for unknown statuses, but using original colors
    const styles: Record<string, string> = {
        // Invoices
        "Paid": "bg-emerald-50 text-emerald-500 font-medium border-emerald-200 rounded-xl",
        "Partially Paid": "bg-blue-50 text-blue-500 font-medium border-blue-200 rounded-xl",
        "Pending": "bg-blue-50 text-blue-500 border-blue-200 font-medium rounded-xl",
        "Overdue": "bg-rose-50 text-rose-500 border-rose-200 font-medium rounded-xl",

        // Purchase Orders (Original Colors: #79BDB8, amber, red, violet)
        "Approved": "bg-[#79BDB8]/10 text-[#79BDB8] border-[#79BDB8]/30 font-medium rounded-xl",
        "Waiting for Approval": "bg-amber-50 text-amber-500 border-amber-200 font-medium rounded-xl",
        "Rejected": "bg-red-50 text-red-500 border-red-200 font-medium rounded-xl",
        "Purchased": "bg-violet-50 text-violet-500 border-violet-200 font-medium rounded-xl",

        // Assets (Original Colors: emerald, #7a9cbc, amber, red)
        "Available": "bg-emerald-50 text-emerald-500 border-emerald-200 font-medium rounded-xl",
        "In Use": "bg-[#7a9cbc]/10 text-[#7a9cbc] border-[#7a9cbc]/30 font-medium rounded-xl",
        "Maintenance": "bg-amber-50 text-amber-500 border-amber-200 font-medium rounded-xl",
        "Retired": "bg-red-50 text-red-500 border-red-200 font-medium rounded-xl",
        "Expired": "bg-red-50 text-red-500 border-red-200 font-medium rounded-xl",

        // Others
        "Issued": "bg-blue-50 text-blue-500 border-blue-200 font-medium rounded-xl",
        "Processing": "bg-purple-50 text-purple-500 border-purple-200 font-medium rounded-xl",
        "Delivered": "bg-emerald-50 text-emerald-500 border-emerald-200 font-medium rounded-xl",
        "Active": "bg-emerald-50 text-emerald-500 border-emerald-200 font-medium rounded-xl",
        "In Active": "bg-rose-50 text-rose-500 border-rose-200 font-medium rounded-xl",
        "Completed": "bg-emerald-50 text-emerald-500 font-medium border-emerald-200 rounded-xl",
        "Archived": "bg-slate-50 text-slate-500 border-slate-200 font-medium rounded-xl",
    };

    const currentStyle = styles[status] || "bg-slate-50 text-slate-500 border-slate-200 font-medium rounded-xl";

    return (
        <div
            className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold border uppercase tracking-wide ${currentStyle}`}
        >
            {status}
        </div>
    );
};
