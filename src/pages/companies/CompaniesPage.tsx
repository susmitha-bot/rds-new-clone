"use client"

import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Plus, Loader2 } from "lucide-react"
import type { Company } from "./company-types"
import { CompanyTable } from "@/components/companies/CompanyTable"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCompanyList } from "@/store/slices/companyslice"

export default function CompaniesPage() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { companies, loading } = useAppSelector((state) => state.company);

    useEffect(() => {
        dispatch(fetchCompanyList());
    }, [dispatch]);

    const handleEdit = (company: Company) => {
        navigate(`/companies/${company.id}/edit`)
    }

    const handleDelete = () => {
        if (confirm("Are you sure you want to delete this company?")) {
            // TODO: dispatch(deleteCompany(id))
        }
    }

    return (
        <SidebarInset className="bg-white">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <h1 className="text-base font-semibold">Companies Management</h1>
                </div>
            </header>

            <div className="flex flex-col gap-6 p-6 pb-0 max-w-400 mx-auto w-full h-[calc(100vh-3rem)] overflow-hidden">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-4 shrink-0">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-primary">Companies</h1>
                            <p className="text-muted-foreground text-sm hidden sm:block">Manage registered companies, tax details, and banking information.</p>
                        </div>
                    </div>
                    <Button onClick={() => navigate("/create-company")} className="gap-2 bg-slate-900 text-white hover:bg-slate-800">
                        <Plus className="h-4 w-4" />
                        Add Company
                    </Button>
                </div>

                <main className="flex-1 min-h-0 overflow-hidden relative">
                    {loading && (
                        <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/60 backdrop-blur-[2px] transition-all duration-300">
                           <div className="flex flex-col items-center gap-2">
                               <Loader2 className="h-8 w-8 animate-spin text-slate-800" />
                               <p className="text-sm font-medium text-slate-600">Fetching Companies...</p>
                           </div>
                        </div>
                    )}
                    <CompanyTable
                        data={companies}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                </main>
            </div>
        </SidebarInset>
    )
}
