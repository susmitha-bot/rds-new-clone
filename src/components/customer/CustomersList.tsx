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
import React, { useEffect, useState } from "react"
import {
    flexRender,
    getCoreRowModel,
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
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { IconSearch, IconLayoutColumns, IconChevronsLeft, IconChevronLeft, IconChevronRight, IconChevronsRight, IconTrash, IconPencil, IconDotsVertical } from "@tabler/icons-react"
import { deleteCustomer, fetchCustomerList, fetchCompanyTypes, type Customer } from "@/store/slices/customerSlice"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { toast } from "sonner"

// --- Helper Component: Contact Stack ---
const ContactStack = ({ contacts }: { contacts: Customer["contacts"] }) => {
    const displayLimit = 3
    const overflowCount = contacts.length - displayLimit

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button className="flex items-center -space-x-2 hover:opacity-80 transition-opacity group p-1 rounded-full">
                    {contacts.slice(0, displayLimit).map((contact, i) => (
                        <Avatar key={i} className="h-8 w-8 border-2 border-white ring-1 ring-slate-200 cursor-pointer shadow-sm">
                            {/* Pass undefined (not "") so AvatarFallback renders when image is absent */}
                            <AvatarImage src={contact.image || undefined} />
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
    const [debouncedSearch, setDebouncedSearch] = useState("")
    const [deleteOpenId, setDeleteOpenId] = React.useState<string | number | null>(null)
    const [openDropdownId, setOpenDropdownId] = React.useState<string | number | null>(null)
    const [pagination, setPagination] = useState({
        pageIndex: 0,
        pageSize: 10,
    })
    const dispatch = useAppDispatch()

    const { customers, pagination: statePagination, filterOptions } = useAppSelector((state) => state.customer)
    const total_pages = statePagination.total_pages

    const fetchCustomers = async () => {
        await dispatch(
            fetchCustomerList({
                search: debouncedSearch,
                page: pagination.pageIndex + 1,
                limit: pagination.pageSize,
                ...buildFilters(),
            })
        ).unwrap()
    }


    useEffect(() => {
        dispatch(fetchCompanyTypes())
    }, [dispatch])

    useEffect(() => {
        console.log("Customer Company Types:", filterOptions.companyTypes)
    }, [filterOptions.companyTypes])

    useEffect(() => {
        fetchCustomers()
    }, [debouncedSearch, columnFilters, pagination.pageIndex, pagination.pageSize])

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(globalFilter)
        }, 500)

        return () => clearTimeout(timer)
    }, [globalFilter])


    const buildFilters = () => {
        const filters: Record<string, any> = {}

        columnFilters.forEach((filter) => {
            filters[filter.id] = filter.value
        })

        return filters
    }


    const onDelete = async (id: number) => {
        try {
            await dispatch(deleteCustomer(id)).unwrap()
            toast.success("Customer deleted successfully.")
        }
        catch (error: any) {
            toast.error(error || "Failed to delete customer.")
        }
    }



    const columns: ColumnDef<Customer>[] = [
        {
            accessorKey: "orgName",
            header: "Organization",
            cell: ({ row }) => {
                const c = row.original
                return (
                    <div className="flex items-start gap-4">
                        <Avatar className="h-10 w-10 rounded-full border border-slate-200 shadow-sm shrink-0">
                            {c.logo ? (
                                <AvatarImage src={c.logo || undefined} className="object-cover" />
                            ) : (
                                <AvatarFallback className="bg-slate-100 text-slate-400">
                                    <Building2 className="h-5 w-5" />
                                </AvatarFallback>
                            )}
                        </Avatar>
                        <div className="flex flex-col pt-0.5">
                            <span className="font-semibold text-sm text-slate-900 group-hover:text-primary transition-colors">
                                {c.orgName}
                            </span>
                            {/* API returns `website`, not `weburl` */}
                            <a
                                href={c.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-slate-400 font-mono mt-0.5 hover:text-blue-600 hover:underline transition-colors cursor-pointer flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {c.website}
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
                if (!row.original.type) return <p className="text-[10px] text-slate-400 font-semibold italic" >N/A</p>;
                return (
                    <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-slate-200 text-[10px] font-semibold px-2.5 py-0.5 hover:bg-slate-200">
                        {row.original.type}
                    </Badge>
                )
            },
        },
        {
            // API has no `projects` — showing city + state as location
            accessorKey: "city",
            header: "Location",
            cell: ({ row }) => {
                if (!row.original.type) return <span className="text-xs text-slate-400 italic">No location set</span>;
                const { city, state } = row.original
                const hasLocation = city || state
                return (
                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                        {hasLocation ? (
                            <div className="flex items-center gap-2">
                                <div className="h-1.5 w-1.5 rounded-full bg-slate-600 shrink-0" />
                                <span className="text-xs text-slate-600 font-medium leading-tight">
                                    {[city, state].filter(Boolean).join(", ")}
                                </span>
                            </div>
                        ) : (
                            <span className="text-xs text-slate-400 italic">No location set</span>
                        )}
                    </div>
                )
            }
        },
        {
            accessorKey: "contacts",
            header: () => <div className="text-right">Contact persons</div>,
            cell: ({ row }) => {
                const contacts = row.original.contacts ?? []
                return (
                    <div className="flex justify-end pt-0.5" onClick={(e) => e.stopPropagation()}>
                        <ContactStack contacts={contacts} />
                    </div>
                )
            }
        },
        {
            id: "actions",
            header: () => <div className="text-right"></div>,
            enableHiding: false,
            cell: ({ row }) => {
                const customerId = row.original.id
                return (
                    <div className="flex items-center gap-1 justify-end" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu
                            open={openDropdownId === customerId}
                            onOpenChange={(open) => {
                                if (!open && deleteOpenId === customerId) return
                                setOpenDropdownId(open ? customerId! : null)
                                if (!open) setDeleteOpenId(null)
                            }}
                        >
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700"
                                    onClick={() => setOpenDropdownId(customerId!)}
                                >
                                    <IconDotsVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-42">
                                <DropdownMenuItem
                                    className="gap-2.5 text-xs font-medium text-foreground/80 cursor-pointer"
                                    onClick={() => { setOpenDropdownId(null); navigate(`/customers/${customerId}`, { state: { openEdit: true } }) }}
                                >
                                    <IconPencil className="h-4 w-4 text-slate-500" />
                                    Edit Customer
                                </DropdownMenuItem>
                                <Popover
                                    open={deleteOpenId === customerId}
                                    onOpenChange={(open) => {
                                        setDeleteOpenId(open ? customerId! : null)
                                        if (!open) setOpenDropdownId(null)
                                    }}
                                >
                                    <PopoverTrigger asChild>
                                        <DropdownMenuItem
                                            className="text-[#dd8083] focus:text-[#dd8083] focus:bg-[#dd8083]/10 gap-2.5 text-xs font-medium cursor-pointer"
                                            onSelect={(e) => {
                                                e.preventDefault()
                                                setDeleteOpenId(customerId!)
                                            }}
                                        >
                                            <IconTrash className="h-4 w-4 text-[#dd8083]" />
                                            Delete Customer
                                        </DropdownMenuItem>
                                    </PopoverTrigger>
                                    <PopoverContent
                                        side="left"
                                        align="start"
                                        className="w-56 p-4 shadow-xl border-muted-foreground/10 relative z-50"
                                        onInteractOutside={(e) => e.preventDefault()}
                                    >
                                        <div className="space-y-3">
                                            <div className="space-y-1">
                                                <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Delete Customer</h4>
                                                <p className="text-[11px] text-muted-foreground leading-normal font-medium">Are you sure? This action cannot be undone.</p>
                                            </div>
                                            <div className="flex items-center gap-2 pt-1 justify-end">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                                                    onClick={() => { setDeleteOpenId(null); setOpenDropdownId(null) }}
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    className="h-7 text-[10px] bg-[#ea9697]! font-bold px-3 shadow-sm"
                                                    onClick={() => {
                                                        onDelete(row.original.id!)
                                                        setDeleteOpenId(null)
                                                        setOpenDropdownId(null)
                                                    }}
                                                >
                                                    Delete
                                                </Button>
                                            </div>
                                        </div>
                                    </PopoverContent>
                                </Popover>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                )
            },
        }
    ]

    const table = useReactTable({
        data: customers,
        columns,

        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),

        manualPagination: true,
        manualFiltering: true,

        pageCount: total_pages,

        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        onPaginationChange: setPagination,
        onGlobalFilterChange: setGlobalFilter,

        state: {
            sorting,
            columnFilters,
            globalFilter,
            columnVisibility,
            pagination,
        },
    })

    const filterCategories = [
        {
            id: "type",
            title: "Type",
            options: (filterOptions.companyTypes || [])
                .filter((t: any) => {
                    const label = typeof t === 'string' ? t : (t?.name || t?.label);
                    return label && String(label).trim() !== "";
                })
                .map((t: any) => ({
                    label: typeof t === 'string' ? t : (t?.name || t?.label || String(t)),
                    value: typeof t === 'string' ? t : (t?.value || t?.id || String(t))
                }))
        }
    ]

    return (
        <div className="space-y-4 w-full">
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
                            onChange={(event) => {
                                setGlobalFilter(event.target.value)
                                setPagination((prev) => ({ ...prev, pageIndex: 0 })) // reset page
                            }}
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

            <div className="bg-white mt-4 overflow-hidden shadow-sm border border-slate-100 sm:rounded-xl">
                <Table className="relative border-spacing-0" containerClassName="max-h-[50vh] 2xl:max-h-[63vh] overflow-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                    <TableHeader className="bg-slate-50 sticky top-0 z-20 shadow-sm border-b border-slate-200">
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
                                        <TableCell key={cell.id} className="py-2.5 border-none ">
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

            <div className="flex items-center justify-between px-4 mt-6 pb-4">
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