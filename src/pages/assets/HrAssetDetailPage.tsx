import { useState, useEffect, useMemo } from "react"
import { useParams } from "react-router-dom"
import {
    flexRender,
    getCoreRowModel,
    getPaginationRowModel,
    useReactTable,
    type ColumnDef,
} from "@tanstack/react-table"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { employees } from "@/pages/employees/employees"
import {
    Search,
    Save,
    Package,
    Users,
    AlertTriangle,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight
} from "lucide-react"
import { type Asset } from "@/components/assets/asset-types"

const ThemeStyle = () => (
    <style>{`
    :root{
      --page-bg: #f6f8fb;
      --card: #ffffff;
      --card-border: #e6ebf2;
      --card-shadow: 0 1px 2px rgba(16,24,40,.04);

      --text: #0f172a;
      --muted: #667085;

      --teal: #74bdb6;
      --teal-dark: #2f7d78;
      --red-muted: #d69494;
    }
  `}</style>
)

export default function HrAssetDetail() {
    const params = useParams()
    const id = params["*"]

    const [asset, setAsset] = useState<Asset | null>(null)
    const [searchTerm, setSearchTerm] = useState("")
    const [localAssignments, setLocalAssignments] = useState<Record<string, number>>({})
    const [damagedQuantity, setDamagedQuantity] = useState<number>(0)
    const [pagination, setPagination] = useState({
        pageIndex: 0,
        pageSize: 10,
    })

    useEffect(() => {
        const stored = localStorage.getItem('assets_hr')
        if (stored) {
            const hrAssets = JSON.parse(stored)
            const foundAsset = hrAssets.find((a: any) => a.id === id)
            if (foundAsset) {
                setAsset(foundAsset)
                setDamagedQuantity(foundAsset.damagedQuantity || 0)
                // Initialize local assignments from asset data
                const initialMap: Record<string, number> = {}
                foundAsset.assignments?.forEach((asgn: any) => {
                    initialMap[asgn.employeeId] = asgn.quantity
                })
                setLocalAssignments(initialMap)
            }
        }
    }, [id])

    const columns: ColumnDef<typeof employees[0]>[] = useMemo(() => [
        {
            accessorKey: "id",
            header: "Employee ID",
            cell: ({ row }) => <span className="font-mono text-xs uppercase text-muted-foreground">{row.original.id}</span>
        },
        {
            accessorKey: "name",
            header: "Full Name",
            cell: ({ row }) => <span className="font-medium text-xs text-slate-900">{row.original.name}</span>
        },
        {
            accessorKey: "role",
            header: "Role / Department",
            cell: ({ row }) => <span className="text-muted-foreground text-xs">{row.original.role}</span>
        },
        {
            id: "assignment",
            header: () => <div className="text-right">Quantity Assigned</div>,
            cell: ({ row }) => (
                <div className="flex justify-end">
                    <Input
                        type="number"
                        className="w-20 h-8 text-right font-bold transition-all focus:ring-2 focus:ring-blue-100"
                        value={localAssignments[row.original.id] || ""}
                        onChange={(e) => handleAssignmentChange(row.original.id, parseInt(e.target.value) || 0)}
                        min="0"
                    />
                </div>
            )
        }
    ], [localAssignments])

    const tableData = useMemo(() => {
        return employees.filter(emp =>
            emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.id.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [searchTerm])

    const table = useReactTable({
        data: tableData,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onPaginationChange: setPagination,
        state: {
            pagination,
        },
    })

    const totalAssigned = useMemo(() => {
        return Object.values(localAssignments).reduce((sum, q) => sum + q, 0)
    }, [localAssignments])

    const remaining = (asset?.quantity || 0) - totalAssigned - damagedQuantity

    const handleAssignmentChange = (employeeId: string, quantity: number) => {
        setLocalAssignments(prev => ({
            ...prev,
            [employeeId]: Math.max(0, quantity)
        }))
    }

    const handleSave = () => {
        if (!asset) return

        const assignmentsList = Object.entries(localAssignments)
            .filter(([_, q]) => q > 0)
            .map(([empId, q]) => ({
                employeeId: empId,
                employeeName: employees.find(e => e.id === empId)?.name || empId,
                quantity: q
            }))

        const updatedAsset: Asset = {
            ...asset,
            assignments: assignmentsList,
            damagedQuantity,
            remainingQuantity: remaining
        }

        const stored = localStorage.getItem('assets_hr')
        if (stored) {
            const hrAssets = JSON.parse(stored)
            const updatedList = hrAssets.map((a: any) => a.id === id ? updatedAsset : a)
            localStorage.setItem('assets_hr', JSON.stringify(updatedList))
            setAsset(updatedAsset)
            alert("Assignments and damaged items saved successfully!")
        }
    }

    if (!asset) {
        return (
            <div className="p-8 text-center text-muted-foreground">
                Asset not found or loading...
            </div>
        )
    }

    return (
        <SidebarInset className="bg-[#f6f8fb]">
            <ThemeStyle />
            <header className="flex h-12 shrink-0 items-center justify-between border-b bg-white px-4">
                <div className="flex items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 h-4" />
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Registry</span>
                        <span className="text-slate-200">/</span>
                        <h1 className="text-sm font-bold text-slate-900 tracking-tight"> {asset.brand} {asset.model}</h1>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleSave}
                        className="bg-slate-900 hover:bg-black text-white px-4 h-8 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-colors flex items-center gap-2 shadow-sm"
                    >
                        <Save className="h-3 w-3" /> Save Changes
                    </button>

                </div>
            </header>

            <div className="flex-1 flex flex-col p-6  w-full gap-8">
                {/* Header Information (Aligned with Project Details) */}
                <div>

                    <h2 className="mt-4 text-3xl font-medium tracking-tight text-slate-900 ">
                        {asset.brand} {asset.model}
                    </h2>
                    <p className="mt-2 text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                        Asset ID: <span className="text-slate-900">{asset.id}</span>
                    </p>
                </div>
                {/* Premium Header Stats */}
                <div className="relative overflow-hidden rounded-2xl border bg-white p-1 shadow-sm" style={{ borderColor: "var(--card-border)" }}>
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(248,250,252,1)_0%,rgba(255,255,255,1)_50%,rgba(248,250,252,1)_100%)] opacity-50" />
                    <div className="relative grid grid-cols-2 md:grid-cols-4 divide-x divide-slate-100">
                        {/* Total Stock */}
                        <div className="flex flex-col p-5 group hover:bg-slate-50/50 transition-colors">
                            <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-bold tracking-tight text-slate-900">{asset.quantity}</span>
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Units</span>
                            </div>
                            <div className="mt-1 flex items-center justify-between">
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Total Inventory</p>
                                <Package className="h-3 w-3 text-slate-300 group-hover:text-slate-900 transition-colors" />
                            </div>
                        </div>

                        {/* Assigned */}
                        <div className="flex flex-col p-5 group hover:bg-slate-50/50 transition-colors">
                            <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-bold tracking-tight text-slate-900">{totalAssigned}</span>
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">In use</span>
                            </div>
                            <div className="mt-1 flex items-center justify-between">
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Active Distribution</p>
                                <Users className="h-3 w-3 text-slate-300 group-hover:text-slate-900 transition-colors" />
                            </div>
                        </div>

                        {/* Damaged */}
                        <div className="flex flex-col p-5 group hover:bg-red-50/30 transition-colors">
                            <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-bold tracking-tight text-red-400/70">{damagedQuantity}</span>
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Broken</span>
                            </div>
                            <div className="mt-1 flex items-center justify-between">
                                <p className="text-[10px] font-bold  text-slate-500 uppercase tracking-tight">Damaged Stock</p>
                                <AlertTriangle className="h-3 w-3 text-slate-300 group-hover:text-slate-900 transition-colors" />
                            </div>
                        </div>

                        {/* Remaining */}
                        <div className="flex flex-col p-5 group hover:bg-slate-50/50 transition-colors">
                            <div className="flex items-baseline gap-1">
                                <span className={`text-2xl font-bold tracking-tight ${remaining < 0 ? 'text-red-600' : 'text-slate-900'}`}>{remaining}</span>
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Left</span>
                            </div>
                            <div className="mt-1 flex items-center justify-between">
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Available Stock</p>
                                <Package className="h-3 w-3 text-slate-300 group-hover:text-slate-900 transition-colors" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Damaged Tracking Section */}
                <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center justify-between gap-6 overflow-hidden relative" style={{ borderColor: "var(--card-border)", boxShadow: "var(--card-shadow)" }}>
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-400/30" />
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 bg-red-50 rounded-xl flex items-center justify-center text-red-500/70 border border-red-100">
                            <AlertTriangle className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest">Maintenance Reporting</h3>
                            <p className="text-[11px] text-muted-foreground font-medium leading-normal max-w-sm">Mark broken or unusable units to update the master inventory list.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="damaged-input" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 pl-1">Units damaged</Label>
                            <Input
                                id="damaged-input"
                                type="number"
                                className="w-24 h-9 border-slate-200 focus:border-slate-900 focus:ring-0 font-black text-sm text-center bg-slate-50/50"
                                value={damagedQuantity || ""}
                                onChange={(e) => setDamagedQuantity(Math.max(0, parseInt(e.target.value) || 0))}
                                min="0"
                            />
                        </div>
                    </div>
                </div>

                {/* Assignment Table */}
                <div className="bg-white rounded-2xl border shadow-sm overflow-hidden flex flex-col" style={{ borderColor: "var(--card-border)", boxShadow: "var(--card-shadow)" }}>
                    <div className="p-4 border-b bg-slate-50/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">

                            <div>
                                <h2 className="text-[12px] font-bold text-slate-900 uppercase tracking-[0.15em]">Distribution Registry</h2>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{(asset?.quantity || 0) - totalAssigned - damagedQuantity} PIECES READY FOR ALLOCATION</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <div className="relative flex-1 sm:w-64">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search by name or ID..."
                                    className="pl-9 h-9"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto overflow-y-visible">
                        <Table>
                            <TableHeader>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id} className="bg-slate-50 hover:bg-slate-50 border-b">
                                        {headerGroup.headers.map((header) => (
                                            <TableHead key={header.id} className="py-3 text-[10px] font-bold text-muted-foreground/80 uppercase tracking-widest leading-tight">
                                                {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableHeader>
                            <TableBody>
                                {table.getRowModel().rows?.length ? (
                                    table.getRowModel().rows.map((row) => (
                                        <TableRow key={row.id} className="hover:bg-slate-50/50 transition-colors border-b last:border-0 group">
                                            {row.getVisibleCells().map((cell) => (
                                                <TableCell key={cell.id} className="py-3">
                                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={columns.length} className="h-32 text-center text-muted-foreground/60 italic text-xs">
                                            No employees identified in the current records.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination Controls */}
                    <div className="p-4 border-t bg-slate-50/10 flex items-center justify-between">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            SHOWING {table.getRowModel().rows.length} OF {tableData.length} TOTAL RECORDS
                        </div>
                        <div className="flex items-center gap-8">
                            <div className="items-center gap-3 lg:flex hidden">
                                <Label htmlFor="rows-per-page" className="text-[9px] font-black text-slate-400 uppercase tracking-widest">PER PAGE</Label>
                                <Select
                                    value={`${table.getState().pagination.pageSize}`}
                                    onValueChange={(value) => table.setPageSize(Number(value))}
                                >
                                    <SelectTrigger size="sm" className="h-8 w-16 text-[10px] font-black border-slate-200 shadow-none bg-white rounded-md" id="rows-per-page">
                                        <SelectValue placeholder={table.getState().pagination.pageSize} />
                                    </SelectTrigger>
                                    <SelectContent side="top" className="shadow-2xl border-slate-200">
                                        {[5, 10, 20, 50].map((pageSize) => (
                                            <SelectItem key={pageSize} value={`${pageSize}`} className="text-[10px] font-black">{pageSize}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center gap-1">
                                <Button
                                    variant="outline"
                                    className="h-8 w-8 p-0 border-slate-200 hover:border-slate-200 hover:bg-slate-100  transition-all bg-white rounded-md group"
                                    onClick={() => table.setPageIndex(0)}
                                    disabled={!table.getCanPreviousPage()}
                                >
                                    <ChevronsLeft className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-8 w-8 p-0 border-slate-200 hover:border-slate-200 hover:bg-slate-100  transition-all bg-white rounded-md group"
                                    onClick={() => table.previousPage()}
                                    disabled={!table.getCanPreviousPage()}
                                >
                                    <ChevronLeft className="h-3.5 w-3.5" />
                                </Button>
                                <div className="px-4 text-[11px] font-black text-slate-900 tabular-nums">
                                    {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
                                </div>
                                <Button
                                    variant="outline"
                                    className="h-8 w-8 p-0 border-slate-200 hover:border-slate-200 hover:bg-slate-100  transition-all bg-white rounded-md group"
                                    onClick={() => table.nextPage()}
                                    disabled={!table.getCanNextPage()}
                                >
                                    <ChevronRight className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-8 w-8 p-0 border-slate-200 hover:border-slate-200 hover:bg-slate-100  transition-all bg-white rounded-md group"
                                    onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                                    disabled={!table.getCanNextPage()}
                                >
                                    <ChevronsRight className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </SidebarInset>
    )
}
