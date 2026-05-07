import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Loader2 } from "lucide-react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { PermissionGate } from "@/components/auth/PermissionGate"
import type { Bank } from "@/components/banks/bank-types"
import { BankTable } from "@/components/banks/BankTable"
import { BankDialog } from "@/components/banks/BankDialog"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchBankList, createBank, updateBank, deleteBank } from "@/store/slices/bankslice"
import { fetchCompanyList } from "@/store/slices/companyslice"
import { useDebounce } from "@/hooks/use-debounce"
import { CreationSuccessDialog } from "@/components/common/CreationSuccessDialog"
import { useNavigate } from "react-router-dom"

export default function BanksPage() {
    const dispatch = useAppDispatch()
    const { banks, loading, pagination: serverPagination } = useAppSelector((state) => state.bank)
    const { companies } = useAppSelector((state) => state.company)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [editingBank, setEditingBank] = useState<Bank | null>(null)
    const [pagination, setPagination] = useState({
        pageIndex: 0,
        pageSize: 10,
    })
    const [search, setSearch] = useState("")
    const [columnFilters, setColumnFilters] = useState<any[]>([])
    const debouncedSearch = useDebounce(search, 500)
    const [showSuccessDialog, setShowSuccessDialog] = useState(false)
    const [createdBank, setCreatedBank] = useState<any>(null)
    const navigate = useNavigate()

    useEffect(() => {
        dispatch(fetchBankList({
            page: pagination.pageIndex + 1,
            limit: pagination.pageSize,
            search: debouncedSearch,
            filters: columnFilters
        }))
    }, [dispatch, pagination.pageIndex, pagination.pageSize, debouncedSearch, columnFilters])

    useEffect(() => {
        dispatch(fetchCompanyList({ limit: 1000 }))
    }, [dispatch])

    const resetForm = () => {
        setCreatedBank(null)
        setEditingBank(null)
        setDialogOpen(true)
        setShowSuccessDialog(false)
    }

    const handleAdd = () => {
        setEditingBank(null)
        setDialogOpen(true)
    }

    const handleEdit = (bank: Bank) => {
        setEditingBank(bank)
        setDialogOpen(true)
    }

    const handleDelete = (id: string | number) => {
        dispatch(deleteBank(id))
    }

    const handleSave = async (bank: Bank) => {
        if (editingBank) {
            await dispatch(updateBank({ id: editingBank.id!, payload: bank }))
        } else {
            const result = await dispatch(createBank(bank)).unwrap()
            setCreatedBank(result)
            setShowSuccessDialog(true)
        }
        setDialogOpen(false)
    }

    return (
        <SidebarInset className="bg-white h-[95vh] overflow-hidden">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <h1 className="text-base font-semibold">Banks Management</h1>
                </div>
            </header>

            <div className="flex flex-col gap-4 p-6 pb-0 max-w-400 mx-auto w-full h-[calc(100vh-3rem)] overflow-hidden">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-primary">Banks</h1>
                            <p className="text-muted-foreground text-sm hidden sm:block">Manage different bank accounts and their details.</p>
                        </div>
                    </div>
                    <PermissionGate module="Bank_Management" permissionKey="can_change_bank">
                        <Button size={'sm'} onClick={handleAdd} className="gap-2 bg-primary hover:bg-primary/90 shadow-md font-bold h-10 px-5">
                            <Plus className="h-4 w-4" />
                            Add Bank
                        </Button>
                    </PermissionGate>
                </div>

                <main className="flex-1 min-h-0 overflow-hidden pt-2 relative">
                    {loading && (
                        <div className="absolute inset-0 z-20 bg-white/60 transition-all duration-300">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2">
                                <Loader2 className="h-8 w-8 animate-spin text-slate-800" />
                                <p className="text-sm font-medium text-slate-600">Syncing Banks...</p>
                            </div>
                        </div>
                    )}
                    <BankTable
                        data={banks}
                        companies={companies}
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

                <BankDialog
                    open={dialogOpen}
                    onOpenChange={setDialogOpen}
                    onSave={handleSave}
                    editingBank={editingBank}
                />

                {createdBank && (
                    <CreationSuccessDialog
                        open={showSuccessDialog}
                        onOpenChange={setShowSuccessDialog}
                        title="Bank Registered!"
                        message={`Bank account ending in ...${createdBank.accountNumber?.slice(-4) || ''} has been added.`}
                        details={[
                            { label: "Bank Name", value: createdBank.name },
                            { label: "Account No", value: createdBank.accountNumber, isMono: true },
                            { label: "Branch", value: createdBank.branch },
                            { label: "Company", value: companies.find(c => c.id === createdBank.companyId)?.name || "N/A" }
                        ]}
                        onViewDetails={() => {
                            setShowSuccessDialog(false)
                            navigate(`/banks/${createdBank.id}`)
                        }}
                        onBackToList={() => {
                            setShowSuccessDialog(false)
                        }}
                        onClose={resetForm}
                    />
                )}
            </div>
        </SidebarInset>
    )
}
