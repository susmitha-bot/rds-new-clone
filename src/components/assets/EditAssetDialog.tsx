
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Asset, AssetType, SoftwareAsset, CustomField } from "./asset-types"
import { employees } from "@/pages/employees/employees"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Plus, Trash2, Store } from "lucide-react"
import { initialVendors } from "@/pages/vendors/data"

interface EditAssetDialogProps {
    asset: Asset | SoftwareAsset | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (updatedAsset: Asset | SoftwareAsset) => void;
    existingAssets: (Asset | SoftwareAsset)[];
}

export function EditAssetDialog({ asset, open, onOpenChange, onSave, existingAssets }: EditAssetDialogProps) {
    const [purchaseType, setPurchaseType] = useState<"system" | "software" | "hr" | "custom" | string>("system")
    const [type, setType] = useState<AssetType>("Workstation Desktop")
    const [brand, setBrand] = useState("")
    const [model, setModel] = useState("")
    const [serialNumber, setSerialNumber] = useState("")
    const [processor, setProcessor] = useState("")
    const [ram, setRam] = useState("")
    const [gfx, setGfx] = useState("")
    const [storage, setStorage] = useState("")
    const [warranty, setWarranty] = useState("")
    const [status, setStatus] = useState<any>("Available")
    const [assignedTo, setAssignedTo] = useState<string>("")
    const [quantity, setQuantity] = useState<string>("")
    const [remainingQuantity, setRemainingQuantity] = useState<string>("")

    // Software fields
    const [swName, setSwName] = useState("")
    const [swVersion, setSwVersion] = useState("")
    const [swLicenseKey, setSwLicenseKey] = useState("")
    const [swManufacturer, setSwManufacturer] = useState("")
    const [swExpiryDate, setSwExpiryDate] = useState("")

    // Custom Asset Cost
    const [cost, setCost] = useState<string>("")
    const [vendorId, setVendorId] = useState<string>("")

    // Custom fields
    const [customFields, setCustomFields] = useState<CustomField[]>([])
    const [customTypes, setCustomTypes] = useState<string[]>([])
    const [isAddFieldDialogOpen, setIsAddFieldDialogOpen] = useState(false)
    const [newField, setNewField] = useState<{ name: string; fieldType: "text" | "number" | "date" | "boolean" }>({
        name: "",
        fieldType: "text"
    })

    useEffect(() => {
        const stored = localStorage.getItem('custom_specs');
        if (stored) {
            try {
                setCustomTypes(JSON.parse(stored));
            } catch (e) {
                console.error("Failed to parse custom specs", e);
            }
        }
    }, []);

    useEffect(() => {
        if (asset) {
            setAssignedTo(asset.assignedTo || "")
            setStatus(asset.status)
            setVendorId(asset.vendorId || "")

            if ('expiryDate' in asset) {
                // Software asset
                setPurchaseType("software")
                setSwName(asset.name)
                setSwVersion(asset.version)
                setSwLicenseKey(asset.licenseKey || "")
                setSwManufacturer(asset.manufacturer)
                setSwExpiryDate(asset.expiryDate)
            } else {
                // System / HR / Custom asset
                // Logic to determine purchaseType
                if (asset.type === "HR") {
                    setPurchaseType("hr")
                } else if (asset.type === "Custom") {
                    setPurchaseType("custom")
                } else if (customTypes.includes(asset.type as string)) {
                    setPurchaseType(asset.type as string);
                } else {
                    // Default to system if it matches system types, otherwise it might be a new dynamic type
                    // For now, if it's not HR/Custom/Software, assume System or Dynamic
                    setPurchaseType("system")
                    setType(asset.type)
                }

                if (asset.type !== "HR" && asset.type !== "Custom" && !customTypes.includes(asset.type as string)) {
                    // Check if it's actually one of the system types?
                    // If it knows it's system, setType.
                    setType(asset.type)
                } else if (customTypes.includes(asset.type as string)) {
                    // It is a dynamic type
                    setPurchaseType(asset.type as string)
                }

                setBrand(asset.brand || "")
                setModel(asset.model || "")
                setSerialNumber(asset.serialNumber || "")
                setProcessor(asset.processor || "")
                setRam(asset.ram || "")
                setGfx(asset.gfx || "")
                setStorage(asset.storage || "")
                setWarranty(asset.warranty || "") // Warranty optional
                setQuantity(asset.quantity?.toString() || "")
                setRemainingQuantity(asset.remainingQuantity?.toString() || asset.quantity?.toString() || "")
                setCost(asset.cost?.toString() || "")
                setCustomFields(asset.customFields || [])
            }
        }
    }, [asset, customTypes])

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault()
        if (!asset) return

        if ('expiryDate' in asset) {
            const updatedSoftware: SoftwareAsset = {
                ...asset,
                name: swName,
                version: swVersion,
                licenseKey: swLicenseKey,
                manufacturer: swManufacturer,
                expiryDate: swExpiryDate,
                status: status as "Active" | "Expired",
                assignedTo: assignedTo === "unassigned" ? undefined : assignedTo,
                vendorId: vendorId || undefined
            }
            onSave(updatedSoftware)
        } else {
            const isCustom = customTypes.includes(purchaseType);
            const assetType = purchaseType === "hr" ? "HR" : (purchaseType === "system" ? type : purchaseType);

            const updatedAsset: Asset = {
                ...asset,
                type: assetType as AssetType,
                brand: isCustom ? undefined : brand,
                model: isCustom ? undefined : model,
                serialNumber: isCustom ? undefined : serialNumber,
                processor: (purchaseType === "hr" || isCustom) ? undefined : processor,
                ram: (purchaseType === "hr" || isCustom) ? undefined : ram,
                gfx: (purchaseType === "hr" || isCustom) ? undefined : gfx,
                storage: (purchaseType === "hr" || isCustom) ? undefined : storage,
                warranty: isCustom ? undefined : warranty,
                status: status as Asset["status"],
                assignedTo: assignedTo === "unassigned" ? undefined : assignedTo,
                quantity: (purchaseType === "hr" || isCustom) ? parseInt(quantity) || 1 : undefined,
                remainingQuantity: (purchaseType === "hr" || isCustom) ? parseInt(remainingQuantity) || parseInt(quantity) || 0 : undefined,
                cost: isCustom ? parseFloat(cost) || 0 : undefined,
                customFields: isCustom ? customFields : undefined,
                vendorId: vendorId || undefined
            }
            onSave(updatedAsset)
        }
        onOpenChange(false)
    }

    const getUniqueValues = (key: string) => {
        return Array.from(new Set(existingAssets.map(a => (a as any)[key]).filter(Boolean)));
    };

    const handleAddCustomField = () => {
        if (!newField.name) return;
        const field: CustomField = {
            id: crypto.randomUUID(),
            name: newField.name,
            fieldType: newField.fieldType,
            value: newField.fieldType === "number" ? 0 : newField.fieldType === "boolean" ? false : ""
        };
        setCustomFields([...customFields, field]);
        setIsAddFieldDialogOpen(false);
        setNewField({ name: "", fieldType: "text" });
    };

    const removeCustomField = (id: string) => {
        setCustomFields(customFields.filter(f => f.id !== id));
    };

    const updateCustomFieldValue = (id: string, val: any) => {
        setCustomFields(customFields.map(f => f.id === id ? { ...f, value: val } : f));
    };

    const isCustomType = customTypes.includes(purchaseType);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Edit Asset</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSave} className="grid gap-4 py-4">
                    {/* Specification Type (Radio Group) */}
                    <div className="space-y-3 px-1">
                        <Label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Specification Type</Label>
                        <RadioGroup
                            value={purchaseType}
                            onValueChange={(val: any) => setPurchaseType(val)}
                            disabled={!!asset}
                            className="flex flex-row gap-6 flex-wrap"
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="system" id="edit-system" />
                                <Label htmlFor="edit-system" className="cursor-pointer font-normal">System</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="software" id="edit-software" />
                                <Label htmlFor="edit-software" className="cursor-pointer font-normal">Software</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="hr" id="edit-hr" />
                                <Label htmlFor="edit-hr" className="cursor-pointer font-normal">HR</Label>
                            </div>
                            {/* Render saved custom types and current custom type if not in list */}
                            {Array.from(new Set([...customTypes, purchaseType])).filter(t => !["system", "software", "hr", "custom"].includes(t) && t).map(type => (
                                <div key={type} className="flex items-center space-x-2">
                                    <RadioGroupItem value={type} id={`edit-${type}`} />
                                    <Label htmlFor={`edit-${type}`} className="cursor-pointer font-normal capitalize">{type}</Label>
                                </div>
                            ))}
                            {/* Default Custom fallback (removed) */}
                        </RadioGroup>
                    </div>

                    {purchaseType === "software" ? (
                        <>
                            <div className="flex flex-col gap-2">
                                <Label>Software Name</Label>
                                <Input value={swName} onChange={(e) => setSwName(e.target.value)} required />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-2">
                                    <Label>Version</Label>
                                    <Input value={swVersion} onChange={(e) => setSwVersion(e.target.value)} required />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <Label>Manufacturer</Label>
                                    <Input value={swManufacturer} onChange={(e) => setSwManufacturer(e.target.value)} required />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-2">
                                    <Label>License Key</Label>
                                    <Input value={swLicenseKey} onChange={(e) => setSwLicenseKey(e.target.value)} />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <Label>Expiry Date</Label>
                                    <Input type="date" value={swExpiryDate} onChange={(e) => setSwExpiryDate(e.target.value)} required />
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="sw-status">Status</Label>
                                <Select value={status} onValueChange={(val: any) => setStatus(val)}>
                                    <SelectTrigger id="sw-status">
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Active">Active</SelectItem>
                                        <SelectItem value="Expired">Expired</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </>
                    ) : isCustomType ? (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                {/* Status field removed for custom types */}
                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="quantity">Quantity</Label>
                                    <Input
                                        type="number"
                                        value={quantity}
                                        onChange={(e) => {
                                            setQuantity(e.target.value);
                                            setRemainingQuantity(e.target.value);
                                        }}
                                        placeholder="e.g. 1"
                                        min="1"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="cost">Price</Label>
                                    <Input
                                        type="number"
                                        value={cost}
                                        onChange={(e) => setCost(e.target.value)}
                                        placeholder="0.00"
                                        min="0"
                                    />
                                </div>
                            </div>

                            {/* Custom Fields Builder */}
                            <div className="pt-4 border-t border-dashed">
                                <div className="flex items-center justify-between mb-4">
                                    <Label className="text-xs font-bold uppercase text-muted-foreground">Custom Properties</Label>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setIsAddFieldDialogOpen(true)}
                                        className="h-7 text-xs gap-1"
                                    >
                                        <Plus className="h-3 w-3" /> Add Field
                                    </Button>
                                </div>

                                {customFields && customFields.length > 0 ? (
                                    <div className="grid grid-cols-2 gap-4">
                                        {customFields.map((field) => (
                                            <div key={field.id} className="relative group space-y-2 col-span-1 p-3 bg-slate-50 rounded-md border">
                                                <div className="flex justify-between items-center">
                                                    <Label className="text-xs font-medium text-slate-500">{field.name}</Label>
                                                    <button type="button" onClick={() => removeCustomField(field.id)} className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Trash2 className="h-3 w-3" />
                                                    </button>
                                                </div>
                                                {field.fieldType === 'text' && (
                                                    <Input
                                                        value={field.value as string}
                                                        onChange={(e) => updateCustomFieldValue(field.id, e.target.value)}
                                                        className="h-8 text-sm"
                                                    />
                                                )}
                                                {field.fieldType === 'number' && (
                                                    <Input
                                                        type="number"
                                                        value={field.value as number}
                                                        onChange={(e) => updateCustomFieldValue(field.id, parseFloat(e.target.value))}
                                                        className="h-8 text-sm"
                                                    />
                                                )}
                                                {field.fieldType === 'date' && (
                                                    <Input
                                                        type="date"
                                                        value={field.value as string}
                                                        onChange={(e) => updateCustomFieldValue(field.id, e.target.value)}
                                                        className="h-8 text-sm"
                                                    />
                                                )}
                                                {field.fieldType === 'boolean' && (
                                                    <Select
                                                        value={field.value ? "yes" : "no"}
                                                        onValueChange={(val) => updateCustomFieldValue(field.id, val === "yes")}
                                                    >
                                                        <SelectTrigger className="h-8 text-sm">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="yes">Yes</SelectItem>
                                                            <SelectItem value="no">No</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-6 border-2 border-dashed rounded-lg bg-slate-50/50">
                                        <p className="text-xs text-muted-foreground">No custom fields added yet.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-2 gap-4">
                                {purchaseType !== "hr" && (
                                    <>
                                        <div className="flex flex-col gap-2">
                                            <Label htmlFor="type">Asset Type</Label>
                                            <Select value={type} onValueChange={(val: AssetType) => setType(val)}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Workstation Desktop">Workstation Desktop</SelectItem>
                                                    <SelectItem value="Workstation Laptop">Workstation Laptop</SelectItem>
                                                    <SelectItem value="Admin Laptop">Admin Laptop</SelectItem>
                                                    <SelectItem value="Monitor">Monitor</SelectItem>
                                                    <SelectItem value="Network Equipment">Network Equipment</SelectItem>
                                                    <SelectItem value="UPS">UPS</SelectItem>
                                                    <SelectItem value="Misc IT equipment's">Misc IT equipment's</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <Label htmlFor="status">Status</Label>
                                            <Select value={status} onValueChange={(val: any) => setStatus(val)}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Available">Available</SelectItem>
                                                    <SelectItem value="In Use">In Use</SelectItem>
                                                    <SelectItem value="Maintenance">Maintenance</SelectItem>
                                                    <SelectItem value="Retired">Retired</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="brand">Brand</Label>
                                    <Input value={brand} onChange={(e) => setBrand(e.target.value)} required list="edit-brands" />
                                    <datalist id="edit-brands">
                                        {getUniqueValues('brand').map((val: any) => <option key={val} value={val} />)}
                                    </datalist>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="model">{purchaseType === "hr" ? "Item" : "Model"}</Label>
                                    <Input value={model} onChange={(e) => setModel(e.target.value)} required list="edit-models" />
                                    <datalist id="edit-models">
                                        {getUniqueValues('model').map((val: any) => <option key={val} value={val} />)}
                                    </datalist>
                                </div>
                            </div>

                            {(purchaseType === "system" || (purchaseType === "hr" && false)) && (
                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="serialNumber">Serial Number</Label>
                                    <Input value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} required={purchaseType === "system"} placeholder="S/N..." />
                                </div>
                            )}

                            {purchaseType === "hr" && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-2">
                                            <Label htmlFor="quantity">Total Quantity</Label>
                                            <Input
                                                type="number"
                                                value={quantity}
                                                onChange={(e) => {
                                                    const newValue = e.target.value;
                                                    const delta = (parseInt(newValue) || 0) - (parseInt(quantity) || 0);
                                                    setQuantity(newValue);
                                                    setRemainingQuantity((prev) => (parseInt(prev) + delta).toString());
                                                }}
                                                required
                                                placeholder="e.g. 50"
                                                min="1"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <Label htmlFor="warranty">Warranty Info</Label>
                                        <Input value={warranty} onChange={(e) => setWarranty(e.target.value)} list="edit-warranties-hr" placeholder="e.g. 1 Year Replacement" />
                                        <datalist id="edit-warranties-hr">
                                            {getUniqueValues('warranty').map((val: any) => <option key={val} value={val} />)}
                                        </datalist>
                                    </div>
                                </div>
                            )}

                            {purchaseType === "system" && (
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-2">
                                            <Label htmlFor="processor">Processor</Label>
                                            <Input value={processor} onChange={(e) => setProcessor(e.target.value)} list="edit-processors" />
                                            <datalist id="edit-processors">
                                                {getUniqueValues('processor').map((val: any) => <option key={val} value={val} />)}
                                            </datalist>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <Label htmlFor="ram">RAM</Label>
                                            <Input value={ram} onChange={(e) => setRam(e.target.value)} list="edit-rams" />
                                            <datalist id="edit-rams">
                                                {getUniqueValues('ram').map((val: any) => <option key={val} value={val} />)}
                                            </datalist>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-2">
                                            <Label htmlFor="gfx">Graphics Card</Label>
                                            <Input value={gfx} onChange={(e) => setGfx(e.target.value)} list="edit-gfxs" />
                                            <datalist id="edit-gfxs">
                                                {getUniqueValues('gfx').map((val: any) => <option key={val} value={val} />)}
                                            </datalist>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <Label htmlFor="storage">Storage</Label>
                                            <Input value={storage} onChange={(e) => setStorage(e.target.value)} list="edit-storages" />
                                            <datalist id="edit-storages">
                                                {getUniqueValues('storage').map((val: any) => <option key={val} value={val} />)}
                                            </datalist>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <Label htmlFor="warranty">Warranty Info</Label>
                                        <Input value={warranty} onChange={(e) => setWarranty(e.target.value)} list="edit-warranties" />
                                        <datalist id="edit-warranties">
                                            {getUniqueValues('warranty').map((val: any) => <option key={val} value={val} />)}
                                        </datalist>
                                    </div>
                                </>
                            )}
                        </>
                    )}

                    {purchaseType !== "hr" && !isCustomType && (
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="assignedTo">Assign to Employee</Label>
                            <Select value={assignedTo} onValueChange={setAssignedTo}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select employee (optional)" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="unassigned">Unassigned</SelectItem>
                                    {employees.map((emp) => (
                                        <SelectItem key={emp.id} value={emp.name}>
                                            {emp.name} ({emp.role})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="sys-vendor">Vendor</Label>
                        <Select value={vendorId || "none"} onValueChange={(val) => setVendorId(val === "none" ? "" : val)}>
                            <SelectTrigger id="sys-vendor" className="w-full">
                                <div className="flex items-center gap-2">
                                    <Store className="h-4 w-4 text-muted-foreground" />
                                    <SelectValue placeholder="Select Vendor" />
                                </div>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">No Vendor</SelectItem>
                                {initialVendors.map((vendor) => (
                                    <SelectItem key={vendor.id} value={vendor.id}>
                                        {vendor.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex justify-end gap-2 mt-4">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit">Save Changes</Button>
                    </div>
                </form>
            </DialogContent>

            {/* Dialog for adding/editing Field */}
            <Dialog open={isAddFieldDialogOpen} onOpenChange={setIsAddFieldDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Add Custom Field</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-field-name">Field Title</Label>
                            <Input
                                id="edit-field-name"
                                value={newField.name}
                                onChange={(e) => setNewField({ ...newField, name: e.target.value })}
                                placeholder="e.g. Color, MAC Address"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-field-type">Field Type</Label>
                            <Select
                                value={newField.fieldType}
                                onValueChange={(val: any) => setNewField({ ...newField, fieldType: val })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="text">Text</SelectItem>
                                    <SelectItem value="number">Number</SelectItem>
                                    <SelectItem value="date">Date</SelectItem>
                                    <SelectItem value="boolean">Yes/No</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddFieldDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleAddCustomField}>Add Field</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Dialog>
    )
}

