"use client"

import * as React from "react"
import {
    Search,
    Mail,
    Phone,
    MapPin,
    Calendar,
} from "lucide-react"
import {
    IconChevronLeft,
    IconChevronRight,
    IconChevronsLeft,
    IconChevronsRight,
} from "@tabler/icons-react"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { employees } from "./employees"
import { Separator } from "@/components/ui/separator"

export default function EmployeesPage() {
    const [searchTerm, setSearchTerm] = React.useState("")
    const [currentPage, setCurrentPage] = React.useState(1)
    const [itemsPerPage, setItemsPerPage] = React.useState(10)
    const [expandedCards, setExpandedCards] = React.useState<Set<string>>(new Set())
    const listTopRef = React.useRef<HTMLDivElement>(null)


    // Scroll to top on page change (mobile only)
    React.useEffect(() => {
        if (window.innerWidth < 768 && listTopRef.current) {
            listTopRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [currentPage]);

    const filteredEmployees = employees.filter(
        (emp) =>
            emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.email.toLowerCase().includes(searchTerm.toLowerCase())
    )

    // Pagination logic
    const totalItems = filteredEmployees.length
    const totalPages = Math.ceil(totalItems / itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    const currentEmployees = filteredEmployees.slice(startIndex, endIndex)

    // Reset to page 1 when searching or changing page size
    React.useEffect(() => {
        setCurrentPage(1)
    }, [searchTerm, itemsPerPage])

    // Toggle card expansion
    const toggleCard = (empId: string) => {
        setExpandedCards((prev) => {
            const newSet = new Set(prev)
            if (newSet.has(empId)) {
                newSet.delete(empId)
            } else {
                newSet.add(empId)
            }
            return newSet
        })
    }

    return (
        <SidebarProvider
            style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}
        >
            <AppSidebar variant="inset" />
            <SidebarInset className="flex flex-col overflow-hidden">
                <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                    <div className="flex w-full items-center gap-2">
                        <SidebarTrigger className="-ml-1" />
                        <Separator
                            orientation="vertical"
                            className="mx-2 data-[orientation=vertical]:h-4"
                        />
                        <h1 className="text-base font-semibold">Employees</h1>
                    </div>
                </header>
                <div className="flex flex-1 flex-col overflow-hidden p-4 md:p-6 lg:p-8 pt-0">
                    <div className="flex flex-col h-full gap-0">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
                            {/* <div>
                                <h1 className="text-3xl font-bold tracking-tight">Employees</h1>
                                <p className="text-muted-foreground">Manage your employees and organizational structure.</p>
                            </div> */}
                            {/* <div className="flex items-center gap-2">
                                <Button className="w-fit">
                                    <Plus className="mr-2 h-4 w-4" /> Add Member
                                </Button>
                            </div> */}
                        </div>

                        <Card ref={listTopRef} className="flex flex-col flex-1 border-0 shadow-none overflow-hidden">
                            <CardHeader className="shrink-0 ">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    {/* <div className="space-y-1">
                                        <CardTitle className="text-xl">Employee Directory</CardTitle>
                                        <CardDescription>A list of all team members and their roles.</CardDescription>
                                    </div> */}
                                    <div>
                                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Employee Directory</h1>
                                        <p className="text-sm text-slate-500">A list of all team members and their roles.</p>
                                    </div>
                                    <div className="relative w-full md:w-72">
                                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Search employees..."
                                            className="pl-9 h-9"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="flex-1 flex flex-col overflow-hidden px-6 pb-4">
                                <div className="flex-1 rounded-md border overflow-hidden flex flex-col">
                                    <div className="flex-1 flex flex-col overflow-hidden">
                                        {/* Table View - Hidden on mobile, visible on md+ */}
                                        <div className="hidden md:flex flex-1 flex-col overflow-hidden">
                                            <div className="flex-1 overflow-x-auto overflow-y-hidden">
                                                <Table className="relative min-w-200 py-10">
                                                    <TableHeader className="bg-muted/50">
                                                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                                                            <TableHead className="w-30">Employee ID</TableHead>
                                                            <TableHead>Employee Name</TableHead>
                                                            <TableHead>Join Date</TableHead>
                                                            <TableHead>Status</TableHead>
                                                            <TableHead>Contact Info</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {currentEmployees.length > 0 ? (
                                                            currentEmployees.map((emp) => (
                                                                <TableRow key={emp.id} className="hover:bg-muted/30 transition-colors h-14">
                                                                    <TableCell className="font-mono text-xs font-medium">{emp.id}</TableCell>
                                                                    <TableCell>
                                                                        <div className="flex items-center gap-3">
                                                                            <Avatar className="h-8 w-8">
                                                                                <AvatarFallback className="bg-primary/5 text-primary text-[10px]">
                                                                                    {emp.name.split(" ").map(n => n[0]).join("")}
                                                                                </AvatarFallback>
                                                                            </Avatar>
                                                                            <div className="flex flex-col">
                                                                                <span className="font-medium text-xs leading-none">{emp.name}</span>
                                                                                <span className="text-[11px] text-muted-foreground mt-1">{emp.email}</span>
                                                                            </div>
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell className="text-sm text-muted-foreground">
                                                                        {emp.joinDate}
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <Badge
                                                                            variant={emp.status === "Confirmed" ? "default" : "secondary"}
                                                                            className="text-[10px] font-bold uppercase tracking-wider h-5"
                                                                        >
                                                                            {emp.status || "Active"}
                                                                        </Badge>
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <div className="flex flex-col gap-0.5">
                                                                            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground leading-none">
                                                                                <Phone className="h-3 w-3" />
                                                                                <span>{emp.phone !== "-" ? emp.phone : (emp.extension !== "-" ? emp.extension : "N/A")}</span>
                                                                            </div>
                                                                            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground leading-none">
                                                                                <Mail className="h-3 w-3" />
                                                                                <span>{emp.email}</span>
                                                                            </div>
                                                                        </div>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))
                                                        ) : (
                                                            <TableRow>
                                                                <TableCell colSpan={5} className="h-24 text-center">
                                                                    No employees found.
                                                                </TableCell>
                                                            </TableRow>
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </div>

                                        {/* Grid View - Visible on mobile, hidden on md+ */}
                                        <div className="flex md:hidden flex-1 flex-col overflow-y-auto p-4 bg-zinc-100/50">
                                            <div className="grid grid-cols-1 gap-6">
                                                {currentEmployees.length > 0 ? (
                                                    currentEmployees.map((emp) => {
                                                        const isExpanded = expandedCards.has(emp.id)

                                                        return (
                                                            <Card
                                                                key={emp.id}
                                                                className="relative gap-0 group hover:ring-2 hover:ring-primary/20 transition-all duration-300 py-0 border-zinc-200 shadow-md overflow-hidden flex flex-col bg-white cursor-pointer sm:cursor-default"
                                                                onClick={() => {
                                                                    // Only toggle on small screens
                                                                    if (window.innerWidth < 768) {
                                                                        toggleCard(emp.id)
                                                                    }
                                                                }}
                                                            >
                                                                {/* Collapsed View for Small Screens */}
                                                                <div className={`grid transition-[grid-template-rows] duration-600 ease-in-out ${isExpanded ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'}`}>
                                                                    <div className="overflow-hidden min-h-0">
                                                                        <div className="p-5 flex items-center gap-4">
                                                                            <Avatar className="h-14 w-14 border-2 border-zinc-200 shadow-sm shrink-0">
                                                                                <AvatarFallback className="bg-zinc-100 text-zinc-600 text-sm font-bold">
                                                                                    {emp.name.split(" ").map(n => n[0]).join("")}
                                                                                </AvatarFallback>
                                                                            </Avatar>
                                                                            <div className="flex-1 min-w-0">
                                                                                <div className="flex items-center gap-2 mb-1">
                                                                                    <span className="font-bold text-zinc-800 text-sm tracking-tight truncate">{emp.name}</span>
                                                                                    <Badge
                                                                                        variant="secondary"
                                                                                        className={`text-[9px] h-4.5 px-2 font-semibold uppercase tracking-wider shrink-0 ${emp.status === "Active" ? "bg-emerald-100/50 text-emerald-700 border-emerald-200" : "bg-zinc-300 text-zinc-600 border-zinc-400"}`}
                                                                                    >
                                                                                        {emp.status}
                                                                                    </Badge>
                                                                                </div>
                                                                                <span className="text-xs text-zinc-500 block truncate">{emp.email}</span>
                                                                                <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide mt-1 block">{emp.role || "Team Member"}</span>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                {/* Expanded View for Small Screens */}
                                                                <div className={`grid transition-[grid-template-rows] duration-600 ease-in-out ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                                                                    <div className="overflow-hidden min-h-0">
                                                                        <div className="relative">
                                                                            <div className="absolute z-0 top-1 left-1 right-1 h-45 rounded-lg bg-zinc-200/50" />
                                                                            {/* User-style Header - More Gray as requested */}
                                                                            <div className="relative z-30 p-5 text-center flex flex-col items-center gap-1 ">
                                                                                <div className="flex items-center gap-2">
                                                                                    <span className="font-bold text-zinc-800 text-sm tracking-tight">{emp.name}</span>
                                                                                    <span className="text-zinc-300">|</span>
                                                                                    <Badge
                                                                                        variant="secondary"
                                                                                        className={`text-[9px] h-4.5 px-2 font-semibold uppercase tracking-wider ${emp.status === "Active" ? "bg-emerald-100/50 text-emerald-700 border-emerald-200" : "bg-zinc-300 text-zinc-600 border-zinc-400"}`}
                                                                                    >
                                                                                        {emp.status}
                                                                                    </Badge>
                                                                                </div>
                                                                                <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide">{emp.role || "Team Member"}</span>
                                                                            </div>

                                                                            {/* Profile Image Section */}
                                                                            <div className="relative py-6 z-30 flex flex-col items-center gap-3">
                                                                                <div className="relative">
                                                                                    <Avatar className="h-20 w-20 border-4 border-white shadow-md ring-1 ring-zinc-100">
                                                                                        <AvatarFallback className="bg-zinc-100 text-zinc-500 text-lg font-bold">
                                                                                            {emp.name.split(" ").map(n => n[0]).join("")}
                                                                                        </AvatarFallback>
                                                                                    </Avatar>
                                                                                </div>
                                                                                <span className="text-xs font-semibold text-zinc-600 tracking-tight">{emp.email}</span>
                                                                            </div>

                                                                            {/* Details List */}
                                                                            <div className="px-6 pb-6 pt-2 flex flex-col gap-3">
                                                                                <div className="flex items-center justify-between group/item">
                                                                                    <div className="flex items-center gap-2.5">
                                                                                        <div className="h-7 w-7 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-400 group-hover/item:text-primary transition-colors">
                                                                                            <MapPin className="h-3.5 w-3.5" />
                                                                                        </div>
                                                                                        <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Location</span>
                                                                                    </div>
                                                                                    <span className="text-xs font-bold text-zinc-700">{emp.location || "N/A"}</span>
                                                                                </div>
                                                                                <div className="flex items-center justify-between group/item">
                                                                                    <div className="flex items-center gap-2.5">
                                                                                        <div className="h-7 w-7 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-400 group-hover/item:text-primary transition-colors">
                                                                                            <Phone className="h-3.5 w-3.5" />
                                                                                        </div>
                                                                                        <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Contact us</span>
                                                                                    </div>
                                                                                    <span className="text-xs font-bold text-zinc-700">{emp.phone !== "-" ? emp.phone : emp.extension}</span>
                                                                                </div>
                                                                                <div className="flex items-center justify-between group/item">
                                                                                    <div className="flex items-center gap-2.5">
                                                                                        <div className="h-7 w-7 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-400 group-hover/item:text-primary transition-colors">
                                                                                            <Calendar className="h-3.5 w-3.5" />
                                                                                        </div>
                                                                                        <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Birthday</span>
                                                                                    </div>
                                                                                    <span className="text-xs font-bold text-zinc-700">{emp.birthday || "N/A"}</span>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </Card>
                                                        )
                                                    })
                                                ) : (
                                                    <div className="col-span-full h-40 flex items-center justify-center text-muted-foreground">
                                                        No employees found.
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Pagination Footer - Dashboard Style */}
                                    <div className="flex items-center justify-between px-4 py-4 border-t shrink-0">
                                        <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
                                            Showing <span className="font-medium mx-1">{startIndex + 1}</span> to{" "}
                                            <span className="font-medium mx-1">{Math.min(endIndex, totalItems)}</span> of{" "}
                                            <span className="font-medium mx-1">{totalItems}</span> employees
                                        </div>
                                        <div className="flex w-full items-center gap-8 lg:w-fit">
                                            <div className="hidden items-center gap-2 lg:flex">
                                                <Label htmlFor="rows-per-page" className="text-sm font-medium">
                                                    Rows per page
                                                </Label>
                                                <Select
                                                    value={`${itemsPerPage}`}
                                                    onValueChange={(value) => {
                                                        setItemsPerPage(Number(value))
                                                    }}
                                                >
                                                    <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                                                        <SelectValue placeholder={itemsPerPage} />
                                                    </SelectTrigger>
                                                    <SelectContent side="top">
                                                        {[5, 10, 20, 30, 40, 50].map((pageSize) => (
                                                            <SelectItem key={pageSize} value={`${pageSize}`}>
                                                                {pageSize}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="flex w-fit items-center justify-center text-sm font-medium min-w-25">
                                                    Page {currentPage} of {totalPages || 1}
                                                </div>
                                                <div className="ml-auto flex items-center gap-2 lg:ml-0">
                                                    <Button
                                                        variant="outline"
                                                        className="hidden h-8 w-8 p-0 lg:flex"
                                                        onClick={() => setCurrentPage(1)}
                                                        disabled={currentPage === 1}
                                                    >
                                                        <span className="sr-only">Go to first page</span>
                                                        <IconChevronsLeft className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        className="h-8 w-8 p-0"
                                                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                                        disabled={currentPage === 1}
                                                    >
                                                        <span className="sr-only">Go to previous page</span>
                                                        <IconChevronLeft className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        className="h-8 w-8 p-0"
                                                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                                        disabled={currentPage === totalPages || totalPages === 0}
                                                    >
                                                        <span className="sr-only">Go to next page</span>
                                                        <IconChevronRight className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        className="hidden h-8 w-8 p-0 lg:flex"
                                                        onClick={() => setCurrentPage(totalPages)}
                                                        disabled={currentPage === totalPages || totalPages === 0}
                                                    >
                                                        <span className="sr-only">Go to last page</span>
                                                        <IconChevronsRight className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
