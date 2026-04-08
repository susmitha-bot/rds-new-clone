"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Plus, Loader2 } from "lucide-react"

import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchEmployeeList, deleteEmployee } from "@/store/slices/employeeslice"
import { useDebounce } from "@/hooks/use-debounce"
import { EmployeeTable } from "@/components/employees/EmployeeTable"
import { toast } from "sonner"
import type { Employee } from "@/pages/employees/employee-types"

export default function EmployeesPage() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const { employees, loading, pagination: serverPagination } = useAppSelector((state) => state.employee)
    
    const [pagination, setPagination] = useState({
        pageIndex: 0,
        pageSize: 10,
    })
    const [search, setSearch] = useState("")
    const [columnFilters, setColumnFilters] = useState<any[]>([])
    const debouncedSearch = useDebounce(search, 500)

    useEffect(() => {
        dispatch(fetchEmployeeList({ 
            page: pagination.pageIndex + 1, 
            limit: pagination.pageSize,
            search: debouncedSearch
            // Note: Server-side filtering not explicitly implemented in backend URL yet, but can be added:
            // filters: columnFilters
        }))
    }, [dispatch, pagination.pageIndex, pagination.pageSize, debouncedSearch])

    const handleEdit = (employee: Employee) => {
        navigate(`/employees/${employee.id}/edit`)
    }

    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to delete this employee?")) {
            try {
                await dispatch(deleteEmployee(id)).unwrap()
                toast.success("Employee deleted successfully")
            } catch (err) {
                toast.error("Failed to delete employee")
            }
        }
    }

    return (
        <SidebarInset className="bg-white max-h-[95vh]">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <h1 className="text-base font-semibold">Employees Management</h1>
                </div>
            </header>

            <div className="flex flex-col gap-4 p-6 pb-0 max-w-400 mx-auto w-full h-[calc(100vh-3rem)] overflow-y-auto">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-4 shrink-0">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-primary">Employees</h1>
                            <p className="text-muted-foreground text-sm hidden sm:block">Manage registered employees, their roles, and status.</p>
                        </div>
                    </div>
                    <Button onClick={() => navigate("/employees/add")} className="gap-2 bg-slate-900 text-white hover:bg-slate-800">
                        <Plus className="h-4 w-4" />
                        Add Member
                    </Button>
                </div>

                <main className="flex-1 min-h-0 pt-1 overflow-hidden relative">
                    {loading && (
                        <div className="absolute inset-0 z-20 bg-white/60 transition-all duration-300">
                           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2">
                               <Loader2 className="h-8 w-8 animate-spin text-slate-800" />
                               <p className="text-sm font-medium text-slate-600">Fetching Employees...</p>
                           </div>
                        </div>
                    )}
                    <EmployeeTable
                        data={employees}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        pageCount={serverPagination?.totalPages || 1}
                        rowCount={serverPagination?.total || 0}
                        pagination={pagination}
                        onPaginationChange={setPagination}
                        search={search}
                        onSearchChange={setSearch}
                        columnFilters={columnFilters}
                        onColumnFiltersChange={setColumnFilters}
                    />
                </main>
            </div>
        </SidebarInset>
    )
}
