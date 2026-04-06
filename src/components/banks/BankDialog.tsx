import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Trash2, Building2 } from "lucide-react"
import type { Bank } from "./bank-types"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCompanyList } from "@/store/slices/companyslice"

interface BankDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSave: (bank: Bank) => void
    editingBank: Bank | null
    isSubmitting?: boolean
}

export function BankDialog({ open, onOpenChange, onSave, editingBank, isSubmitting }: BankDialogProps) {

    const [formData, setFormData] = useState<Partial<Bank>>({ customFields: [] })
    const [newFieldName, setNewFieldName] = useState("")
    const [newFieldType, setNewFieldType] = useState("text")
    const [showErrors, setShowErrors] = useState(false)
    const dispatch = useAppDispatch();
    const { companies } = useAppSelector((state) => state.company);
    console.log("editingBank", editingBank,formData);

    useEffect(() => {
        dispatch(fetchCompanyList({})).unwrap().catch((err: any) => {
            console.error("Failed to fetch company list:", err);
        });
    }, [dispatch]);

    useEffect(() => {
        setShowErrors(false)
        if (editingBank) {
            setFormData({
                ...editingBank,
                customFields: editingBank.customFields || []
            })
        } else {
            setFormData({
                id: crypto.randomUUID(),
                customFields: []
            })
        }
    }, [editingBank, open])

    const handleAddNewField = () => {
        if (!newFieldName.trim()) return;
        setFormData(prev => ({
            ...prev,
            customFields: [
                ...(prev.customFields || []),
                { id: crypto.randomUUID(), name: newFieldName, type: newFieldType, value: '' }
            ]
        }))
        setNewFieldName("")
        setNewFieldType("text")
    }

    const handleUpdateCustomField = (id: string, field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            customFields: prev.customFields?.map(f => f.id === id ? { ...f, [field]: value } : f) || []
        }))
    }

    const handleRemoveCustomField = (id: string) => {
        setFormData(prev => ({
            ...prev,
            customFields: prev.customFields?.filter(f => f.id !== id) || []
        }))
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.companyId) {
            setShowErrors(true);
            return;
        }

        // Strip the company object and swiftCode from the payload as requested
        const { company, swiftCode: _swiftCode, ...formDataWithoutInternal } = formData as any;

        let payload: Bank

        if (editingBank) {
            // Editing: handle custom fields specifically
            payload = {
                ...formDataWithoutInternal,
                customFields: (formData.customFields || []).map(field => {
                    // Check if this field existed in the original data
                    const isExisting = editingBank.customFields?.some(f => f.id === field.id);
                    if (isExisting) {
                        return field as any;
                    } else {
                        // Strip ID for newly added custom fields
                        const { id: _newFieldId, ...rest } = field;
                        return rest as any;
                    }
                })
            }
        } else {
            // Creating: strip the client-generated id from the bank and from each custom field
            const { id: _bankId, ...bankWithoutId } = formDataWithoutInternal
            payload = {
                ...bankWithoutId,
                customFields: (formData.customFields || []).map(({ id: _fieldId, ...rest }) => rest as any)
            }
        }

        onSave(payload as Bank)
        onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] gap-0 p-0 overflow-hidden">
                <DialogHeader className="bg-slate-50 px-6 py-4 border-b border-slate-100">
                    <DialogTitle className="text-lg font-bold text-slate-800">
                        {editingBank ? 'Edit Bank Details' : 'Add New Bank'}
                    </DialogTitle>
                    <p className="text-xs text-slate-500 font-medium">
                        Fill in the bank information below. Mandatory fields are marked with an asterisk (*).
                    </p>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="flex flex-col">
                    <div className="p-6 max-h-[65vh] overflow-y-auto">
                        <div className="grid gap-6">

                            {/* Company Selection */}
                            <div className={`bg-slate-50 border rounded-lg p-4 mb-2 transition-all duration-200 ${showErrors && !formData.companyId ? 'border-red-200 bg-red-50/30 ring-1 ring-red-100' : 'border-slate-200'}`}>
                                <Label htmlFor="companyId" className={`text-xs font-bold flex items-center gap-2 mb-3 transition-colors ${showErrors && !formData.companyId ? 'text-red-600' : 'text-slate-700'}`}>
                                    <Building2 className={`w-4 h-4 ${showErrors && !formData.companyId ? 'text-red-500' : 'text-primary'}`} />
                                    Associated Company *
                                </Label>
                                <Select
                                    value={formData.companyId || ""}
                                    onValueChange={(val) => {
                                        setFormData({ ...formData, companyId: val });
                                        if (showErrors) setShowErrors(false);
                                    }}
                                >
                                    <SelectTrigger className={`w-full bg-white h-10 shadow-sm transition-all ${showErrors && !formData.companyId ? 'border-red-500 ring-1 ring-red-500/20 focus:ring-red-500/40' : 'border-slate-200'}`}>
                                        <SelectValue placeholder="Select a company" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {companies.map(company => (
                                            <SelectItem key={company.id} value={company.id} className="font-medium">
                                                {company.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {showErrors && !formData.companyId && (
                                    <p className="text-[10px] text-red-500 font-bold mt-2 animate-in fade-in slide-in-from-top-1">
                                        Please select an associated company to proceed
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="ifscCode" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">IFSC Code (Optional)</Label>
                                    <Input
                                        id="ifscCode"
                                        value={formData.ifscCode || ''}
                                        onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value })}
                                        placeholder="e.g. HDFC0001234"
                                        className="h-9 text-xs font-medium bg-slate-50 border-slate-200 focus-visible:ring-1 focus-visible:ring-slate-400 focus-visible:bg-white transition-colors"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="accountNumber" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Account Number *</Label>
                                    <Input
                                        id="accountNumber"
                                        value={formData.accountNumber || ''}
                                        onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                                        placeholder="XXXXXXXX"
                                        required
                                        className="h-9 text-xs font-medium bg-slate-50 border-slate-200 focus-visible:ring-1 focus-visible:ring-slate-400 focus-visible:bg-white transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="branch" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Branch Name / Area *</Label>
                                    <Input
                                        id="branch"
                                        value={formData.branch || ''}
                                        onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                                        placeholder="e.g. Sydney CBD"
                                        required
                                        className="h-9 text-xs font-medium bg-slate-50 border-slate-200 focus-visible:ring-1 focus-visible:ring-slate-400 focus-visible:bg-white transition-colors"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Bank Name *</Label>
                                    <Input
                                        id="name"
                                        value={formData.name || ''}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="e.g. Commonwealth Bank"
                                        required
                                        className="h-9 text-xs font-medium bg-slate-50 border-slate-200 focus-visible:ring-1 focus-visible:ring-slate-400 focus-visible:bg-white transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="accountName" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Account Name *</Label>
                                <Input
                                    id="accountName"
                                    value={formData.accountName || ''}
                                    onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                                    placeholder="e.g. RDS Design Pty Ltd"
                                    required
                                    className="h-9 text-xs font-medium bg-slate-50 border-slate-200 focus-visible:ring-1 focus-visible:ring-slate-400 focus-visible:bg-white transition-colors"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="swiftCode" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">SWIFT Code (Optional)</Label>
                                    <Input
                                        id="swiftCode"
                                        value={formData.swiftCode || ''}
                                        onChange={(e) => setFormData({ ...formData, swiftCode: e.target.value })}
                                        placeholder="e.g. CTBAAU2S"
                                        className="h-9 text-xs font-medium bg-slate-50 border-slate-200 focus-visible:ring-1 focus-visible:ring-slate-400 focus-visible:bg-white transition-colors"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="ibsRoutingCode" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">IBS / Routing Code (Optional)</Label>
                                    <Input
                                        id="ibsRoutingCode"
                                        value={formData.ibsRoutingCode || ''}
                                        onChange={(e) => setFormData({ ...formData, ibsRoutingCode: e.target.value })}
                                        placeholder="e.g. 062-000"
                                        className="h-9 text-xs font-medium bg-slate-50 border-slate-200 focus-visible:ring-1 focus-visible:ring-slate-400 focus-visible:bg-white transition-colors"
                                    />
                                </div>
                            </div>

                            {/* Custom Fields Rendered as Normal Inputs */}
                            {formData.customFields && formData.customFields.length > 0 && (
                                <>
                                    <div className="col-span-full h-px bg-slate-100 my-1" />
                                    <div className="grid grid-cols-2 gap-4 col-span-full">
                                        {formData.customFields.map((field) => (
                                            <div key={field.id} className="space-y-2 relative group animate-in fade-in">
                                                <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                                                    {field.name}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveCustomField(field.id!)}
                                                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-opacity"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </Label>
                                                <Input
                                                    type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                                                    placeholder={`Enter ${field.name.toLowerCase()}`}
                                                    value={field.value}
                                                    onChange={(e) => handleUpdateCustomField(field.id!, 'value', e.target.value)}
                                                    className="h-9 text-xs font-medium bg-slate-50 border-slate-200 focus-visible:ring-1 focus-visible:ring-slate-400 focus-visible:bg-white transition-colors"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}

                            {/* Define New Custom Field UI */}
                            <div className="col-span-full border border-dashed border-slate-200 rounded-lg p-4 bg-slate-50/50 mt-2">
                                <div className="flex flex-col gap-3">
                                    <Label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                                        <Plus className="w-3.5 h-3.5" />
                                        Add Custom Field
                                    </Label>
                                    <div className="grid grid-cols-[1fr_1fr_auto] gap-3 items-end">
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] text-slate-500 font-semibold">Field Name</Label>
                                            <Input
                                                placeholder="e.g. IBAN"
                                                value={newFieldName}
                                                onChange={(e) => setNewFieldName(e.target.value)}
                                                className="h-8 text-xs bg-white"
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        handleAddNewField();
                                                    }
                                                }}
                                            />
                                        </div>
                                        <div className="">
                                            <Label className="text-[10px] text-slate-500 font-semibold">Field Type</Label>
                                            <Select value={newFieldType} onValueChange={setNewFieldType}>
                                                <SelectTrigger className="h-8! w-full text-xs bg-white">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="text">Text</SelectItem>
                                                    <SelectItem value="number">Number</SelectItem>
                                                    <SelectItem value="date">Date</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <Button
                                            type="button"
                                            onClick={handleAddNewField}
                                            disabled={!newFieldName.trim()}
                                            className="h-8 px-4 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 shrink-0"
                                        >
                                            Add
                                        </Button>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>

                    <DialogFooter className="py-4 px-6 border-t border-slate-100 flex items-center justify-end gap-2 bg-slate-50 mt-0">
                        <Button type="button" variant="ghost" className="h-9 text-xs font-bold text-slate-600 hover:text-slate-900" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isSubmitting} className="h-9 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 px-6">
                            {isSubmitting ? (editingBank ? 'Updating...' : 'Creating...') : 'Save Bank Details'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
