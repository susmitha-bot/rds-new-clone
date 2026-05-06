import { useNavigate } from "react-router-dom"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { ChevronRight, Lock } from "lucide-react"
import { IconClipboardCheck, IconUser, IconCoins } from "@tabler/icons-react"
import { useAppSelector } from "@/store/hooks"
import { cn } from "@/lib/utils"

const SETTINGS_SECTIONS = [
    {
        label: "Procurement",
        items: [
            {
                icon: IconClipboardCheck,
                title: "PO Approval",
                description: "Configure multi-stage approval workflows for purchase orders.",
                href: "/settings/po-approval",
                module: "Purchase_Order_Management",
                permissionKey: "can_view_purchase_order",
            },
        ],
    },
    {
        label: "Users & Access",
        items: [
            {
                icon: IconUser,
                title: "Roles & Permissions",
                description: "Manage user roles and control access across the system.",
                href: "/role",
                module: "Role_Management",
                permissionKey: "can_view_role_and_permission",
            },
        ],
    },
    {
        label: "Finance",
        items: [
            {
                icon: IconCoins,
                title: "Currency Settings",
                description: "Set default currency and manage exchange rate preferences.",
                href: "/currency-settings",
                module: "Currency_Management",
                permissionKey: "can_view_currency",
            },
        ],
    },
]

export default function SettingsPage() {
    const navigate = useNavigate()
    const permissions = useAppSelector((s) => s.auth.permissions)
    const canAccess = (module: string, key: string) => permissions?.[module]?.[key] === true

    return (
        <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <span className="font-semibold text-foreground text-sm">Settings</span>
                </div>
            </header>

            <div className="flex flex-col gap-0 p-6 pb-0 max-w-350 mx-auto w-full h-[calc(100vh-3rem)] overflow-y-auto">
                {/* Page title */}
                <div className="shrink-0 border-b border-border pb-4 mb-6">
                    <h1 className="text-2xl font-bold tracking-tight text-primary">Settings</h1>
                    <p className="text-muted-foreground text-sm mt-0.5">
                        Manage system configuration, approval workflows, and access control.
                    </p>
                </div>

                {/* Grouped sections */}
                <div className="flex flex-col gap-6">
                    {SETTINGS_SECTIONS.map((section) => (
                        <div key={section.label}>
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 px-0.5">
                                {section.label}
                            </p>
                            <div className="flex flex-col gap-1.5">
                                {section.items.map((item) => {
                                    const Icon = item.icon
                                    const allowed = canAccess(item.module, item.permissionKey)
                                    return (
                                        <button
                                            key={item.href}
                                            onClick={() => allowed && navigate(item.href)}
                                            disabled={!allowed}
                                            className={cn(
                                                "group flex items-center gap-4 w-full px-4 py-3.5 border rounded-xl shadow-sm transition-all text-left",
                                                allowed
                                                    ? "bg-white border-slate-100 hover:shadow-md hover:border-primary/20 cursor-pointer"
                                                    : "bg-slate-50 border-slate-100 cursor-not-allowed opacity-60"
                                            )}
                                        >
                                            <div className={cn(
                                                "h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                                                allowed ? "bg-primary/5 group-hover:bg-primary/10" : "bg-slate-100"
                                            )}>
                                                <Icon className={cn("h-4 w-4", allowed ? "text-primary" : "text-slate-400")} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className={cn("text-sm font-bold", allowed ? "text-slate-900" : "text-slate-400")}>{item.title}</p>
                                                <p className="text-[11px] text-muted-foreground mt-0.5">{item.description}</p>
                                            </div>
                                            {allowed
                                                ? <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                                                : <Lock className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                                            }
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </SidebarInset>
    )
}
