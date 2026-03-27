import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type Asset, type AssetType, AssetTypePrefixes, type SoftwareAsset, type CustomField } from "./asset-types";
import { initialVendors } from "@/pages/vendors/data";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar, User, Hash, Cpu, Box, ShieldCheck, Plus, Trash2, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { employees } from "@/pages/employees/employees";

export interface AssetFormValues {
    purchaseType: "system" | "software" | "hr" | "custom" | string;
    type: AssetType;
    brand: string;
    model: string;
    serialNumber: string;
    processor: string;
    ram: string;
    gfx: string;
    storage: string;
    warranty: string;
    status: string;
    assignedTo: string;
    quantity: string;
    remainingQuantity: string;
    swName: string;
    swVersion: string;
    swLicenseKey: string;
    swManufacturer: string;
    swExpiryDate: string;
    // Added for PO mode
    poRate: number;
    poQty: number;
    // Added for Custom mode
    cost?: number; // Price
    customFields: CustomField[];
    vendorId?: string;
}

export const initialAssetFormValues: AssetFormValues = {
    purchaseType: "system",
    type: "Workstation Desktop",
    brand: "",
    model: "",
    serialNumber: "",
    processor: "",
    ram: "",
    gfx: "",
    storage: "",
    warranty: "",
    status: "Available",
    assignedTo: "",
    quantity: "1",
    remainingQuantity: "1",
    swName: "",
    swVersion: "",
    swLicenseKey: "",
    swManufacturer: "",
    swExpiryDate: "",
    poRate: 0,
    poQty: 1,
    cost: 0,
    customFields: [],
    vendorId: ""
};

interface AssetFormProps {
    values: AssetFormValues;
    onChange: (values: AssetFormValues) => void;
    existingAssets: (Asset | SoftwareAsset)[];
    isPO?: boolean;
}

export function AssetForm({ values, onChange, existingAssets, isPO = false }: AssetFormProps) {
    const [generatedId, setGeneratedId] = useState("");
    const [isAddFieldDialogOpen, setIsAddFieldDialogOpen] = useState(false);
    const [newField, setNewField] = useState<{ name: string; fieldType: "text" | "number" | "date" | "boolean" }>({
        name: "",
        fieldType: "text"
    });

    // Dynamic Specification Types
    const [customTypes, setCustomTypes] = useState<string[]>([]);
    const [isAddTypeDialogOpen, setIsAddTypeDialogOpen] = useState(false);
    const [newTypeName, setNewTypeName] = useState("");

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

    const handleAddType = () => {
        if (!newTypeName.trim()) return;
        const updatedTypes = [...customTypes, newTypeName.trim()];
        setCustomTypes(updatedTypes);
        localStorage.setItem('custom_specs', JSON.stringify(updatedTypes));
        handleChange("purchaseType", newTypeName.trim());
        setIsAddTypeDialogOpen(false);
        setNewTypeName("");
    };

    useEffect(() => {
        let activeType: AssetType | "Software" = "Workstation Desktop";
        if (values.purchaseType === "software") activeType = "Software";
        else if (values.purchaseType === "hr") activeType = "HR";
        else if (customTypes.includes(values.purchaseType)) activeType = values.purchaseType;
        else activeType = values.type;

        let prefix = AssetTypePrefixes[activeType as string];
        if (!prefix) {
            // Generate prefix for new custom types
            prefix = (activeType as string).substring(0, 3).toUpperCase();
        }

        const count = existingAssets.filter(a => (a as any).type === activeType).length;
        const nextId = `RDS/${prefix}/${String(count + 1).padStart(4, '0')}`;
        setGeneratedId(nextId);
    }, [values.type, existingAssets, values.purchaseType, customTypes]);

    // Load custom fields schema when purchaseType changes
    useEffect(() => {
        if (!customTypes.includes(values.purchaseType)) return;

        const storedSchemas = localStorage.getItem('custom_specs_schema');
        if (storedSchemas) {
            try {
                const schemas = JSON.parse(storedSchemas);
                const typeSchema = schemas[values.purchaseType] || [];

                // Only populate if current fields are empty to avoid overwriting user input
                if (values.customFields.length === 0 && typeSchema.length > 0) {
                    const newFields = typeSchema.map((fieldDef: any) => ({
                        id: crypto.randomUUID(),
                        name: fieldDef.name,
                        fieldType: fieldDef.fieldType,
                        value: fieldDef.fieldType === "number" ? 0 : fieldDef.fieldType === "boolean" ? false : ""
                    }));
                    onChange({ ...values, customFields: newFields });
                }
            } catch (e) {
                console.error("Failed to load custom schemas", e);
            }
        }
    }, [values.purchaseType, customTypes]); // Dependency on purchaseType

    const handleChange = (field: keyof AssetFormValues, value: any) => {
        onChange({ ...values, [field]: value });
    };

    const getUniqueValues = (key: string) => {
        return Array.from(new Set(existingAssets.map(a => (a as any)[key]).filter(Boolean)));
    };

    const updateSchema = (type: string, fields: CustomField[]) => {
        if (!customTypes.includes(type)) return;

        const storedSchemas = localStorage.getItem('custom_specs_schema');
        let schemas: any = {};
        if (storedSchemas) {
            try { schemas = JSON.parse(storedSchemas); } catch (e) { }
        }

        // Save only the definition (name, type), not the values
        schemas[type] = fields.map(f => ({ name: f.name, fieldType: f.fieldType }));
        localStorage.setItem('custom_specs_schema', JSON.stringify(schemas));
    };

    const handleAddCustomField = () => {
        if (!newField.name) return;
        const field: CustomField = {
            id: crypto.randomUUID(),
            name: newField.name,
            fieldType: newField.fieldType,
            value: newField.fieldType === "number" ? 0 : newField.fieldType === "boolean" ? false : ""
        };

        const updatedFields = [...(values.customFields || []), field];
        onChange({ ...values, customFields: updatedFields });

        // Persist schema
        updateSchema(values.purchaseType, updatedFields);

        setIsAddFieldDialogOpen(false);
        setNewField({ name: "", fieldType: "text" });
    };

    const removeCustomField = (id: string) => {
        const updatedFields = values.customFields.filter(f => f.id !== id);
        onChange({ ...values, customFields: updatedFields });

        // Persist schema update
        updateSchema(values.purchaseType, updatedFields);
    };

    const updateCustomFieldValue = (id: string, val: any) => {
        onChange({
            ...values,
            customFields: values.customFields.map(f => f.id === id ? { ...f, value: val } : f)
        });
    };

    const isCustomType = customTypes.includes(values.purchaseType);

    return (
        <div className="space-y-8">
            {/* Asset Category Selection */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">Specification Type</Label>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setIsAddTypeDialogOpen(true)} className="h-6 text-xs gap-1 text-primary hover:text-primary hover:bg-primary/10">
                        <Plus className="h-3 w-3" /> Add New Spec
                    </Button>
                </div>

                <RadioGroup
                    value={values.purchaseType}
                    onValueChange={(val: string) => handleChange("purchaseType", val)}
                    className="flex flex-row gap-4 flex-wrap"
                >
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="system" id="form-system" />
                        <Label htmlFor="form-system" className="cursor-pointer font-normal text-sm">System</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="software" id="form-software" />
                        <Label htmlFor="form-software" className="cursor-pointer font-normal text-sm">Software</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="hr" id="form-hr" />
                        <Label htmlFor="form-hr" className="cursor-pointer font-normal text-sm">HR</Label>
                    </div>
                    {/* Render saved custom types */}
                    {customTypes.map(type => (
                        <div key={type} className="flex items-center space-x-2">
                            <RadioGroupItem value={type} id={`form-${type}`} />
                            <Label htmlFor={`form-${type}`} className="cursor-pointer font-normal text-sm capitalize">{type}</Label>
                        </div>
                    ))}
                </RadioGroup>
            </div>

            {/* Basic Info Section */}
            <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b">
                    <Box className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-medium text-sm text-foreground">Basic Information</h3>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    {!isPO && (
                        <div className="space-y-2">
                            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Asset ID</Label>
                            <div className="relative">
                                <Hash className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground/50" />
                                <Input value={generatedId} disabled className="pl-9 bg-muted/50 font-mono text-sm" />
                            </div>
                        </div>
                    )}

                    {values.purchaseType !== "hr" && !isPO && !isCustomType && (
                        <>
                            <div className="space-y-2">
                                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</Label>
                                <Select value={values.status} onValueChange={(val: any) => handleChange("status", val)}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {values.purchaseType === "system" ? (
                                            <>
                                                <SelectItem value="Available">Available</SelectItem>
                                                <SelectItem value="In Use">In Use</SelectItem>
                                                <SelectItem value="Maintenance">Maintenance</SelectItem>
                                                <SelectItem value="Retired">Retired</SelectItem>
                                            </>
                                        ) : (
                                            <>
                                                <SelectItem value="Active">Active</SelectItem>
                                                <SelectItem value="Expired">Expired</SelectItem>
                                            </>
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className=" space-y-2">
                                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Assign to Employee</Label>
                                <Select value={values.assignedTo} onValueChange={(val) => handleChange("assignedTo", val)}>
                                    <SelectTrigger className="w-full">
                                        <div className="flex items-center gap-2">
                                            <User className="h-4 w-4 text-muted-foreground" />
                                            <SelectValue placeholder="Unassigned" />
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="unassigned">Unassigned</SelectItem>
                                        {employees.map((emp) => (
                                            <SelectItem key={emp.id} value={emp.name}>
                                                {emp.name} <span className="text-muted-foreground text-xs ml-2">({emp.role})</span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Vendor</Label>
                                <Select value={values.vendorId || "none"} onValueChange={(val) => handleChange("vendorId", val === "none" ? "" : val)}>
                                    <SelectTrigger className="w-full">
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
                        </>
                    )}

                    {(isCustomType && !isPO) && (
                        <>
                            <div className="space-y-2">
                                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Quantity</Label>
                                <Input
                                    type="number"
                                    value={values.quantity || ''}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        onChange({
                                            ...values,
                                            quantity: val,
                                            remainingQuantity: val
                                        });
                                    }}
                                    placeholder="e.g. 1"
                                    min="1"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Price (INR)</Label>
                                <Input
                                    type="number"
                                    value={values.cost || ''}
                                    onChange={(e) => handleChange("cost", parseFloat(e.target.value))}
                                    placeholder="0.00"
                                    min="0"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Vendor</Label>
                                <Select value={values.vendorId || "none"} onValueChange={(val) => handleChange("vendorId", val === "none" ? "" : val)}>
                                    <SelectTrigger className="w-full">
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
                        </>
                    )}

                    {isPO && (
                        <>
                            <div className="space-y-2">
                                <Label className="text-xs font-medium uppercase tracking-wide text-primary">Quantity</Label>
                                <Input
                                    type="number"
                                    value={values.poQty}
                                    onChange={(e) => handleChange("poQty", parseInt(e.target.value) || 0)}
                                    min="1"
                                    className="border-primary/20 focus:border-primary focus:ring-primary/10"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-medium uppercase tracking-wide text-primary">Rate / Piece (INR)</Label>
                                <Input
                                    type="number"
                                    value={values.poRate}
                                    onChange={(e) => handleChange("poRate", parseInt(e.target.value) || 0)}
                                    min="0"
                                    className="border-primary/20 focus:border-primary focus:ring-primary/10"
                                />
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Specific Details Section */}
            <div className="space-y-4">
                {!isCustomType && (
                    <div className="flex items-center gap-2 pb-2 border-b">
                        {values.purchaseType === "system" ? <Cpu className="h-4 w-4 text-muted-foreground" />
                            : values.purchaseType === "hr" ? <Box className="h-4 w-4 text-muted-foreground" />
                                : <ShieldCheck className="h-4 w-4 text-muted-foreground" />}
                        <h3 className="font-medium text-sm text-foreground">
                            {values.purchaseType === "system" ? "Hardware Details"
                                : values.purchaseType === "hr" ? "Supply Details"
                                    : "License Details"}
                        </h3>
                    </div>
                )}

                {isCustomType ? (
                    <div className="space-y-4">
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

                            {values.customFields && values.customFields.length > 0 ? (
                                <div className="grid grid-cols-2 gap-4">
                                    {values.customFields.map((field) => (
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
                                    <Button variant="link" size="sm" onClick={() => setIsAddFieldDialogOpen(true)} className="text-primary text-xs">Add one now</Button>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    // EXISTING RENDER LOGIC FOR SYSTEM/HR/SOFTWARE
                    values.purchaseType === "system" || values.purchaseType === "hr" ? (
                        <div className="grid grid-cols-2 gap-6">
                            {values.purchaseType === "system" && (
                                <div className="col-span-1 space-y-2">
                                    <Label className="text-sm">Asset Type</Label>
                                    <Select value={values.type} onValueChange={(val: AssetType) => handleChange("type", val)}>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.keys(AssetTypePrefixes).filter(k => k !== "Software" && k !== "HR").map((key) => (
                                                <SelectItem key={key} value={key}>{key}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}

                            {(values.purchaseType === "system" || (values.purchaseType === "hr" && false)) && !isPO && (
                                <div className="col-span-1 space-y-2">
                                    <Label className="text-sm">Serial Number</Label>
                                    <Input value={values.serialNumber} onChange={(e) => handleChange("serialNumber", e.target.value)} required={values.purchaseType === "system"} placeholder="S/N..." />
                                </div>
                            )}

                            {values.purchaseType === "hr" && !isPO && (
                                <div className="col-span-2 grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-sm">Total Quantity</Label>
                                        <Input
                                            type="number"
                                            value={values.quantity}
                                            onChange={(e) => {
                                                const newValue = e.target.value;
                                                const delta = (parseInt(newValue) || 0) - (parseInt(values.quantity) || 0);
                                                const newRemaining = (parseInt(values.remainingQuantity) || 0) + delta;
                                                onChange({
                                                    ...values,
                                                    quantity: newValue,
                                                    remainingQuantity: newRemaining.toString()
                                                });
                                            }}
                                            required
                                            placeholder="e.g. 50"
                                            min="1"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="col-span-1 space-y-2">
                                <Label className="text-sm">Brand</Label>
                                <Input value={values.brand} onChange={(e) => handleChange("brand", e.target.value)} required list="form-brands" placeholder="e.g. Dell" />
                                <datalist id="form-brands">
                                    {getUniqueValues('brand' as any).map((val: any) => <option key={val} value={val} />)}
                                </datalist>
                            </div>

                            <div className="col-span-1 space-y-2">
                                <Label className="text-sm">{values.purchaseType === "hr" ? "Item" : "Model"}</Label>
                                <Input value={values.model} onChange={(e) => handleChange("model", e.target.value)} required list="form-models" placeholder={values.purchaseType === "hr" ? "e.g. Glass Water Bottle" : "e.g. Latitude 5420"} />
                                <datalist id="form-models">
                                    {getUniqueValues('model' as any).map((val: any) => <option key={val} value={val} />)}
                                </datalist>
                            </div>

                            {values.purchaseType === "hr" && (
                                <div className="col-span-2 space-y-2">
                                    <Label className="text-sm">Warranty Info</Label>
                                    <Input value={values.warranty} onChange={(e) => handleChange("warranty", e.target.value)} list="form-warranties" placeholder="e.g. 1 Year Replacement" />
                                    <datalist id="form-warranties">
                                        {getUniqueValues('warranty' as any).map((val: any) => <option key={val} value={val} />)}
                                    </datalist>
                                </div>
                            )}

                            {values.purchaseType === "system" && (
                                <>
                                    <div className="col-span-2 grid grid-cols-2 gap-4 p-4 bg-muted/20 rounded-lg border border-dashed">
                                        <div className="space-y-2">
                                            <Label className="text-xs text-muted-foreground">Processor</Label>
                                            <Input className="bg-background h-8 text-sm" value={values.processor} onChange={(e) => handleChange("processor", e.target.value)} list="form-processors" placeholder="e.g. i7-1185G7" />
                                            <datalist id="form-processors">{getUniqueValues('processor' as any).map((val: any) => <option key={val} value={val} />)}</datalist>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs text-muted-foreground">RAM</Label>
                                            <Input className="bg-background h-8 text-sm" value={values.ram} onChange={(e) => handleChange("ram", e.target.value)} list="form-rams" placeholder="e.g. 16GB" />
                                            <datalist id="form-rams">{getUniqueValues('ram' as any).map((val: any) => <option key={val} value={val} />)}</datalist>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs text-muted-foreground">Graphics</Label>
                                            <Input className="bg-background h-8 text-sm" value={values.gfx} onChange={(e) => handleChange("gfx", e.target.value)} list="form-gfxs" placeholder="e.g. Integrated" />
                                            <datalist id="form-gfxs">{getUniqueValues('gfx' as any).map((val: any) => <option key={val} value={val} />)}</datalist>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs text-muted-foreground">Storage</Label>
                                            <Input className="bg-background h-8 text-sm" value={values.storage} onChange={(e) => handleChange("storage", e.target.value)} list="form-storages" placeholder="e.g. 512GB SSD" />
                                            <datalist id="form-storages">{getUniqueValues('storage' as any).map((val: any) => <option key={val} value={val} />)}</datalist>
                                        </div>
                                    </div>

                                    <div className="col-span-2 space-y-2">
                                        <Label className="text-sm">Warranty Info</Label>
                                        <Input value={values.warranty} onChange={(e) => handleChange("warranty", e.target.value)} list="form-warranties-sys" placeholder="e.g. Expires Dec 2025" />
                                        <datalist id="form-warranties-sys">
                                            {getUniqueValues('warranty' as any).map((val: any) => <option key={val} value={val} />)}
                                        </datalist>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-6">
                            <div className="col-span-2 space-y-2">
                                <Label className="text-sm">Software Name</Label>
                                <Input value={values.swName} onChange={(e) => handleChange("swName", e.target.value)} required list="form-software-names" placeholder="e.g. Adobe Creative Cloud" />
                                <datalist id="form-software-names">
                                    {existingAssets.filter(a => 'name' in a).map((a: any) => <option key={a.id} value={a.name} />)}
                                </datalist>
                            </div>

                            <div className="col-span-1 space-y-2">
                                <Label className="text-sm">Version</Label>
                                <Input value={values.swVersion} onChange={(e) => handleChange("swVersion", e.target.value)} required placeholder="e.g. 2024" />
                            </div>

                            <div className="col-span-1 space-y-2">
                                <Label className="text-sm">Manufacturer</Label>
                                <Input value={values.swManufacturer} onChange={(e) => handleChange("swManufacturer", e.target.value)} required placeholder="e.g. Adobe" />
                            </div>

                            {!isPO && (
                                <div className="col-span-2 space-y-2">
                                    <Label className="text-sm">License Key</Label>
                                    <Input value={values.swLicenseKey} onChange={(e) => handleChange("swLicenseKey", e.target.value)} placeholder="XXXX-XXXX-XXXX-XXXX" className="font-mono" />
                                </div>
                            )}

                            <div className="col-span-1 space-y-2">
                                <Label className="text-sm">Expiry Date</Label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground/50" />
                                    <Input type="date" value={values.swExpiryDate} onChange={(e) => handleChange("swExpiryDate", e.target.value)} required className="pl-9" />
                                </div>
                            </div>
                        </div>
                    ))
                }
            </div>

            {/* Dialog for adding/editing Field */}
            <Dialog open={isAddFieldDialogOpen} onOpenChange={setIsAddFieldDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Add Custom Field</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="field-name">Field Title</Label>
                            <Input
                                id="field-name"
                                value={newField.name}
                                onChange={(e) => setNewField({ ...newField, name: e.target.value })}
                                placeholder="e.g. Color, MAC Address"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="field-type">Field Type</Label>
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

            {/* Dialog for Adding New Specification Type */}
            <Dialog open={isAddTypeDialogOpen} onOpenChange={setIsAddTypeDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Add New Specification</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="new-type-name">Specification Title</Label>
                            <Input
                                id="new-type-name"
                                value={newTypeName}
                                onChange={(e) => setNewTypeName(e.target.value)}
                                placeholder="e.g. Vehicle, Furniture"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddTypeDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleAddType}>Create Spec</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
