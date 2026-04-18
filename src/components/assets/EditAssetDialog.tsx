
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Asset, AssetType, SoftwareAsset, CustomField } from "./asset-types"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Plus, Trash2, Store, Settings } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { createCustomField, updateCustomFieldOption, getSpecifications, fetchAssetTypes } from "@/store/slices/specificationSlice"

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
    const [newField, setNewField] = useState<{ name: string; fieldType: "text" | "number" | "date" | "boolean" | "select"; options: { name: string; options: string }[] }>({
        name: "",
        fieldType: "text",
        options: []
    })
    const [newOptionName, setNewOptionName] = useState("");
    const [newOptionValue, setNewOptionValue] = useState("");
    const [isEditOptionsDialogOpen, setIsEditOptionsDialogOpen] = useState(false);
    const [editingField, setEditingField] = useState<any>(null);
    const [tempOptions, setTempOptions] = useState<any[]>([]);
    const [newTempOptionName, setNewTempOptionName] = useState("");
    const [newTempOptionValue, setNewTempOptionValue] = useState("");

    const dispatch = useAppDispatch();

    const { specifications } = useAppSelector((state) => state.specification) || { specifications: [] };
    const { vendor: backendVendors } = useAppSelector((state) => state.vendor) || { vendor: [] };
    const { employees: backendEmployees } = useAppSelector((state) => state.employee) || { employees: [] };
    const { purchaseOrders } = useAppSelector((state) => state.purchaseOrder) || { purchaseOrders: [] };
    
    useEffect(() => {
        dispatch(getSpecifications());
        dispatch(fetchAssetTypes());
    }, [dispatch]);

    useEffect(() => {
        if (specifications && specifications.length > 0) {
            setCustomTypes(specifications.map((s: any) => s.specification));
        }
    }, [specifications]);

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
                
                // Merge asset custom fields with missing ones from the current spec
                // System assets store spec under "system", not under the asset type name (e.g. "Workstation Desktop")
                const currentType = asset.type === "HR" ? "hr" :
                    (asset.type === "Custom" ? "custom" :
                    (customTypes.includes(asset.type as string) ? (asset.type as string) : "system"));
                const specDef = specifications.find((s: any) => s.specification.toLowerCase() === currentType.toLowerCase());
                
                let mergedFields = asset.customFields || [];
                if (specDef && specDef.custom_properties) {
                    const existingFieldNames = new Set(mergedFields.map((f: any) => f.name.toLowerCase()));
                    const missingFields = specDef.custom_properties
                        .filter((fieldDef: any) => !existingFieldNames.has(fieldDef.field_title.toLowerCase()))
                        .map((fieldDef: any) => ({
                            id: fieldDef.id?.toString() || crypto.randomUUID(),
                            name: fieldDef.field_title,
                            fieldType: fieldDef.field_type,
                            value: fieldDef.field_type === "number" ? 0 : fieldDef.field_type === "boolean" ? false : "",
                            options: fieldDef.field_select || []
                        }));
                    mergedFields = [...mergedFields, ...missingFields];
                }
                setCustomFields(mergedFields);
            }
        }
    }, [asset, customTypes, specifications])

    // Load and merge custom fields schema when purchaseType changes
    useEffect(() => {
        if (!purchaseType || !specifications) return;

        const specDef = specifications.find((s: any) => s.specification.toLowerCase() === purchaseType.toLowerCase());
        
        if (specDef && specDef.custom_properties) {
            // Identify fields in the specification that aren't already in the local customFields
            const existingFieldNames = new Set((customFields || []).map((f: any) => f.name.toLowerCase()));
            
            const missingFields = specDef.custom_properties
                .filter((fieldDef: any) => !existingFieldNames.has(fieldDef.field_title.toLowerCase()))
                .map((fieldDef: any) => ({
                    id: fieldDef.id?.toString() || crypto.randomUUID(),
                    name: fieldDef.field_title,
                    fieldType: fieldDef.field_type,
                    value: fieldDef.field_type === "number" ? 0 : fieldDef.field_type === "boolean" ? false : "",
                    options: fieldDef.field_select?.map((opt: any) => ({
                        id: opt.id?.toString() || crypto.randomUUID(),
                        name: opt.name,
                        options: opt.options
                    }))
                }));

            if (missingFields.length > 0) {
                setCustomFields(prev => [...prev, ...missingFields]);
            }
        }
    }, [purchaseType, specifications]);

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
            const lowerPurchaseType = purchaseType.toLowerCase();
            const isCustom = customTypes.some(t => t.toLowerCase() === lowerPurchaseType) && 
                            !["system", "software", "hr"].includes(lowerPurchaseType);
            
            const assetType = lowerPurchaseType === "hr" ? "HR" : (lowerPurchaseType === "system" ? type : purchaseType);

            const updatedAsset: Asset = {
                ...asset,
                type: assetType as AssetType,
                brand: isCustom ? undefined : brand,
                model: isCustom ? undefined : model,
                serialNumber: isCustom ? undefined : serialNumber,
                processor: (lowerPurchaseType === "hr" || isCustom) ? undefined : processor,
                ram: (lowerPurchaseType === "hr" || isCustom) ? undefined : ram,
                gfx: (lowerPurchaseType === "hr" || isCustom) ? undefined : gfx,
                storage: (lowerPurchaseType === "hr" || isCustom) ? undefined : storage,
                warranty: isCustom ? undefined : warranty,
                status: status as Asset["status"],
                assignedTo: assignedTo === "unassigned" ? undefined : assignedTo,
                quantity: (lowerPurchaseType === "hr" || isCustom) ? parseInt(quantity) || 1 : undefined,
                remainingQuantity: (lowerPurchaseType === "hr" || isCustom) ? parseInt(remainingQuantity) || parseInt(quantity) || 0 : undefined,
                cost: isCustom ? parseFloat(cost) || 0 : undefined,
                customFields: (isCustom || customFields.length > 0) ? customFields : undefined,
                vendorId: vendorId || undefined
            }
            onSave(updatedAsset)
        }
        onOpenChange(false)
    }

    const getUniqueValues = (key: string) => {
        // Source: Backend Purchase Orders items (contains history of all spec values used)
        const poValues = purchaseOrders.flatMap(po => 
            po.items?.flatMap((item: any) => {
                return item.specification_values
                    ?.filter((sv: any) => sv.field_title.toLowerCase() === key.toLowerCase())
                    .map((sv: any) => sv.field_value) || [];
            }) || []
        );

        return Array.from(new Set(poValues)).filter(Boolean);
    };

    const handleAddCustomField = async () => {
        if (!newField.name) return;

        const specDef = specifications.find((s: any) => s.specification === purchaseType);
        if (specDef) {
            const field: CustomField = {
                id: crypto.randomUUID(),
                name: newField.name,
                fieldType: newField.fieldType,
                value: newField.fieldType === "number" ? 0 : newField.fieldType === "boolean" ? false : "",
                options: newField.fieldType === "select" ? newField.options : undefined
            };
            setCustomFields([...customFields, field]);

            // Backend Persistence
            const payload: any = {
                field_title: newField.name,
                field_type: newField.fieldType,
                is_mandatory: false
            };

            if (newField.fieldType === "select") {
                // Combine existing added options + any pending option in the inputs
                const finalOptions = [...newField.options];
                if (newOptionName.trim() && newOptionValue.trim()) {
                    finalOptions.push({ name: newOptionName.trim(), options: newOptionValue.trim() });
                }

                payload.field_select = finalOptions.map(opt => ({
                    options: opt.options,
                    name: opt.name
                }));
            }

            try {
                await dispatch(createCustomField({ specId: specDef.id, payload })).unwrap();
            } catch (error) {
                console.error("Failed to persist custom field in edit dialog:", error);
            }
        }

        setIsAddFieldDialogOpen(false);
        setNewField({ name: "", fieldType: "text", options: [] });
        setNewOptionName("");
        setNewOptionValue("");
    };

    const addOptionToNewField = () => {
        if (!newOptionName.trim() || !newOptionValue.trim()) return;
        setNewField({
            ...newField,
            options: [...newField.options, { name: newOptionName.trim(), options: newOptionValue.trim() }]
        });
        setNewOptionName("");
        setNewOptionValue("");
    };

    const removeOptionFromNewField = (name: string) => {
        setNewField({
            ...newField,
            options: newField.options.filter(o => o.name !== name)
        });
    };

    const removeCustomField = (id: string) => {
        setCustomFields(customFields.filter(f => f.id !== id));
    };

    const updateCustomFieldValue = (id: string, val: any) => {
        setCustomFields(customFields.map(f => f.id === id ? { ...f, value: val } : f));
    };

    const openEditOptions = (field: any) => {
        setEditingField(field);
        setTempOptions([...(field.options || [])]);
        setIsEditOptionsDialogOpen(true);
    };

    const handleUpdateOptions = async () => {
        if (!editingField) return;
        const specDef = specifications.find((s: any) => s.specification === purchaseType);
        if (!specDef) return;

        const backendField = specDef.custom_properties.find((p: any) => p.field_title === editingField.name);
        if (!backendField) return;

        const payload = tempOptions.map(opt => {
            const optPayload: any = {
                options: opt.options
            };
            if (opt.id && !isNaN(Number(opt.id)) && typeof opt.id !== 'string' || (typeof opt.id === 'string' && !opt.id.includes('-'))) {
                optPayload.id = Number(opt.id);
            }
            return optPayload;
        });

        try {
            await dispatch(updateCustomFieldOption({ 
                specId: specDef.id, 
                fieldId: backendField.id, 
                payload 
            })).unwrap();
            
            // Update local state
            const updatedFields = customFields.map(f => {
                if (f.name === editingField.name) {
                    return { ...f, options: tempOptions };
                }
                return f;
            });
            setCustomFields(updatedFields);
            
            setIsEditOptionsDialogOpen(false);
            setEditingField(null);
        } catch (error) {
            console.error("Failed to update options:", error);
        }
    };

    const addTempOption = () => {
        if (!newTempOptionName.trim() || !newTempOptionValue.trim()) return;
        setTempOptions([...tempOptions, { name: newTempOptionName.trim(), options: newTempOptionValue.trim() }]);
        setNewTempOptionName("");
        setNewTempOptionValue("");
    };

    const removeTempOption = (name: string) => {
        setTempOptions(tempOptions.filter(o => o.name !== name));
    };

    const isCustomType = customTypes.some(t => t.toLowerCase() === purchaseType.toLowerCase()) && 
                        !["system", "software", "hr"].includes(purchaseType.toLowerCase());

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
                            {/* Render all dynamic specification types from backend */}
                            {Array.from(new Set([...customTypes, purchaseType])).filter(t => t).map(type => (
                                <div key={type} className="flex items-center space-x-2">
                                    <RadioGroupItem value={type} id={`edit-${type}`} />
                                    <Label htmlFor={`edit-${type}`} className="cursor-pointer font-normal capitalize">{type}</Label>
                                </div>
                            ))}
                        </RadioGroup>
                    </div>

                    {/* Price, Quantity, Vendor etc. (Core Asset Info) */}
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

                    {/* Dynamic Specification Fields Builder */}
                    <div className="pt-4 border-t border-dashed">
                        <div className="flex items-center justify-between mb-4">
                            <Label className="text-xs font-bold uppercase text-muted-foreground">Specification Properties</Label>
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
                                            <div className="flex items-center gap-2">
                                                <Label className="text-xs font-medium text-slate-500">{field.name}</Label>
                                                {field.fieldType === 'select' && (
                                                    <button 
                                                        type="button" 
                                                        onClick={() => openEditOptions(field)}
                                                        className="text-slate-400 hover:text-primary transition-colors"
                                                    >
                                                        <Settings className="h-3 w-3" />
                                                    </button>
                                                )}
                                            </div>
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
                                        {field.fieldType === 'select' && (
                                            <Select
                                                value={field.value as string}
                                                onValueChange={(val) => updateCustomFieldValue(field.id, val)}
                                            >
                                                <SelectTrigger className="h-8 text-sm">
                                                    <SelectValue placeholder="Select..." />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {(field.options || (field as any).field_select)?.map((opt: any, idx: number) => (
                                                        <SelectItem key={opt.options || idx} value={opt.options}>
                                                            {opt.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-6 border-2 border-dashed rounded-lg bg-slate-50/50">
                                <p className="text-xs text-muted-foreground">No specification fields found for this type.</p>
                                <Button variant="link" size="sm" onClick={() => setIsAddFieldDialogOpen(true)} className="text-primary text-xs">Add one now</Button>
                            </div>
                        )}
                    </div>

                    {purchaseType !== "hr" && !isCustomType && (
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="assignedTo">Assign to Employee</Label>
                            <Select value={assignedTo} onValueChange={setAssignedTo}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select employee (optional)" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="unassigned">Unassigned</SelectItem>
                                    {backendEmployees.map((emp) => (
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
                                {backendVendors.map((vendor) => (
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
                                    <SelectItem value="select">Dropdown (Select)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {newField.fieldType === "select" && (
                            <div className="space-y-4 pt-4 border-t border-dashed mt-2">
                                <Label className="text-xs font-bold uppercase text-muted-foreground">Manage Options</Label>
                                
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1">
                                        <Label className="text-[10px] text-muted-foreground">Option Name</Label>
                                        <Input 
                                            value={newOptionName} 
                                            onChange={(e) => setNewOptionName(e.target.value)} 
                                            placeholder="Label (e.g. Red)"
                                            className="h-8 text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-[10px] text-muted-foreground">Option Value</Label>
                                        <div className="flex gap-2">
                                            <Input 
                                                value={newOptionValue} 
                                                onChange={(e) => setNewOptionValue(e.target.value)} 
                                                placeholder="Value (e.g. red)"
                                                className="h-8 text-xs"
                                            />
                                            <Button type="button" size="sm" onClick={addOptionToNewField} className="h-8 px-2">
                                                <Plus className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>

                                {newField.options.length > 0 && (
                                    <div className="space-y-2 max-h-[120px] overflow-y-auto pr-2">
                                        {newField.options.map((opt) => (
                                            <div key={opt.name} className="flex items-center justify-between p-2 bg-slate-50 rounded border group">
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-bold text-slate-700">{opt.name}</span>
                                                    <span className="text-[9px] text-slate-500 font-mono">Value: {opt.options}</span>
                                                </div>
                                                <button 
                                                    type="button" 
                                                    onClick={() => removeOptionFromNewField(opt.name)}
                                                    className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <Trash2 className="h-3 w-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddFieldDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleAddCustomField}>Add Field</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isEditOptionsDialogOpen} onOpenChange={setIsEditOptionsDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Manage Options: {editingField?.name}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                                <Label className="text-[10px] text-muted-foreground">Option Name</Label>
                                <Input 
                                    value={newTempOptionName} 
                                    onChange={(e) => setNewTempOptionName(e.target.value)} 
                                    placeholder="Label"
                                    className="h-8 text-xs"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[10px] text-muted-foreground">Option Value</Label>
                                <div className="flex gap-2">
                                    <Input 
                                        value={newTempOptionValue} 
                                        onChange={(e) => setNewTempOptionValue(e.target.value)} 
                                        placeholder="Value"
                                        className="h-8 text-xs"
                                    />
                                    <Button type="button" size="sm" onClick={addTempOption} className="h-8 px-2">
                                        <Plus className="h-3 w-3" />
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2 max-h-[200px] overflow-y-auto border rounded-md p-2 bg-slate-50/50">
                            {tempOptions.length === 0 && <p className="text-[10px] text-center py-4 text-muted-foreground">No options added yet.</p>}
                            {tempOptions.map((opt, idx) => (
                                <div key={idx} className="flex items-center justify-between p-2 bg-background rounded border group">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-bold">{opt.name}</span>
                                        <span className="text-[9px] text-muted-foreground font-mono">{opt.options}</span>
                                    </div>
                                    <button 
                                        type="button" 
                                        onClick={() => removeTempOption(opt.name)}
                                        className="text-slate-300 hover:text-red-500 transition-colors"
                                    >
                                        <Trash2 className="h-3 w-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditOptionsDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleUpdateOptions}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Dialog>
    )
}

