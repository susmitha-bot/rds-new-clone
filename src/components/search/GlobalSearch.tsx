"use client"
import * as React from "react"
import { useNavigate } from "react-router-dom"
import { cn } from "@/lib/utils"
import { IconSearch, IconLoader2 } from "@tabler/icons-react"
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from "@/components/ui/dialog"
import { api } from "@/services/EventService"

interface GlobalSearchProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

type Category = "ALL" | "PROJECTS" | "SCOPES" | "SUBSCOPES" | "INVOICES" | "VENDORS" | "CUSTOMERS"
const CATEGORIES: Category[] = ["ALL", "PROJECTS", "SCOPES", "SUBSCOPES", "INVOICES", "VENDORS", "CUSTOMERS"]

interface SearchResultItem {
    id: string
    title: string
    subtitle: string
    path: string
}

type SearchResults = Record<string, SearchResultItem[]>

function formatResults(apiResults: Record<string, any[]>, isStaff: boolean): SearchResults {
    const out: SearchResults = {}

    if (apiResults.projects?.length) {
        out["PROJECTS"] = apiResults.projects.map((p) => ({
            id: String(p.id),
            title: [p.shortWord, p.title].filter(Boolean).join(" • ").toUpperCase(),
            subtitle: [p.status, p.priority].filter(Boolean).join(" • ").toUpperCase(),
            path: isStaff ? `/staff/project/${p.id}` : `/project/${p.id}`,
        }))
    }
    if (apiResults.scopes?.length) {
        out["SCOPES"] = apiResults.scopes.map((s) => ({
            id: String(s.id),
            title: (s.title ?? "").toUpperCase(),
            subtitle: [s.status, s.scopeType].filter(Boolean).join(" • ").toUpperCase(),
            path: isStaff
                ? `/staff/scope/${s.id}`
                : `/project/${s.projectId}/scope/${s.id}`,
        }))
    }
    if (apiResults.subscopes?.length) {
        out["SUBSCOPES"] = apiResults.subscopes.map((s) => ({
            id: String(s.id),
            title: (s.title ?? "").toUpperCase(),
            subtitle: [s.status, s.subtaskType].filter(Boolean).join(" • ").toUpperCase(),
            path: isStaff
                ? `/staff/scope/${s.scopeId}/subscope/${s.id}`
                : `/project/${s.projectId}/scope/${s.scopeId}/subscope/${s.id}`,
        }))
    }
    if (apiResults.invoices?.length) {
        out["INVOICES"] = apiResults.invoices.map((i) => ({
            id: String(i.id),
            title: `INV ${i.id}`.toUpperCase(),
            subtitle: [
                i.status,
                i.netReceivable != null ? `$${Number(i.netReceivable).toLocaleString()}` : "",
            ].filter(Boolean).join(" • ").toUpperCase(),
            path: `/invoice/${i.id}`,
        }))
    }
    if (apiResults.vendors?.length) {
        out["VENDORS"] = apiResults.vendors.map((v) => ({
            id: String(v.id),
            title: (v.name ?? "").toUpperCase(),
            subtitle: [v.status, v.region].filter(Boolean).join(" • ").toUpperCase(),
            path: `/vendors/${v.id}`,
        }))
    }
    if (apiResults.customers?.length) {
        out["CUSTOMERS"] = apiResults.customers.map((c) => ({
            id: String(c.id),
            title: [c.name, c.shortWord].filter(Boolean).join(" • ").toUpperCase(),
            subtitle: [c.city, c.isActive ? "ACTIVE" : "INACTIVE"].filter(Boolean).join(" • ").toUpperCase(),
            path: `/customers/${c.id}`,
        }))
    }

    return out
}

function buildSearchUrl(query: string): string {
    const userId = localStorage.getItem("userId") ?? ""
    const isStaff = localStorage.getItem("access_control") === "staff"
    const base = isStaff
        ? `/api/v1/staff/${userId}/global-search`
        : `/api/v1/users/${userId}/global-search`
    return `${base}?q=${encodeURIComponent(query)}&limit=5`
}

function getNavigationPath(catType: string, result: SearchResultItem): string | null {
    switch (catType) {
        case "PROJECTS":
            return `/project/${result.id}`
        case "SCOPES":
            return result.projectId ? `/project/${result.projectId}/scope/${result.id}` : null
        case "SUBSCOPES":
            return result.projectId && result.scopeId
                ? `/project/${result.projectId}/scope/${result.scopeId}/subscope/${result.id}`
                : null
        case "INVOICES":
            return `/invoice/${result.id}`
        case "VENDORS":
            return `/vendors/${result.id}`
        case "CUSTOMERS":
            return `/customers/${result.id}`
        default:
            return null
    }
}

export function GlobalSearch({ open, onOpenChange }: GlobalSearchProps) {
    const navigate = useNavigate()
    const [category, setCategory] = React.useState<Category>("ALL")
    const [searchQuery, setSearchQuery] = React.useState("")
    const [results, setResults] = React.useState<SearchResults>({})
    const [loading, setLoading] = React.useState(false)

    const isStaff = localStorage.getItem("access_control") === "staff"

    // Keyboard shortcut Ctrl/Cmd+K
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
        if (open) document.addEventListener("keydown", handleKeyDown)
        return () => document.removeEventListener("keydown", handleKeyDown)
    }, [onOpenChange, open])

    // Reset state when dialog closes
    React.useEffect(() => {
        if (!open) {
            setSearchQuery("")
            setResults({})
            setCategory("ALL")
        }
    }, [open])

    // Debounced API call
    React.useEffect(() => {
        const q = searchQuery.trim()
        if (!q) {
            setResults({})
            return
        }

        const timer = setTimeout(async () => {
            setLoading(true)
            try {
                const response = await api.getEvents(buildSearchUrl(q))
                const apiResults = response.data?.results ?? {}
                setResults(formatResults(apiResults, isStaff))
            } catch {
                setResults({})
            } finally {
                setLoading(false)
            }
        }, 300)

        return () => clearTimeout(timer)
    }, [searchQuery])

    const visibleResults = React.useMemo(() => {
        if (category === "ALL") return results
        return results[category] ? { [category]: results[category] } : {}
    }, [results, category])

    const hasResults = Object.keys(visibleResults).length > 0

    function handleResultClick(path: string) {
        onOpenChange(false)
        navigate(path)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="max-w-2xl p-0 bg-transparent border-none shadow-none flex flex-col gap-2"
                showCloseButton={false}
            >
                <DialogTitle className="sr-only">Global Search</DialogTitle>

                {/* Search Input Bar */}
                <div className="bg-white/95 backdrop-blur-md border border-black/20 rounded-lg shadow-[0_4px_20px_-5px_rgba(0,0,0,0.12)] px-4 py-3 flex items-center gap-3">
                    {loading
                        ? <IconLoader2 size={18} className="text-black/40 animate-spin" />
                        : <IconSearch size={18} className="text-black/40" />
                    }
                    <input
                        placeholder="Start searching..."
                        className="flex-1 bg-transparent border-none outline-none text-[13px] font-medium text-black/80 placeholder:text-black/30 w-full"
                        autoFocus
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                {/* Results Container */}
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
                        ) : loading ? (
                            <div className="px-3 py-10 flex items-center justify-center">
                                <span className="text-[11px] font-bold text-black/30 uppercase tracking-widest">Searching...</span>
                            </div>
                        ) : !hasResults ? (
                            <div className="px-3 py-10 text-center">
                                <span className="text-[11px] font-bold text-black/20 uppercase tracking-widest italic">No results found</span>
                            </div>
                        ) : (
                            Object.entries(visibleResults).map(([catType, items]) => (
                                <div key={catType}>
                                    <div className="px-3 py-1 bg-gray-400/5 text-[9px] font-bold text-black/50 tracking-[0.2em] border-y border-black/1">
                                        {catType}
                                    </div>
                                    <div className="flex flex-col">
                                        {items.map((result) => (
                                            <button
                                                key={result.id}
                                                onClick={() => handleResultClick(result.path)}
                                                className="group flex flex-col px-3 py-2.5 hover:bg-black/[0.03] transition-all text-left cursor-pointer"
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
                            ))
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
