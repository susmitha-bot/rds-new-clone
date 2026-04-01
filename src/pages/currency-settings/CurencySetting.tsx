"use client"

import { useEffect, useState } from "react"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import {
    fetchCurrencyList,
    createCurrency,
    updateCurrencyRate,
    updateFullCurrency,
    deleteCurrency
} from "@/store/slices/currencyslice"
import type { Currency } from "@/store/slices/currencyslice"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog"
import {
    Plus,
    RefreshCw,
    Coins,
    Check,
    X,
    Globe,
    Loader2,
    MoreVertical,
    Settings,
    Trash2
} from "lucide-react"
import { toast } from "sonner"

export default function CurrencySettingsPage() {
    const dispatch = useAppDispatch()
    const { currencies, loading } = useAppSelector((state) => state.currency)

    const [isModalOpen, setIsModalOpen] = useState(false)
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add')
    const [currencyToEdit, setCurrencyToEdit] = useState<Currency | null>(null)
    const [currencyToDelete, setCurrencyToDelete] = useState<Currency | null>(null)

    const [newCurrency, setNewCurrency] = useState<Omit<Currency, 'id'>>({
        currencyName: "",
        currencyCode: "",
        conversionRate: ""
    })

    const [editingId, setEditingId] = useState<number | string | null>(null)
    const [editRate, setEditRate] = useState<number | string>("")

    useEffect(() => {
        dispatch(fetchCurrencyList())
    }, [dispatch])

    const openAddModal = () => {
        setModalMode('add')
        setNewCurrency({ currencyName: "", currencyCode: "", conversionRate: "" })
        setIsModalOpen(true)
    }

    const openEditModal = (currency: Currency) => {
        setModalMode('edit')
        setCurrencyToEdit(currency)
        setNewCurrency({
            currencyName: currency.currencyName,
            currencyCode: currency.currencyCode,
            conversionRate: currency.conversionRate
        })
        setIsModalOpen(true)
    }

    const handleSubmitModal = async () => {
        if (!newCurrency.currencyName || !newCurrency.currencyCode || !newCurrency.conversionRate) {
            toast.error("Please fill in all fields")
            return
        }

        try {
            if (modalMode === 'add') {
                await dispatch(createCurrency(newCurrency)).unwrap()
                toast.success("Currency added successfully")
            } else if (modalMode === 'edit' && currencyToEdit) {
                await dispatch(updateFullCurrency({ id: currencyToEdit.id, payload: newCurrency })).unwrap()
                toast.success("Currency updated successfully")
            }
            setIsModalOpen(false)
            setNewCurrency({ currencyName: "", currencyCode: "", conversionRate: "" })
            dispatch(fetchCurrencyList())
        } catch (err: any) {
            toast.error(err || `Failed to ${modalMode} currency`)
        }
    }

    const handleDelete = async () => {
        if (!currencyToDelete) return
        try {
            await dispatch(deleteCurrency(currencyToDelete.id)).unwrap()
            toast.success("Currency deleted")
            setCurrencyToDelete(null)
            dispatch(fetchCurrencyList())
        } catch (err: any) {
            toast.error(err || "Failed to delete currency")
        }
    }

    const handleUpdateRate = async (id: number | string) => {
        if (!editRate) return

        try {
            await dispatch(updateCurrencyRate({ id, conversionRate: editRate })).unwrap()
            toast.success("Conversion rate updated")
            setEditingId(null)
            setEditRate("")
        } catch (err: any) {
            toast.error(err || "Failed to update rate")
        }
    }

    const startEditing = (currency: Currency) => {
        setEditingId(currency.id)
        setEditRate(currency.conversionRate)
    }

    const cancelEditing = () => {
        setEditingId(null)
        setEditRate("")
    }

    return (
        <SidebarInset className="overflow-hidden">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator
                        orientation="vertical"
                        className="mx-2 data-[orientation=vertical]:h-4"
                    />
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold tracking-tight cursor-pointer transition-colors text-slate-900">
                            Currency Settings
                        </span>
                    </div>
                </div>
            </header>

            <main className="flex-1 h-[calc(100vh-48px)] overflow-hidden">
                <ScrollArea className="h-full">
                    <div className="mx-auto p-6 lg:p-10">
                        <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">System Currencies</h1>
                                    <p className="text-sm text-slate-500 mt-1">Manage global conversion rates referenced across the application.</p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => dispatch(fetchCurrencyList())}
                                        disabled={loading}
                                        className="h-9 gap-2 border-slate-200"
                                    >
                                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                                        Refresh
                                    </Button>

                                    <Dialog open={isModalOpen} onOpenChange={(open) => {
                                        if (!open) setIsModalOpen(false)
                                    }}>
                                        <DialogTrigger asChild>
                                            <Button className="h-9 gap-2 bg-slate-900 text-white hover:bg-slate-800" onClick={openAddModal}>
                                                <Plus className="h-4 w-4" />
                                                Add Currency
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-[425px]">
                                            <DialogHeader>
                                                <DialogTitle>{modalMode === 'add' ? 'Add New Currency' : 'Edit Currency Details'}</DialogTitle>
                                                <DialogDescription>
                                                    {modalMode === 'add' ? 'Define a new currency.' : 'Modify the core details of this currency framework.'} Rates are relative to 1 unit = X INR.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <div className="grid gap-4 py-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="name">Currency Name</Label>
                                                    <Input
                                                        id="name"
                                                        placeholder="e.g. United States Dollar"
                                                        value={newCurrency.currencyName}
                                                        onChange={(e) => setNewCurrency({ ...newCurrency, currencyName: e.target.value })}
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="code">ISO Code</Label>
                                                        <Input
                                                            id="code"
                                                            placeholder="USD"
                                                            maxLength={3}
                                                            value={newCurrency.currencyCode}
                                                            onChange={(e) => setNewCurrency({ ...newCurrency, currencyCode: e.target.value.toUpperCase() })}
                                                            className="uppercase"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="rate">Rate (INR)</Label>
                                                        <div className="relative">
                                                            <div className="absolute left-3 inset-y-0 flex items-center pointer-events-none">
                                                                <span className="text-slate-500">₹</span>
                                                            </div>
                                                            <Input
                                                                id="rate"
                                                                type="number"
                                                                placeholder="83.50"
                                                                step="0.01"
                                                                value={newCurrency.conversionRate}
                                                                onChange={(e) => setNewCurrency({ ...newCurrency, conversionRate: e.target.value })}
                                                                className="pl-8"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <DialogFooter>
                                                <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                                                <Button onClick={handleSubmitModal} className="bg-slate-900 text-white hover:bg-slate-800">
                                                    {modalMode === 'add' ? 'Add Currency' : 'Save Changes'}
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </div>
                            </div>

                            {loading && !currencies?.length && (
                                <div className="flex items-center justify-center py-12">
                                    <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {currencies && currencies.map((currency) => (
                                    <div
                                        key={currency.id}
                                        className="group bg-white border rounded-xl p-5 shadow-sm hover:shadow-md transition-all relative flex flex-col"
                                    >
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div>
                                                    <h3 className="text-base font-bold text-slate-900">{currency.currencyName}</h3>
                                                    <Badge variant="secondary" className="mt-1 text-[10px] bg-slate-50 text-slate-500">
                                                        ISO: {currency.currencyCode}
                                                    </Badge>
                                                </div>
                                            </div>

                                            {editingId !== currency.id && (
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700">
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-52">
                                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                        <DropdownMenuItem onClick={() => openEditModal(currency)}>
                                                            <Settings className="mr-2 h-4 w-4 text-slate-500" />
                                                            Edit Currency Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => startEditing(currency)}>
                                                            <RefreshCw className="mr-2 h-4 w-4 text-slate-500" />
                                                            Edit Conversion Rate
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => setCurrencyToDelete(currency)}>
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Delete Currency
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            )}
                                        </div>

                                        <div className="flex-1">
                                            {editingId === currency.id ? (
                                                <div className="mt-2 space-y-3">
                                                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Update Base Multiplier</p>
                                                    <div className="relative">
                                                        <div className="absolute left-3 inset-y-0 flex items-center pointer-events-none">
                                                            <span className="font-semibold text-slate-400">₹</span>
                                                        </div>
                                                        <Input
                                                            type="number"
                                                            step="0.01"
                                                            value={editRate}
                                                            onChange={(e) => setEditRate(e.target.value)}
                                                            className="pl-7 bg-slate-50 border-slate-200 focus-visible:ring-1 focus-visible:ring-slate-900"
                                                            autoFocus
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') handleUpdateRate(currency.id)
                                                                if (e.key === 'Escape') cancelEditing()
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Button size="sm" onClick={() => handleUpdateRate(currency.id)} className="flex-1 bg-slate-900 text-white hover:bg-slate-800 h-8">
                                                            <Check className="h-4 w-4 mr-1" /> Save
                                                        </Button>
                                                        <Button size="sm" variant="outline" onClick={cancelEditing} className="flex-1 h-8">
                                                            <X className="h-4 w-4 mr-1" /> Cancel
                                                        </Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Conversion Rate</p>
                                                    <div className="flex items-baseline gap-1">
                                                        <span className="text-2xl font-bold text-slate-900 tracking-tight">
                                                            ₹{Number(currency.conversionRate).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                                                        </span>
                                                        <span className="text-sm font-medium text-slate-500">
                                                            / 1 {currency.currencyCode}
                                                        </span>
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        {editingId !== currency.id && (
                                            <div className="mt-6 pt-4 border-t flex items-center text-xs font-medium text-slate-500">
                                                <Globe className="h-4 w-4 mr-2 text-slate-400" />
                                                Global financial reference
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {!loading && (!currencies || currencies.length === 0) && (
                                    <div className="col-span-full py-12 text-center border-2 border-dashed rounded-xl border-slate-200">
                                        <Coins className="h-8 w-8 text-slate-300 mx-auto mb-3" />
                                        <h3 className="text-sm font-bold text-slate-900">No currencies listed</h3>
                                        <p className="text-xs text-slate-500 mt-1">Add your first currency to get started.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <Dialog open={!!currencyToDelete} onOpenChange={(open) => !open && setCurrencyToDelete(null)}>
                            <DialogContent className="sm:max-w-[400px]">
                                <DialogHeader>
                                    <DialogTitle>Delete Currency?</DialogTitle>
                                    <DialogDescription>
                                        Are you sure you want to delete <strong>{currencyToDelete?.currencyName}</strong> from the system?
                                        This action cannot be undone and may affect associated financial records.
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter className="mt-4 gap-2 sm:gap-0">
                                    <Button variant="ghost" onClick={() => setCurrencyToDelete(null)}>Cancel</Button>
                                    <Button variant="destructive" onClick={handleDelete}>Delete Currency</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </ScrollArea>
            </main>
        </SidebarInset>
    )
}
