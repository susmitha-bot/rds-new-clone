import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Loader2 } from "lucide-react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import type { Bank } from "@/components/banks/bank-types"
import { BankTable } from "@/components/banks/BankTable"
import { BankDialog } from "@/components/banks/BankDialog"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchBankList, createBank, updateBank } from "@/store/slices/bankslice"

export default function BanksPage() {
    const dispatch = useAppDispatch()
    const { banks, loading } = useAppSelector((state) => state.bank)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [editingBank, setEditingBank] = useState<Bank | null>(null)

    useEffect(() => {
        dispatch(fetchBankList())
    }, [dispatch])

    const handleAdd = () => {
        setEditingBank(null)
        setDialogOpen(true)
    }

    const handleEdit = (bank: Bank) => {
        setEditingBank(bank)
        setDialogOpen(true)
    }

    const handleDelete = (id: string) => {
        if (confirm("Are you sure you want to delete this bank?")) {
            // setBanks(banks.filter(v => v.id !== id))
            // TODO: Add deleteBank thunk if needed
        }
    }

    const handleSave = async (bank: Bank) => {
        if (editingBank) {
            await dispatch(updateBank({ id: editingBank.id, payload: bank }))
        } else {
            await dispatch(createBank(bank))
        }
        setDialogOpen(false)
    }

    return (
        <SidebarInset className="bg-white">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <h1 className="text-base font-semibold">Banks Management</h1>
                </div>
            </header>

            <div className="flex flex-col gap-8 p-8 w-full min-h-screen">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-primary">Banks</h1>
                            <p className="text-muted-foreground text-sm hidden sm:block">Manage different bank accounts and their details.</p>
                        </div>
                    </div>
                    <Button size={'sm'} onClick={handleAdd} className="gap-2 bg-primary hover:bg-primary/90 shadow-md font-bold h-10 px-5">
                        <Plus className="h-4 w-4" />
                        Add Bank
                    </Button>
                </div>

                <main className="flex-1 relative min-h-[400px]">
                    {loading && (
                        <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/60 backdrop-blur-[2px] transition-all duration-300">
                           <div className="flex flex-col items-center gap-2">
                               <Loader2 className="h-8 w-8 animate-spin text-slate-800" />
                               <p className="text-sm font-medium text-slate-600">Syncing Banks...</p>
                           </div>
                        </div>
                    )}
                    <BankTable
                        data={banks}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                </main>

                <BankDialog
                    open={dialogOpen}
                    onOpenChange={setDialogOpen}
                    onSave={handleSave}
                    editingBank={editingBank}
                />
            </div>
        </SidebarInset>
    )
}
