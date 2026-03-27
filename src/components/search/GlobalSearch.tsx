"use client"
import * as React from "react"
import { cn } from "@/lib/utils"
import { IconSearch } from "@tabler/icons-react"
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from "@/components/ui/dialog"
interface GlobalSearchProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}
type Category = "ALL" | "PROJECTS" | "INVOICES" | "VENDORS" | "CUSTOMERS" | "STAFF" | "ASSETS"
const CATEGORIES: Category[] = ["ALL", "PROJECTS", "INVOICES", "VENDORS", "CUSTOMERS", "STAFF", "ASSETS"]
const SEARCH_RESULTS = {
    PROJECTS: [
        { id: "P-1", title: "RDS-2024-001 • SOLAR FARM", subtitle: "ACTIVE • AUSTRALIA REGION" },
        { id: "P-2", title: "INFRASTRUCTURE HUB", subtitle: "PLANNING • INDIA REGION" },
    ],
    INVOICES: [
        { id: "I-1", title: "INV-8829 • GLOBAL CONNECT", subtitle: "PENDING • $12,450.00" },
        { id: "I-2", title: "PO-2024-042 • TECH SOLUTIONS", subtitle: "APPROVED • $5,200.00" },
    ],
    VENDORS: [
        { id: "V-1", title: "CLOUDSTICK TECHNOLOGIES", subtitle: "PRIMARY VENDOR • IT SERVICES" },
        { id: "V-2", title: "APEX CONSTRUCTION", subtitle: "CONTRACTOR • CIVIL WORKS" },
    ],
    CUSTOMERS: [
        { id: "C-1", title: "AJITH KUMAR", subtitle: "PREMIUM CLIENT • MELBOURNE" },
        { id: "C-2", title: "SARAH CHEN", subtitle: "ENTERPRISE • SINGAPORE" },
    ],
    STAFF: [
        { id: "S-1", title: "JOHN DOE", subtitle: "PROJECT MANAGER • SENIOR" },
        { id: "S-2", title: "JANE SMITH", subtitle: "DESIGN ENGINEER • LEAD" },
    ],
    ASSETS: [
        { id: "A-1", title: "WORKSTATION PRO 16", subtitle: "ASSIGNED • IT-0042" },
        { id: "A-2", title: "SURVEYING EQUIPMENT", subtitle: "AVAILABLE • ENG-012" },
    ],
}
export function GlobalSearch({ open, onOpenChange }: GlobalSearchProps) {
    const [category, setCategory] = React.useState<Category>("ALL")
    const [searchQuery, setSearchQuery] = React.useState("")
    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                onOpenChange(!open)
            }
            if (e.key === "Escape" && open) {
                onOpenChange(false)
            }
        }
        if (open) {
            document.addEventListener("keydown", handleKeyDown)
        }
        return () => {
            document.removeEventListener("keydown", handleKeyDown)
        }
    }, [onOpenChange, open])
    // Live Filtering Logic
    const filteredResults = React.useMemo(() => {
        const query = searchQuery.trim().toLowerCase()
        if (!query) return {} // Return empty for initial state
        const results: Record<string, typeof SEARCH_RESULTS.PROJECTS> = {}
        Object.entries(SEARCH_RESULTS).forEach(([catType, items]) => {
            const matches = items.filter(item =>
                item.title.toLowerCase().includes(query) ||
                item.subtitle.toLowerCase().includes(query)
            )
            if (matches.length > 0) {
                results[catType] = matches
            }
        })
        return results
    }, [searchQuery])
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="max-w-2xl p-0 bg-transparent border-none shadow-none flex flex-col gap-2"
                showCloseButton={false}
            >
                <DialogTitle className="sr-only">Global Search</DialogTitle>

                {/* Search Input Bar (Visually Top) */}
                <div className="bg-white/95 backdrop-blur-md border border-black/20 rounded-lg shadow-[0_4px_20px_-5px_rgba(0,0,0,0.12)] px-4 py-3 flex items-center gap-3">
                    <IconSearch size={18} className="text-black/40" />
                    <input
                        placeholder="Start searching..."
                        className="flex-1 bg-transparent border-none outline-none text-[13px] font-medium text-black/80 placeholder:text-black/30 w-full"
                        autoFocus
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                {/* Results Container (Visually Bottom) */}
                <div className="bg-white backdrop-blur-md border border-black/15 rounded-lg shadow-[0_15px_50px_-15px_rgba(0,0,0,0.22)] overflow-hidden flex flex-col w-full">
                    {/* Categories Bar */}
                    <div className="px-3 py-1 flex items-center gap-3 overflow-x-auto no-scrollbar bg-gray-500/10">
                        {CATEGORIES.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setCategory(cat)}
                                className={cn(
                                    "text-[9px] font-bold transition-all py-1.5 tracking-wider",
                                    category === cat
                                        ? "text-black border-b border-black"
                                        : "text-black/40 hover:text-black/60"
                                )}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Results list */}
                    <div className="max-h-[450px] overflow-y-auto custom-scrollbar">
                        {!searchQuery.trim() ? (
                            <div className="px-3 py-12 flex flex-col items-center justify-center text-center">
                                <span className="text-[11px] font-bold text-black/40 uppercase tracking-[0.2em] mb-1">Start typing to search...</span>
                                <span className="text-[9px] font-medium text-black/25 uppercase tracking-widest italic">Find projects, invoices, or team members</span>
                            </div>
                        ) : (category === "ALL" ? Object.keys(filteredResults).length === 0 : !filteredResults[category]) ? (
                            <div className="px-3 py-10 text-center">
                                <span className="text-[11px] font-bold text-black/20 uppercase tracking-widest italic">No results found</span>
                            </div>
                        ) : (
                            Object.entries(filteredResults).map(([catType, results]) => {
                                if (category !== "ALL" && category !== catType) return null
                                return (
                                    <div key={catType}>
                                        <div className="px-3 py-1 bg-gray-400/5 text-[9px] font-bold text-black/50 tracking-[0.2em] border-y border-black/1">
                                            {catType}
                                        </div>
                                        <div className="flex flex-col">
                                            {results.map((result) => (
                                                <button
                                                    key={result.id}
                                                    className="group flex flex-col px-3 py-2.5 hover:bg-black/1 transition-all text-left"
                                                >
                                                    <div className="text-[11px] font-bold text-black/85 group-hover:text-black transition-colors truncate uppercase tracking-tight">
                                                        {result.title}
                                                    </div>
                                                    <div className="text-[9px] font-medium text-black/50 group-hover:text-black/70 transition-colors truncate tracking-widest mt-0.5 uppercase">
                                                        {result.subtitle}
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
