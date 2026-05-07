"use client"

import { useEffect, useRef, useState } from "react"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { PermissionGate } from "@/components/auth/PermissionGate"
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
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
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
    Trash2,
    ChevronLeft,
    ChevronsUpDown,
    Search,
} from "lucide-react"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"
import { cn } from "@/lib/utils"
import { CURRENCIES_DATA, getCurrencySymbol } from "@/utils/currencyUtils"

export default function CurrencySettingsPage() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const { currencies, loading } = useAppSelector((state) => state.currency)

    const [isModalOpen, setIsModalOpen] = useState(false)
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add')
    const [currencyToEdit, setCurrencyToEdit] = useState<Currency | null>(null)
    const [currencySelectOpen, setCurrencySelectOpen] = useState(false)
    const [currencySearch, setCurrencySearch] = useState("")
    const currencySelectRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!currencySelectOpen) return
        const handler = (e: MouseEvent) => {
            if (currencySelectRef.current && !currencySelectRef.current.contains(e.target as Node)) {
                setCurrencySelectOpen(false)
            }
        }
        document.addEventListener("mousedown", handler)
        return () => document.removeEventListener("mousedown", handler)
    }, [currencySelectOpen])

    const [deletePopoverOpenId, setDeletePopoverOpenId] = useState<number | string | null>(null)
    const [openDropdownId, setOpenDropdownId] = useState<number | string | null>(null)

    const [isSubmittingForm, setIsSubmittingForm] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [isUpdatingRate, setIsUpdatingRate] = useState<number | string | null>(null)
    const [formErrors, setFormErrors] = useState<{ currencyName?: string; currencyCode?: string; conversionRate?: string }>({})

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
        setFormErrors({})
        setCurrencySelectOpen(false)
        setCurrencySearch("")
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
        setFormErrors({})
        setCurrencySelectOpen(false)
        setCurrencySearch("")
        setIsModalOpen(true)
    }

    const handleSubmitModal = async () => {
        const errors: typeof formErrors = {}
        if (!newCurrency.currencyName.trim()) errors.currencyName = "Currency name is required"
        if (!newCurrency.currencyCode.trim()) errors.currencyCode = "ISO code is required"
        if (!newCurrency.conversionRate) errors.conversionRate = "Conversion rate is required"
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors)
            return
        }
        setFormErrors({})
        setIsSubmittingForm(true)
        try {
            if (modalMode === 'add') {
                await dispatch(createCurrency(newCurrency)).unwrap()
                await dispatch(fetchCurrencyList())
                toast.success("Currency added successfully")
            } else if (modalMode === 'edit' && currencyToEdit) {

                await dispatch(updateFullCurrency({ id: currencyToEdit.id, payload: newCurrency })).unwrap()

                toast.success("Currency updated successfully")
            }
            setIsModalOpen(false)
            setNewCurrency({ currencyName: "", currencyCode: "", conversionRate: "" })

        } catch (err: any) {
            toast.error(err || `Failed to ${modalMode} currency`)
        } finally {
            setIsSubmittingForm(false)
        }
    }

    const handleDelete = async (id: number | string, name: string) => {
        setIsDeleting(true)
        try {
            await dispatch(deleteCurrency(id)).unwrap()
            toast.success(`${name} deleted`)
            setDeletePopoverOpenId(null)

            dispatch(fetchCurrencyList())
        } catch (err: any) {
            toast.error(err || "Failed to delete currency")
        } finally {
            setIsDeleting(false)
        }
    }

    const handleUpdateRate = async (id: number | string) => {
        if (!editRate) return

        setIsUpdatingRate(id)
        try {
            await dispatch(updateCurrencyRate({ id, conversionRate: editRate })).unwrap()
            toast.success("Conversion rate updated")
            setEditingId(null)
            setEditRate("")
        } catch (err: any) {
            toast.error(err || "Failed to update rate")
        } finally {
            setIsUpdatingRate(null)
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
        <SidebarInset className="bg-white max-h-[95vh]">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate("/settings")}
                        className="gap-1 text-muted-foreground hover:text-foreground font-medium text-xs h-7 px-2"
                    >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Settings
                    </Button>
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
                    <div className="max-w-350 mx-auto w-full p-6">
                        <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sticky top-0 z-10 bg-white py-2 ">
                                <div>
                                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Currency Management</h1>
                                    <p className="text-sm text-slate-500 mt-1">Configure supported currencies for projects, contracts, and payments. All transactions reference these rates relative to INR.</p>
                                </div>

                                <div className="flex items-center gap-2">
                                    {/* <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => dispatch(fetchCurrencyList())}
                                        disabled={loading}
                                        className="h-9 gap-2 border-slate-200"
                                    >
                                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                                        Refresh
                                    </Button> */}

                                    <Dialog open={isModalOpen} onOpenChange={(open) => {
                                        if (!open) setIsModalOpen(false)
                                    }}>
                                        <PermissionGate module="Currency_Management" permissionKey="can_change_currency">
                                        <DialogTrigger asChild>
                                            <Button className="h-9 gap-2 bg-slate-900 text-white hover:bg-slate-800" onClick={openAddModal}>
                                                <Plus className="h-4 w-4" />
                                                Add Currency
                                            </Button>
                                        </DialogTrigger>
                                        </PermissionGate>
                                        <DialogContent className="sm:max-w-[425px]">
                                            <DialogHeader>
                                                <DialogTitle>{modalMode === 'add' ? 'Add New Currency' : 'Edit Currency Details'}</DialogTitle>
                                                <DialogDescription>
                                                    {modalMode === 'add' ? 'Define a new currency.' : 'Modify the core details of this currency framework.'} Rates are relative to 1 unit = X INR.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <div className="grid gap-4 py-4">
                                                {/* Currency searchable select */}
                                                <div className="space-y-2">
                                                    <Label>Currency</Label>
                                                    <div className="relative" ref={currencySelectRef}>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            role="combobox"
                                                            aria-expanded={currencySelectOpen}
                                                            onClick={() => setCurrencySelectOpen((v) => !v)}
                                                            className={cn(
                                                                "w-full justify-between font-normal",
                                                                !newCurrency.currencyCode && "text-muted-foreground",
                                                                (formErrors.currencyName || formErrors.currencyCode) && "border-red-500 focus-visible:ring-red-500"
                                                            )}
                                                        >
                                                            {newCurrency.currencyCode ? (
                                                                <span className="flex items-center gap-2">
                                                                    <span className="font-semibold text-slate-700">{newCurrency.currencyCode}</span>
                                                                    <span className="text-slate-500">— {newCurrency.currencyName}</span>
                                                                </span>
                                                            ) : (
                                                                "Select a currency..."
                                                            )}
                                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                        </Button>
                                                        {currencySelectOpen && (() => {
                                                            const q = currencySearch.trim().toLowerCase()
                                                            const filtered = Object.entries(CURRENCIES_DATA).filter(([code, { name }]) => {
                                                                const alreadyAdded = currencies?.some(c => c.currencyCode === code)
                                                                const isCurrentEdit = modalMode === 'edit' && code === currencyToEdit?.currencyCode
                                                                if (alreadyAdded && !isCurrentEdit) return false
                                                                if (!q) return true
                                                                return code.toLowerCase().includes(q) || name.toLowerCase().includes(q)
                                                            })
                                                            return (
                                                                <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-md border bg-white shadow-lg overflow-hidden">
                                                                    <div className="flex items-center border-b px-3">
                                                                        <Search className="mr-2 h-4 w-4 shrink-0 text-slate-400" />
                                                                        <input
                                                                            autoFocus
                                                                            type="text"
                                                                            value={currencySearch}
                                                                            onChange={(e) => setCurrencySearch(e.target.value)}
                                                                            placeholder="Search by name or code..."
                                                                            className="flex h-10 w-full bg-transparent py-2 text-sm outline-none placeholder:text-slate-400"
                                                                        />
                                                                    </div>
                                                                    <div className="max-h-60 overflow-y-auto p-1">
                                                                        {filtered.length === 0 ? (
                                                                            <div className="py-6 text-center text-sm text-slate-500">No currency found.</div>
                                                                        ) : (
                                                                            filtered.map(([code, { name, symbol }]) => {
                                                                                const isSelected = newCurrency.currencyCode === code
                                                                                return (
                                                                                    <button
                                                                                        type="button"
                                                                                        key={code}
                                                                                        onClick={() => {
                                                                                            setNewCurrency({ ...newCurrency, currencyCode: code, currencyName: name })
                                                                                            setFormErrors((p) => ({ ...p, currencyCode: undefined, currencyName: undefined }))
                                                                                            setCurrencySelectOpen(false)
                                                                                            setCurrencySearch("")
                                                                                        }}
                                                                                        className={cn(
                                                                                            "flex w-full items-center rounded-sm px-2 py-2 text-sm text-left cursor-pointer hover:bg-slate-100 focus:bg-slate-100 outline-none",
                                                                                            isSelected && "bg-slate-100"
                                                                                        )}
                                                                                    >
                                                                                        <Check
                                                                                            className={cn(
                                                                                                "mr-2 h-4 w-4 shrink-0",
                                                                                                isSelected ? "opacity-100 text-slate-700" : "opacity-0"
                                                                                            )}
                                                                                        />
                                                                                        <span className="font-semibold w-12 text-slate-800">{code}</span>
                                                                                        <span className="text-slate-700 truncate flex-1">{name}</span>
                                                                                        <span className="ml-2 text-xs text-slate-500 shrink-0">{symbol}</span>
                                                                                    </button>
                                                                                )
                                                                            })
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            )
                                                        })()}
                                                    </div>
                                                    {(formErrors.currencyName || formErrors.currencyCode) && (
                                                        <p className="text-xs text-red-500">{formErrors.currencyName || formErrors.currencyCode}</p>
                                                    )}
                                                </div>

                                                {/* Conversion rate */}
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
                                                            onChange={(e) => { setNewCurrency({ ...newCurrency, conversionRate: e.target.value }); setFormErrors(p => ({ ...p, conversionRate: undefined })) }}
                                                            className={`pl-8 ${formErrors.conversionRate ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                                                        />
                                                    </div>
                                                    {formErrors.conversionRate && <p className="text-xs text-red-500">{formErrors.conversionRate}</p>}
                                                </div>
                                            </div>
                                            <DialogFooter>
                                                <Button variant="ghost" onClick={() => { setIsModalOpen(false); setFormErrors({}) }} disabled={isSubmittingForm}>
                                                    Cancel
                                                </Button>
                                                <Button
                                                    onClick={handleSubmitModal}
                                                    disabled={isSubmittingForm}
                                                    className="bg-slate-900 text-white hover:bg-slate-800"
                                                >
                                                    {isSubmittingForm && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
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
                                {currencies && [...currencies].sort((a, b) => Number(b.id) - Number(a.id)).map((currency) => (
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
                                                <DropdownMenu
                                                    open={openDropdownId === currency.id}
                                                    onOpenChange={(open) => {
                                                        // Don't close if delete popover is active for this card
                                                        if (!open && deletePopoverOpenId === currency.id) return
                                                        setOpenDropdownId(open ? currency.id : null)
                                                        if (!open) setDeletePopoverOpenId(null)
                                                    }}
                                                >
                                                    <DropdownMenuTrigger asChild>
                                                        <Button
                                                            variant="ghost"
                                                            className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700"
                                                            onClick={() => setOpenDropdownId(currency.id)}
                                                        >
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-52">
                                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                        <DropdownMenuItem onClick={() => { openEditModal(currency); setOpenDropdownId(null) }}>
                                                            <Settings className="mr-2 h-4 w-4 text-slate-500" />
                                                            Edit Currency Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => { startEditing(currency); setOpenDropdownId(null) }}>
                                                            <RefreshCw className="mr-2 h-4 w-4 text-slate-500" />
                                                            Edit Conversion Rate
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <Popover
                                                            open={deletePopoverOpenId === currency.id}
                                                            onOpenChange={(open) => {
                                                                setDeletePopoverOpenId(open ? currency.id : null)
                                                                if (!open) setOpenDropdownId(null)
                                                            }}
                                                        >
                                                            <PopoverTrigger asChild>
                                                                <DropdownMenuItem
                                                                    className="text-red-600 focus:text-red-600"
                                                                    onSelect={(e) => {
                                                                        e.preventDefault()
                                                                        setDeletePopoverOpenId(currency.id)
                                                                    }}
                                                                >
                                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                                    Delete Currency
                                                                </DropdownMenuItem>
                                                            </PopoverTrigger>
                                                            <PopoverContent
                                                                side="left"
                                                                align="start"
                                                                className="w-56 p-4 shadow-xl border-muted-foreground/10"
                                                                onInteractOutside={(e) => e.preventDefault()}
                                                            >
                                                                <div className="space-y-3">
                                                                    <div className="space-y-1">
                                                                        <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Delete Currency</h4>
                                                                        <p className="text-[11px] text-muted-foreground leading-normal font-medium">
                                                                            Are you sure you want to delete <strong>{currency.currencyName}</strong>? This action cannot be undone.
                                                                        </p>
                                                                    </div>
                                                                    <div className="flex items-center gap-2 pt-1 justify-end">
                                                                        <Button
                                                                            variant="outline"
                                                                            size="sm"
                                                                            className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                                                                            onClick={() => { setDeletePopoverOpenId(null); setOpenDropdownId(null) }}
                                                                            disabled={isDeleting}
                                                                        >
                                                                            Cancel
                                                                        </Button>
                                                                        <Button
                                                                            variant="destructive"
                                                                            size="sm"
                                                                            className="h-7 text-[10px] bg-[#EA9697]! font-bold px-3 shadow-sm"
                                                                            onClick={() => handleDelete(currency.id, currency.currencyName)}
                                                                            disabled={isDeleting}
                                                                        >
                                                                            {isDeleting && <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />}
                                                                            Delete
                                                                        </Button>
                                                                    </div>
                                                                </div>
                                                            </PopoverContent>
                                                        </Popover>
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
                                                        <Button
                                                            size="sm"
                                                            onClick={() => handleUpdateRate(currency.id)}
                                                            disabled={isUpdatingRate === currency.id}
                                                            className="flex-1 bg-slate-900 text-white hover:bg-slate-800 h-8"
                                                        >
                                                            {isUpdatingRate === currency.id ? (
                                                                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                                                            ) : (
                                                                <Check className="h-4 w-4 mr-1" />
                                                            )}
                                                            Save
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={cancelEditing}
                                                            disabled={isUpdatingRate === currency.id}
                                                            className="flex-1 h-8"
                                                        >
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
                                                            / {getCurrencySymbol(currency.currencyCode)} 1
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
                    </div>
                </ScrollArea>
            </main>
        </SidebarInset>
    )
}
