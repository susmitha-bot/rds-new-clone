"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import type { Company } from "./company-types"
import { CompanyTable } from "@/components/companies/CompanyTable"
// import { initialCompanies } from "./data"
import { useAppDispatch } from "@/store/hooks"
import { fetchCompanyList } from "@/store/slices/companyslice"

export default function CompaniesPage() {

    const [companies, setCompanies] = useState<Company[]>([])
    console.log("companies", companies);

    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    useEffect(() => {
        dispatch(fetchCompanyList())
            .unwrap()
            .then((data) => {
                console.log("data", data);
                if (data) setCompanies(data);
            })
            .catch((err) => {
                console.error("Failed to fetch companies:", err);
            });
    }, [dispatch]);

    const handleEdit = (company: Company) => {
        navigate(`/companies/${company.id}/edit`)
    }

    const handleDelete = (id: string) => {
        if (confirm("Are you sure you want to delete this company?")) {
            setCompanies(companies.filter(c => c.id !== id))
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

            <div className="flex flex-col gap-8 p-8 max-w-400 mx-auto w-full min-h-screen">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6">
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

                <main className="flex-1">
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
