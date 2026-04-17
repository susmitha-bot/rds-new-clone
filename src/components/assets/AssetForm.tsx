import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createSpecification, getSpecifications, createCustomField, updateCustomFieldOption } from "@/store/slices/specificationSlice";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type Asset, type AssetType, AssetTypePrefixes, type SoftwareAsset, type CustomField } from "./asset-types";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar, User, Hash, Cpu, Box, ShieldCheck, Plus, Trash2, Store, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"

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
    const [newField, setNewField] = useState<{ name: string; fieldType: "text" | "number" | "date" | "boolean" | "select"; options: { name: string; options: string }[] }>({
        name: "",
        fieldType: "text",
        options: []
    });
    const [newOptionName, setNewOptionName] = useState("");
    const [newOptionValue, setNewOptionValue] = useState("");

    const dispatch = useAppDispatch();
    const { specifications } = useAppSelector((state) => state.specification) || { specifications: [] };
    const { vendor: backendVendors } = useAppSelector((state) => state.vendor) || { vendor: [] };
    const { employees: backendEmployees } = useAppSelector((state) => state.employee) || { employees: [] };
    const { purchaseOrders } = useAppSelector((state) => state.purchaseOrder) || { purchaseOrders: [] };
    
    // Dynamic Specification Types
    const [customTypes, setCustomTypes] = useState<string[]>([]);
    const [isAddTypeDialogOpen, setIsAddTypeDialogOpen] = useState(false);
    const [newTypeName, setNewTypeName] = useState("");
    const [isEditOptionsDialogOpen, setIsEditOptionsDialogOpen] = useState(false);
    const [editingField, setEditingField] = useState<any>(null);
    const [tempOptions, setTempOptions] = useState<any[]>([]);
    const [newTempOptionName, setNewTempOptionName] = useState("");
    const [newTempOptionValue, setNewTempOptionValue] = useState("");

    // Load Specifications from Redux Backend
    useEffect(() => {
        dispatch(getSpecifications());
    }, [dispatch]);

    useEffect(() => {
        if (specifications && specifications.length > 0) {
            const types = specifications.map((s: any) => s.specification);
            setCustomTypes(types);
            
            // Automatically select the first specification as default if it's a new form
            if (values.purchaseType === initialAssetFormValues.purchaseType || !values.purchaseType) {
                if (types.length > 0 && values.purchaseType !== types[0]) {
                    handleChange("purchaseType", types[0]);
                }
            }
        }
    }, [specifications]);

    const handleAddType = async () => {
        if (!newTypeName.trim()) return;
        const typeName = newTypeName.trim();
        
        try {
            // Use .unwrap() to only proceed if API call is successful
            await dispatch(createSpecification({ specification: typeName })).unwrap();
            
            // On success, we don't need to manually update local state anymore
            // because the useEffect above will trigger when Redux store updates.
            
            handleChange("purchaseType", typeName);
            setIsAddTypeDialogOpen(false);
            setNewTypeName("");
        } catch (error) {
            console.error("Failed to create specification:", error);
            // Optionally show a toast error here
        }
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

    // Load custom fields schema when purchaseType changes using Redux specs
    useEffect(() => {
        // Skip if category is not selected
        if (!values.purchaseType) return;

        const specDef = specifications.find((s: any) => s.specification === values.purchaseType);
        if (specDef && specDef.custom_properties && specDef.custom_properties.length > 0) {
            if (values.customFields.length === 0) {
                const newFields = specDef.custom_properties.map((fieldDef: any) => ({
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
                onChange({ ...values, customFields: newFields });
            }
        }
    }, [values.purchaseType, specifications]); // Dependency on specifications and purchaseType


    const handleChange = (field: keyof AssetFormValues, value: any) => {
        if (field === "purchaseType") {
            // Only trigger updates if the value has actually changed
            if (value !== values.purchaseType) {
                // Call the list API to get fresh specs/fields when the type changes
                dispatch(getSpecifications());
                
                // Reset custom fields when spec type changes so they can be re-populated
                onChange({ 
                    ...values, 
                    [field]: value,
                    customFields: [] 
                });
            }
        } else {
            onChange({ ...values, [field]: value });
        }
    };

    const getUniqueValues = (key: string) => {
        // Source: Backend Purchase Orders items (contains history of all spec values used)
        const poValues = purchaseOrders.flatMap(po => 
            po.items?.flatMap((item: any) => {
                // Return all values where the field title matches the key (case insensitive)
                return item.specification_values
                    ?.filter((sv: any) => sv.field_title.toLowerCase() === key.toLowerCase())
                    .map((sv: any) => sv.field_value) || [];
            }) || []
        );

        return Array.from(new Set(poValues)).filter(Boolean);
    };

    const handleAddCustomField = async () => {
        if (!newField.name) return;
        
        const specDef = specifications.find((s: any) => s.specification === values.purchaseType);
        if (specDef) {
            const field: CustomField = {
                id: crypto.randomUUID(),
                name: newField.name,
                fieldType: newField.fieldType,
                value: newField.fieldType === "number" ? 0 : newField.fieldType === "boolean" ? false : "",
                options: newField.fieldType === "select" ? newField.options : undefined
            };

            const updatedFields = [...(values.customFields || []), field];
            onChange({ ...values, customFields: updatedFields });

            // Send to Backend API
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
                console.error("Failed to persist custom field:", error);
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
        const updatedFields = values.customFields.filter(f => f.id !== id);
        onChange({ ...values, customFields: updatedFields });
        
        // Deletion of custom fields on the API not specified, ignoring backend sync for removal now.
    };

    const updateCustomFieldValue = (id: string, val: any) => {
        onChange({
            ...values,
            customFields: values.customFields.map(f => f.id === id ? { ...f, value: val } : f)
        });
    };

    const openEditOptions = (field: any) => {
        setEditingField(field);
        setTempOptions([...(field.options || [])]);
        setIsEditOptionsDialogOpen(true);
    };

    const handleUpdateOptions = async () => {
        if (!editingField) return;
        const specDef = specifications.find((s: any) => s.specification === values.purchaseType);
        if (!specDef) return;

        // Find the backend field ID. Since 'id' in our local state might be a crypto UUID, 
        // we need to find the matching property in the backend spec definition.
        const backendField = specDef.custom_properties.find((p: any) => p.field_title === editingField.name);
        if (!backendField) {
            console.error("Could not find backend field for", editingField.name);
            return;
        }

        const payload = tempOptions.map(opt => {
            const optPayload: any = {
                options: opt.options
            };
            // Only include id if it's a valid number from the backend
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
            
            // Update local state immediately for UX
            const updatedFields = values.customFields.map(f => {
                if (f.name === editingField.name) {
                    return { ...f, options: tempOptions };
                }
                return f;
            });
            onChange({ ...values, customFields: updatedFields });
            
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

    const isCustomType = customTypes.includes(values.purchaseType) && !["system", "software", "hr"].includes(values.purchaseType);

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
                    {/* Render all dynamic specification types from backend */}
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
                                        {backendEmployees.map((emp) => (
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
                                        {backendVendors.map((vendor) => (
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
                                        {backendVendors.map((vendor) => (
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
                <div className="space-y-4">
                    {/* Custom Fields Builder */}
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

                        {values.customFields && values.customFields.length > 0 ? (
                            <div className="grid grid-cols-2 gap-4">
                                {values.customFields.map((field) => (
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
                                                    {field.options?.map((opt, idx) => (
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
                </div>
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

            {/* Dialog for editing Select Options */}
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
