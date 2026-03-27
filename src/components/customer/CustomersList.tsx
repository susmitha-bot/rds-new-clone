"use client"


import {
    Mail,
    Phone,
    Building2,
} from "lucide-react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { useNavigate } from "react-router-dom"
import { useState } from "react"
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
    type ColumnDef,
    type SortingState,
    type ColumnFiltersState,
    type VisibilityState,
} from "@tanstack/react-table"
import { DataTableFilterHub } from "@/components/common/data-table-filter-hub"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { IconSearch, IconLayoutColumns, IconChevronsLeft, IconChevronLeft, IconChevronRight, IconChevronsRight } from "@tabler/icons-react"
// --- Mock Data ---
const customers = [
    {
        id: "CUST-001",
        weburl: 'https://prestoncitydevelopments.com',
        orgName: "Preston City Developments",
        logo: "https://github.com/shadcn.png", // Example logo
        type: "Data Center",
        projects: ["High Street Preston", "Security Audit 2024", "Network Redesign"],
        contacts: [
            {
                name: "Alex Rivera",
                role: "Operations Manager",
                email: "alex@skyline.com",
                phone: "+1 (555) 012-3456",
                image: ""
            },
            {
                name: "Sarah Chen",
                role: "CTO",
                email: "sarah@skyline.com",
                phone: "+1 (555) 012-7890",
                image: ""
            }
        ]
    },
    {
        id: "CUST-002",
        weburl: 'https://skyline-data.com',
        orgName: "Green Valley Estates",
        logo: "",
        type: "Villas",
        projects: ["Smart Home Integration", "Solar Grid Setup"],
        contacts: [
            {
                name: "Michael Ross",
                role: "Project Director",
                email: "m.ross@gvalley.com",
                phone: "+1 (555) 987-6543",
                image: ""
            }
        ]
    },
    {
        id: "CUST-003",
        weburl: 'https://skyline-data.com',
        orgName: "TechHub Global",
        logo: "",
        type: "Co-working",
        projects: ["Access Control System"],
        contacts: [
            {
                name: "Emily White",
                role: "Site Manager",
                email: "emily@techhub.io",
                phone: "+1 (555) 246-8135",
                image: ""
            },
            {
                name: "David Park",
                role: "IT Lead",
                email: "david@techhub.io",
                phone: "+1 (555) 246-9999",
                image: ""
            },
            {
                name: "Jessica Liu",
                role: "Admin",
                email: "jess@techhub.io",
                phone: "+1 (555) 246-0000",
                image: ""
            }
        ]
    }
]

// --- Helper Component: Contact Stack ---
const ContactStack = ({ contacts }: { contacts: typeof customers[0]['contacts'] }) => {
    const displayLimit = 3
    const overflowCount = contacts.length - displayLimit

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button className="flex items-center -space-x-2 hover:opacity-80 transition-opacity group p-1 rounded-full">
                    {contacts.slice(0, displayLimit).map((contact, i) => (
                        <Avatar key={i} className="h-8 w-8 border-2 border-white ring-1 ring-slate-200 cursor-pointer shadow-sm">
                            <AvatarImage src={contact.image} />
                            <AvatarFallback className="bg-slate-100 text-slate-600 text-[10px] font-bold">
                                {contact.name.charAt(0)}
                            </AvatarFallback>
                        </Avatar>
                    ))}
                    {overflowCount > 0 && (
                        <div className="h-8 w-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 ring-1 ring-slate-200 shadow-sm z-10">
                            +{overflowCount}
                        </div>
                    )}
                </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0 shadow-xl border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-slate-50/50 px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">Contact Persons</span>
                    <Badge variant="outline" className="bg-white text-[10px] font-normal text-slate-500">
                        {contacts.length} Members
                    </Badge>
                </div>
                <div className="flex flex-col max-h-75 overflow-y-auto">
                    {contacts.map((contact, i) => (
                        <div key={i} className="flex items-start gap-3 p-4 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 group">

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-0.5">
                                    <span className="text-sm font-semibold text-slate-900 truncate">{contact.name}</span>
                                    <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                                        {contact.role}
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1 mt-1.5">
                                    <div className="flex items-center gap-2 text-[11px] text-slate-500 group-hover:text-slate-700 transition-colors">
                                        <Mail className="h-3 w-3 shrink-0" />
                                        <span className="truncate">{contact.email}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[11px] text-slate-500 group-hover:text-slate-700 transition-colors">
                                        <Phone className="h-3 w-3 shrink-0" />
                                        <span className="truncate">{contact.phone}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    )
}

export default function CustomersList() {
    const navigate = useNavigate()
    const [sorting, setSorting] = useState<SortingState>([])
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
    const [globalFilter, setGlobalFilter] = useState("")
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
    const [pagination, setPagination] = useState({
        pageIndex: 0,
        pageSize: 10,
    })

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "orgName",
            header: "Organization",
            cell: ({ row }) => {
                const customer = row.original;
                return (
                    <div className="flex items-start gap-4">
                        <Avatar className="h-10 w-10 rounded-full border border-slate-200 shadow-sm shrink-0">
                            {customer.logo ? (
                                <AvatarImage src={customer.logo} className="object-cover" />
                            ) : (
                                <AvatarFallback className="bg-slate-100 text-slate-400">
                                    <Building2 className="h-5 w-5" />
                                </AvatarFallback>
                            )}
                        </Avatar>
                        <div className="flex flex-col pt-0.5">
                            <span className="font-semibold text-sm text-slate-900 group-hover:text-primary transition-colors">
                                {customer.orgName}
                            </span>
                            <a
                                href={customer.weburl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-slate-400 font-mono mt-0.5 hover:text-blue-600 hover:underline transition-colors cursor-pointer flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {customer.weburl}
                            </a>
                        </div>
                    </div>
                )
            },
        },
        {
            accessorKey: "type",
            header: "Type",
            cell: ({ row }) => {
                return (
                    <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-slate-200 text-[10px] font-semibold px-2.5 py-0.5 hover:bg-slate-200">
                        {row.original.type}
                    </Badge>
                )
            },
        },
        {
            accessorKey: "projects",
            header: "Projects",
            cell: ({ row }) => {
                const projects = row.original.projects as string[];
                return (
                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                        {projects.length > 0 ? (
                            projects.map((proj, i) => (
                                <div key={i} className="flex items-center gap-2 cursor-pointer" onClick={(e) => { e.stopPropagation(); navigate('/project/p1') }}>
                                    <div className="h-1.5 w-1.5 rounded-full bg-slate-600 shrink-0" />
                                    <span className="text-xs text-slate-600 font-medium leading-tight hover:underline">
                                        {proj}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <span className="text-xs text-slate-400 italic">No active projects</span>
                        )}
                    </div>
                )
            }
        },
        {
            accessorKey: "contacts",
            header: () => <div className="text-right">Contact persons</div>,
            cell: ({ row }) => {
                return (
                    <div className="flex justify-end pt-0.5" onClick={(e) => e.stopPropagation()}>
                        <ContactStack contacts={row.original.contacts} />
                    </div>
                )
            }
        }
    ]

    const table = useReactTable({
        data: customers,
        columns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onPaginationChange: setPagination,
        state: {
            sorting,
            columnFilters,
            globalFilter,
            columnVisibility,
            pagination,
        },
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: (row, filterValue) => {
            const orgName = (row.original.orgName as string) || ""
            const type = (row.original.type as string) || ""
            const searchStr = filterValue.toLowerCase()
            return orgName.toLowerCase().includes(searchStr) || type.toLowerCase().includes(searchStr)
        },
    })

    const filterCategories = [
        {
            id: "type",
            title: "Type",
            options: Array.from(new Set(customers.map(c => c.type))).map(t => ({ label: t, value: t }))
        }
    ]

    return (
        <div className="w-full h-full flex flex-col border-none overflow-hidden space-y-4">
            <div className="flex items-center justify-between w-full px-2 border-muted-foreground/5 shrink-0 mt-4">
                <div className="flex items-center gap-3">
                    <h2 className="text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                        Customers
                    </h2>
                    <div className="h-4 w-px bg-muted-foreground/10" />
                    <span className="text-[11px] text-muted-foreground/60 font-medium">
                        {customers.length} Total
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <div className="relative">
                        <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                        <Input
                            placeholder="Search organization or type..."
                            value={globalFilter ?? ""}
                            onChange={(event) => setGlobalFilter(String(event.target.value))}
                            className="h-9 w-64 pl-9 text-xs border-muted-foreground/10 bg-muted/5 focus-visible:ring-1 focus-visible:ring-primary/20 rounded-lg"
                        />
                    </div>
                    <DataTableFilterHub
                        table={table}
                        categories={filterCategories}
                        hideLabel={true}
                    />
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon" className="h-9 w-9 text-primary hover:text-primary transition-all rounded-lg border-muted-foreground/10">
                                <IconLayoutColumns className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 shadow-xl border-muted-foreground/10">
                            {table
                                .getAllColumns()
                                .filter((column) => column.getCanHide())
                                .map((column) => (
                                    <DropdownMenuCheckboxItem
                                        key={column.id}
                                        className="capitalize text-xs py-2 font-medium"
                                        checked={column.getIsVisible()}
                                        onCheckedChange={(value) => column.toggleVisibility(!!value)}
                                    >
                                        {typeof column.columnDef.header === 'string'
                                            ? column.columnDef.header
                                            : column.id.replace(/([A-Z])/g, ' $1').trim()}
                                    </DropdownMenuCheckboxItem>
                                ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            <div className="overflow-hidden bg-white mt-4">
                <Table>
                    <TableHeader className="bg-slate-300/30">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} className="hover:bg-transparent border-b-2 border-slate-400/20">
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id} className="py-3 text-[10px] font-bold text-muted-foreground/80 uppercase tracking-widest leading-tight border-none">
                                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    className="group transition-colors hover:bg-muted/5 border-b-muted-foreground/10 last:border-0 cursor-pointer"
                                    onClick={() => navigate(`/customers/${row.original.id}`)}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} className="py-2.5 border-none">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-32 text-center text-muted-foreground/60 italic text-xs">
                                    No customer organizations found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="flex items-center justify-between px-4 mt-6">
                <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                    Displaying {table.getFilteredRowModel().rows.length} of {customers.length} records
                </div>
                <div className="flex items-center gap-6">
                    <div className="items-center gap-3 lg:flex hidden">
                        <Label htmlFor="rows-per-page" className="text-[11px] font-bold text-muted-foreground/70 uppercase">Per page</Label>
                        <Select
                            value={`${table.getState().pagination.pageSize}`}
                            onValueChange={(value) => table.setPageSize(Number(value))}
                        >
                            <SelectTrigger size="sm" className="h-8 w-16 text-[11px] font-semibold border-muted-foreground/10 shadow-none" id="rows-per-page">
                                <SelectValue placeholder={table.getState().pagination.pageSize} />
                            </SelectTrigger>
                            <SelectContent side="top">
                                {[10, 20, 30, 40, 50].map((pageSize) => (
                                    <SelectItem key={pageSize} value={`${pageSize}`} className="text-xs">{pageSize}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>
                            <IconChevronsLeft className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
                            <IconChevronLeft className="h-3.5 w-3.5" />
                        </Button>
                        <div className="px-3 text-[11px] font-bold text-muted-foreground">
                            {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
                        </div>
                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                            <IconChevronRight className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}>
                            <IconChevronsRight className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
