"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Plus, Loader2 } from "lucide-react"
import { PermissionGate } from "@/components/auth/PermissionGate"
import type { Company } from "./company-types"
import { CompanyTable } from "@/components/companies/CompanyTable"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCompanyList, changeCompanyStatus } from "@/store/slices/companyslice"
import { useDebounce } from "@/hooks/use-debounce"

export default function CompaniesPage() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { companies, loading, pagination: serverPagination } = useAppSelector((state) => state.company);
    const [pagination, setPagination] = useState({
        pageIndex: 0,
        pageSize: 10,
    });
    const [search, setSearch] = useState("");
    const [columnFilters, setColumnFilters] = useState<any[]>([]);
    const debouncedSearch = useDebounce(search, 500);

    useEffect(() => {
        dispatch(fetchCompanyList({ 
            page: pagination.pageIndex + 1, 
            limit: pagination.pageSize,
            search: debouncedSearch,
            filters: columnFilters
        }));
    }, [dispatch, pagination.pageIndex, pagination.pageSize, debouncedSearch, columnFilters]);

    const handleEdit = (company: Company) => {
        navigate(`/companies/${company.id}/edit`)
    }

    const handleDelete = () => {
        if (confirm("Are you sure you want to delete this company?")) {
            // TODO: dispatch(deleteCompany(id))
        }
    }

    const handleStatusChange = async (id: string, status: string) => {
        await dispatch(changeCompanyStatus({ id, status }))
        dispatch(fetchCompanyList({
            page: pagination.pageIndex + 1,
            limit: pagination.pageSize,
            search: debouncedSearch,
            filters: columnFilters
        }))
    }

    return (
        <SidebarInset className="bg-white max-h-[95vh]">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <h1 className="text-base font-semibold">Companies Management</h1>
                </div>
            </header>

            <div className="flex flex-col gap-4 p-6 pb-0 max-w-400 mx-auto w-full h-[calc(100vh-3rem)] overflow-y-auto">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-4 shrink-0">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-primary">Companies</h1>
                            <p className="text-muted-foreground text-sm hidden sm:block">Manage registered companies, tax details, and banking information.</p>
                        </div>
                    </div>
                    <PermissionGate module="Company_Management" permissionKey="can_change_company">
                        <Button onClick={() => navigate("/create-company")} className="gap-2 bg-slate-900 text-white hover:bg-slate-800">
                            <Plus className="h-4 w-4" />
                            Add Company
                        </Button>
                    </PermissionGate>
                </div>

                <main className="flex-1 min-h-0 pt-1 overflow-hidden relative">
                    {loading && (
                        <div className="absolute inset-0 z-20 bg-white/60 transition-all duration-300">
                           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2">
                               <Loader2 className="h-8 w-8 animate-spin text-slate-800" />
                               <p className="text-sm font-medium text-slate-600">Fetching Companies...</p>
                           </div>
                        </div>
                    )}
                    <CompanyTable
                        data={companies}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onStatusChange={handleStatusChange}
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
