import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
    createSpecification,
    updateSpecification,
    getSpecifications,
    createCustomField,
    updateCustomFieldOption,
    fetchAssetTypes,
    createAssetType,
    deleteAssetType
} from "@/store/slices/specificationSlice";
import { fetchCompanyList } from "@/store/slices/companyslice";
import { fetchNextAssetId } from "@/store/slices/assetSlice";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { type Asset, type AssetType, type SoftwareAsset, type CustomField } from "./asset-types";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { User, Hash, Box, Plus, Trash2, Store, Settings, ChevronsUpDown, Check, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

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
    assignedTo: number | null;
    companyId: string;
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
    type: "",
    brand: "",
    model: "",
    serialNumber: "",
    processor: "",
    ram: "",
    gfx: "",
    storage: "",
    warranty: "",
    status: "Available",
    assignedTo: null,
    companyId: "",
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
    existingAssets?: (Asset | SoftwareAsset)[];
    isPO?: boolean;
}

export function AssetForm({ values, onChange, isPO = false }: AssetFormProps) {
    const [nextAssetId, setNextAssetId] = useState<string | null>(null);
    const [nextAssetIdLoading, setNextAssetIdLoading] = useState(false);
    const [isAddFieldDialogOpen, setIsAddFieldDialogOpen] = useState(false);
    const [newField, setNewField] = useState<{ name: string; fieldType: "text" | "number" | "date" | "boolean" | "select"; options: { name: string; options: string }[] }>({
        name: "",
        fieldType: "text",
        options: []
    });
    const [newOptionName, setNewOptionName] = useState("");
    const [newOptionValue, setNewOptionValue] = useState("");
    const [deleteConfirmFieldId, setDeleteConfirmFieldId] = useState<string | null>(null);

    const [assignedToOpen, setAssignedToOpen] = useState(false);
    const [vendorOpen, setVendorOpen] = useState(false);
    const [companyOpen, setCompanyOpen] = useState(false);

    const dispatch = useAppDispatch();
    const { specifications, assetTypes } = useAppSelector((state) => state.specification) || { specifications: [], assetTypes: [] };
    const { vendor: backendVendors } = useAppSelector((state) => state.vendor) || { vendor: [] };
    const { employees: backendEmployees } = useAppSelector((state) => state.employee) || { employees: [] };
    const { companies: backendCompanies } = useAppSelector((state) => state.company) || { companies: [] };

    
    // Dynamic Specification Types
    const [customTypes, setCustomTypes] = useState<string[]>([]);
    const [typePerSpec, setTypePerSpec] = useState<Record<string, string>>({});
    const [isAddTypeDialogOpen, setIsAddTypeDialogOpen] = useState(false);
    const [newTypeName, setNewTypeName] = useState("");
    const [isEditOptionsDialogOpen, setIsEditOptionsDialogOpen] = useState(false);
    const [editingField, setEditingField] = useState<any>(null);
    const [tempOptions, setTempOptions] = useState<any[]>([]);
    const [isSavingOptions, setIsSavingOptions] = useState(false);
    const [newTempOptionName, setNewTempOptionName] = useState("");
    const [newTempOptionValue, setNewTempOptionValue] = useState("");

    // Load Specifications, Asset Types, and Companies from Redux
    useEffect(() => {
        dispatch(getSpecifications());
        dispatch(fetchAssetTypes());
        dispatch(fetchCompanyList({ limit: 100 }));
    }, [dispatch]);

    const handleAddAssetType = async (typeName: string, shortKey: string) => {
        if (!typeName.trim() || !shortKey.trim()) return;
        try {
            await dispatch(createAssetType({ name: typeName.trim(), shortKey: shortKey.trim() })).unwrap();
            handleChange("type", typeName.trim());
            toast.success("Asset type created successfully");
        } catch (error: any) {
            console.error("Failed to create asset type:", error);
            toast.error(error || "Failed to create asset type");
            throw error;
        }
    };

    const handleDeleteAssetType = async (id: number | string) => {
        try {
            const typeToDelete = assetTypes.find(t => t.id === id);
            await dispatch(deleteAssetType(id)).unwrap();
            if (values.type === typeToDelete?.name) {
                handleChange("type", "");
            }
        } catch (error) {
            console.error("Failed to delete asset type:", error);
        }
    };

    useEffect(() => {
        if (specifications && specifications.length > 0) {
            const types = specifications.map((s: any) => s.specification);
            setCustomTypes(types);

            const matchingType = types.find(t => t.toLowerCase() === values.purchaseType?.toLowerCase());
            
            if (matchingType && matchingType !== values.purchaseType) {
                // Normalize case, handleChange will handle this safely
                handleChange("purchaseType", matchingType);
            } else if (!values.purchaseType) {
                // Only select default if completely missing
                if (types.length > 0) {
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
        if (isPO || !values.type) { setNextAssetId(null); return; }
        const assetTypeDef = assetTypes.find((t: any) => t.name === values.type);
        if (!assetTypeDef) { setNextAssetId(null); return; }
        setNextAssetIdLoading(true);
        dispatch(fetchNextAssetId(assetTypeDef.id))
            .unwrap()
            .then(id => setNextAssetId(id))
            .catch(() => setNextAssetId(null))
            .finally(() => setNextAssetIdLoading(false));
    }, [values.type, assetTypes, isPO]);

    // Load custom fields schema when purchaseType changes using Redux specs
    useEffect(() => {
        // Skip if category is not selected
        if (!values.purchaseType) return;

        const specDef = specifications.find((s: any) => s.specification === values.purchaseType);
        if (specDef && specDef.custom_properties) {
            // Identify fields in the specification that aren't already in the asset values
            const existingFieldNames = new Set((values.customFields || []).map((f: any) => (f.name || "").toLowerCase()));
            
            const missingFields = specDef.custom_properties
                .filter((fieldDef: any) => fieldDef.field_title && !existingFieldNames.has(fieldDef.field_title.toLowerCase()))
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
                // Merge current fields with missing ones from the spec
                onChange({ 
                    ...values, 
                    customFields: [...(values.customFields || []), ...missingFields] 
                });
            }
        }
    }, [values.purchaseType, specifications]); // Dependency on specifications and purchaseType


    const handleChange = (field: keyof AssetFormValues, value: any) => {
        if (field === "purchaseType") {
            if (String(value).toLowerCase() !== String(values.purchaseType).toLowerCase()) {
                // Save the current type selection for the outgoing spec
                setTypePerSpec(prev => ({ ...prev, [String(values.purchaseType)]: values.type }));
                // Restore the saved type for the incoming spec (or empty if never selected)
                const savedType = typePerSpec[String(value)] ?? "";
                onChange({
                    ...values,
                    [field]: value,
                    type: savedType as AssetType,
                    customFields: []
                });
            } else if (value !== values.purchaseType) {
                // Normalize case without wiping out type and customFields
                onChange({ ...values, [field]: value });
            }
        } else {
            onChange({ ...values, [field]: value });
        }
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
                options: newField.fieldType === "select" 
                    ? newField.options.map(opt => ({ ...opt, id: crypto.randomUUID() })) 
                    : undefined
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

    const removeCustomField = async (id: string) => {
        const specDef = specifications.find((s: any) => s.specification === values.purchaseType);
        if (specDef) {
            const fieldToRemove = values.customFields.find(f => f.id === id);
            const remainingBackendFields = (specDef.custom_properties || [])
                .filter((p: any) => p.field_title !== fieldToRemove?.name)
                .map((p: any) => ({
                    field_title: p.field_title,
                    field_type: p.field_type,
                    is_mandatory: p.is_mandatory ?? false,
                    ...(p.field_type === "select" && p.field_select
                        ? { field_select: p.field_select.map((o: any) => ({ options: o.options, name: o.name })) }
                        : {})
                }));
            try {
                await dispatch(updateSpecification({
                    id: specDef.id,
                    payload: { specification: specDef.specification, custom_properties: remainingBackendFields }
                })).unwrap();
            } catch (error) {
                console.error("Failed to remove custom field:", error);
                toast.error("Failed to remove custom field");
                return;
            }
            await dispatch(getSpecifications());
        }
        onChange({ ...values, customFields: values.customFields.filter(f => f.id !== id) });
        setDeleteConfirmFieldId(null);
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
        setIsSavingOptions(true);
        const specDef = specifications.find((s: any) => s.specification === values.purchaseType);
        if (!specDef) return;

        const backendField = specDef.custom_properties.find((p: any) => p.field_title === editingField.name);
        if (!backendField) {
            toast.error("Could not find field in specification");
            return;
        }

        const payload = tempOptions.map(opt => {
            const optPayload: any = {
                name: opt.name,
                options: opt.options,
            };
            // Include id only if it came from the backend (numeric string without UUID dashes)
            if (opt.id && typeof opt.id === 'string' && !opt.id.includes('-')) {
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

            // Re-fetch specs so custom_properties stays in sync for subsequent edits
            await dispatch(getSpecifications());

            const updatedFields = values.customFields.map(f =>
                f.name === editingField.name ? { ...f, options: tempOptions } : f
            );
            onChange({ ...values, customFields: updatedFields });
            toast.success("Options saved successfully");
            setIsEditOptionsDialogOpen(false);
            setEditingField(null);
        } catch (error: any) {
            toast.error(error || "Failed to save options");
        } finally {
            setIsSavingOptions(false);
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
    const isHrAssets = values.purchaseType?.toLowerCase() === "hr assets";

    return (
        <div className="space-y-8">
            {/* Asset Category Selection */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Specification Type</Label>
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
                    <div className="space-y-2">
                        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Asset Type</Label>
                        <AssetTypeSelect 
                            value={values.type}
                            onChange={(val) => handleChange("type", val)}
                            options={assetTypes}
                            onAdd={handleAddAssetType}
                            onDelete={handleDeleteAssetType}
                        />
                    </div>

                    {!isPO && (
                        <div className="space-y-2">
                            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Asset ID</Label>
                            <div className="relative">
                                <Hash className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground/50" />
                                {nextAssetIdLoading ? (
                                    <div className="flex items-center gap-2 pl-9 h-9 border rounded-md bg-muted/50 text-sm text-muted-foreground">
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        <span className="text-xs">Generating ID...</span>
                                    </div>
                                ) : (
                                    <Input
                                        value={nextAssetId || ""}
                                        disabled
                                        placeholder="Select asset type to generate ID"
                                        className="pl-9 bg-muted/50 font-mono text-sm placeholder:font-sans placeholder:text-muted-foreground/50 placeholder:italic placeholder:text-xs"
                                    />
                                )}
                            </div>
                        </div>
                    )}

                    {values.purchaseType !== "hr" && !isPO && !isCustomType && (
                        <>
                            <div className="space-y-2">
                                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Assign to Employee</Label>
                                <Popover open={assignedToOpen} onOpenChange={setAssignedToOpen}>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" role="combobox" className="w-full justify-between h-9 font-normal text-sm">
                                            <span className="flex items-center gap-2 truncate">
                                                <User className="h-4 w-4 text-muted-foreground shrink-0" />
                                                {values.assignedTo
                                                    ? (backendEmployees.find(e => e.id === values.assignedTo)?.name || "Unassigned")
                                                    : "Unassigned"}
                                            </span>
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-64 p-0 shadow-xl" align="start">
                                        <Command>
                                            <CommandInput placeholder="Search employee..." className="h-9" />
                                            <CommandList className="max-h-[220px]">
                                                <CommandEmpty className="py-4 text-xs text-center text-slate-400">No employee found.</CommandEmpty>
                                                <CommandGroup>
                                                    <CommandItem 
                                                        value="unassigned" 
                                                        onSelect={() => { handleChange("assignedTo", null); setAssignedToOpen(false); }}
                                                        disabled={false}
                                                        onPointerDown={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                        }}
                                                        className="cursor-pointer !opacity-100 !pointer-events-auto data-[disabled]:opacity-100 data-[disabled]:pointer-events-auto"
                                                    >
                                                        <Check className={`mr-2 h-3.5 w-3.5 ${values.assignedTo === null ? "opacity-100" : "opacity-0"}`} />
                                                        Unassigned
                                                    </CommandItem>
                                                    {backendEmployees.map((emp) => (
                                                        <CommandItem 
                                                            key={emp.id} 
                                                            value={`${emp.name} ${emp.id}`} 
                                                            onSelect={() => { handleChange("assignedTo", emp.id); setAssignedToOpen(false); }}
                                                            disabled={false}
                                                            onPointerDown={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                            }}
                                                            className="cursor-pointer !opacity-100 !pointer-events-auto data-[disabled]:opacity-100 data-[disabled]:pointer-events-auto"
                                                        >
                                                            <Check className={`mr-2 h-3.5 w-3.5 ${values.assignedTo === emp.id ? "opacity-100" : "opacity-0"}`} />
                                                            <span>{emp.name}</span>
                                                            {emp.role && <span className="ml-1.5 text-[10px] text-slate-400">({emp.role})</span>}
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Vendor <span className="text-red-500">*</span></Label>
                                <Popover open={vendorOpen} onOpenChange={setVendorOpen}>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" role="combobox" className="w-full justify-between h-9 font-normal text-sm">
                                            <span className="flex items-center gap-2 truncate">
                                                <Store className="h-4 w-4 text-muted-foreground shrink-0" />
                                                {values.vendorId
                                                    ? (backendVendors.find(v => v.id === values.vendorId)?.name || "Select vendor")
                                                    : "Select vendor"}
                                            </span>
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-64 p-0 shadow-xl" align="start">
                                        <Command>
                                            <CommandInput placeholder="Search vendor..." className="h-9" />
                                            <CommandList className="max-h-[220px]">
                                                <CommandEmpty className="py-4 text-xs text-center text-slate-400">No vendor found.</CommandEmpty>
                                                <CommandGroup>
                                                    {backendVendors.map((vendor) => (
                                                        <CommandItem 
                                                            key={vendor.id} 
                                                            value={`${vendor.name} ${vendor.id}`} 
                                                            onSelect={() => { handleChange("vendorId", vendor.id); setVendorOpen(false); }}
                                                            disabled={false}
                                                            onPointerDown={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                            }}
                                                            className="cursor-pointer !opacity-100 !pointer-events-auto data-[disabled]:opacity-100 data-[disabled]:pointer-events-auto"
                                                        >
                                                            <Check className={`mr-2 h-3.5 w-3.5 ${values.vendorId === vendor.id ? "opacity-100" : "opacity-0"}`} />
                                                            {vendor.name}
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Company <span className="text-red-500">*</span></Label>
                                <Popover open={companyOpen} onOpenChange={setCompanyOpen}>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" role="combobox" className="w-full justify-between h-9 font-normal text-sm">
                                            <span className="flex items-center gap-2 truncate">
                                                <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                                                {values.companyId
                                                    ? (backendCompanies.find(c => c.id === values.companyId)?.name || "Select company")
                                                    : "Select company"}
                                            </span>
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-64 p-0 shadow-xl" align="start">
                                        <Command>
                                            <CommandInput placeholder="Search company..." className="h-9" />
                                            <CommandList className="max-h-[220px]">
                                                <CommandEmpty className="py-4 text-xs text-center text-slate-400">No company found.</CommandEmpty>
                                                <CommandGroup>
                                                    {backendCompanies.map((company) => (
                                                        <CommandItem 
                                                            key={company.id} 
                                                            value={`${company.name} ${company.id}`} 
                                                            onSelect={() => { handleChange("companyId", company.id); setCompanyOpen(false); }}
                                                            disabled={false}
                                                            onPointerDown={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                            }}
                                                            className="cursor-pointer !opacity-100 !pointer-events-auto data-[disabled]:opacity-100 data-[disabled]:pointer-events-auto"
                                                        >
                                                            <Check className={`mr-2 h-3.5 w-3.5 ${values.companyId === company.id ? "opacity-100" : "opacity-0"}`} />
                                                            {company.name}
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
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
                            {!isHrAssets && (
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
                            )}
                            {!isHrAssets && (
                            <div className="space-y-2">
                                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Assign to Employee</Label>
                                <Popover open={assignedToOpen} onOpenChange={setAssignedToOpen}>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" role="combobox" className="w-full justify-between h-9 font-normal text-sm">
                                            <span className="flex items-center gap-2 truncate">
                                                <User className="h-4 w-4 text-muted-foreground shrink-0" />
                                                {values.assignedTo
                                                    ? (backendEmployees.find(e => e.id === values.assignedTo)?.name || "Unassigned")
                                                    : "Unassigned"}
                                            </span>
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-64 p-0 shadow-xl" align="start">
                                        <Command>
                                            <CommandInput placeholder="Search employee..." className="h-9" />
                                            <CommandList className="max-h-[220px]">
                                                <CommandEmpty className="py-4 text-xs text-center text-slate-400">No employee found.</CommandEmpty>
                                                <CommandGroup>
                                                    <CommandItem 
                                                        value="unassigned" 
                                                        onSelect={() => { handleChange("assignedTo", null); setAssignedToOpen(false); }}
                                                        disabled={false}
                                                        onPointerDown={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                        }}
                                                        className="cursor-pointer !opacity-100 !pointer-events-auto data-[disabled]:opacity-100 data-[disabled]:pointer-events-auto"
                                                    >
                                                        <Check className={`mr-2 h-3.5 w-3.5 ${values.assignedTo === null ? "opacity-100" : "opacity-0"}`} />
                                                        Unassigned
                                                    </CommandItem>
                                                    {backendEmployees.map((emp) => (
                                                        <CommandItem 
                                                            key={emp.id} 
                                                            value={`${emp.name} ${emp.id}`} 
                                                            onSelect={() => { handleChange("assignedTo", emp.id); setAssignedToOpen(false); }}
                                                            disabled={false}
                                                            onPointerDown={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                            }}
                                                            className="cursor-pointer !opacity-100 !pointer-events-auto data-[disabled]:opacity-100 data-[disabled]:pointer-events-auto"
                                                        >
                                                            <Check className={`mr-2 h-3.5 w-3.5 ${values.assignedTo === emp.id ? "opacity-100" : "opacity-0"}`} />
                                                            <span>{emp.name}</span>
                                                            {emp.role && <span className="ml-1.5 text-[10px] text-slate-400">({emp.role})</span>}
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>
                            )}
                            <div className="space-y-2">
                                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Vendor <span className="text-red-500">*</span></Label>
                                <Popover open={vendorOpen} onOpenChange={setVendorOpen}>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" role="combobox" className="w-full justify-between h-9 font-normal text-sm">
                                            <span className="flex items-center gap-2 truncate">
                                                <Store className="h-4 w-4 text-muted-foreground shrink-0" />
                                                {values.vendorId
                                                    ? (backendVendors.find(v => v.id === values.vendorId)?.name || "Select vendor")
                                                    : "Select vendor"}
                                            </span>
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-64 p-0 shadow-xl" align="start">
                                        <Command>
                                            <CommandInput placeholder="Search vendor..." className="h-9" />
                                            <CommandList className="max-h-[220px]">
                                                <CommandEmpty className="py-4 text-xs text-center text-slate-400">No vendor found.</CommandEmpty>
                                                <CommandGroup>
                                                    {backendVendors.map((vendor) => (
                                                        <CommandItem 
                                                            key={vendor.id} 
                                                            value={`${vendor.name} ${vendor.id}`} 
                                                            onSelect={() => { handleChange("vendorId", vendor.id); setVendorOpen(false); }}
                                                            disabled={false}
                                                            onPointerDown={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                            }}
                                                            className="cursor-pointer !opacity-100 !pointer-events-auto data-[disabled]:opacity-100 data-[disabled]:pointer-events-auto"
                                                        >
                                                            <Check className={`mr-2 h-3.5 w-3.5 ${values.vendorId === vendor.id ? "opacity-100" : "opacity-0"}`} />
                                                            {vendor.name}
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Company <span className="text-red-500">*</span></Label>
                                <Popover open={companyOpen} onOpenChange={setCompanyOpen}>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" role="combobox" className="w-full justify-between h-9 font-normal text-sm">
                                            <span className="flex items-center gap-2 truncate">
                                                <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                                                {values.companyId
                                                    ? (backendCompanies.find(c => c.id === values.companyId)?.name || "Select company")
                                                    : "Select company"}
                                            </span>
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-64 p-0 shadow-xl" align="start">
                                        <Command>
                                            <CommandInput placeholder="Search company..." className="h-9" />
                                            <CommandList className="max-h-[220px]">
                                                <CommandEmpty className="py-4 text-xs text-center text-slate-400">No company found.</CommandEmpty>
                                                <CommandGroup>
                                                    {backendCompanies.map((company) => (
                                                        <CommandItem 
                                                            key={company.id} 
                                                            value={`${company.name} ${company.id}`} 
                                                            onSelect={() => { handleChange("companyId", company.id); setCompanyOpen(false); }}
                                                            disabled={false}
                                                            onPointerDown={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                            }}
                                                            className="cursor-pointer !opacity-100 !pointer-events-auto data-[disabled]:opacity-100 data-[disabled]:pointer-events-auto"
                                                        >
                                                            <Check className={`mr-2 h-3.5 w-3.5 ${values.companyId === company.id ? "opacity-100" : "opacity-0"}`} />
                                                            {company.name}
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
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
                                                <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{field.name}</Label>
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
                                                <Popover open={deleteConfirmFieldId === field.id} onOpenChange={(open) => setDeleteConfirmFieldId(open ? field.id : null)}>
                                                    <PopoverTrigger asChild>
                                                        <button type="button" className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <Trash2 className="h-3 w-3" />
                                                        </button>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-56 p-4 shadow-xl" side="top" align="end" onInteractOutside={(e) => e.preventDefault()}>
                                                        <div className="space-y-3">
                                                            <div>
                                                                <p className="text-[11px] font-semibold text-slate-800">Delete this field?</p>
                                                                <p className="text-[10px] text-slate-500 mt-0.5">This action cannot be undone.</p>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <Button variant="ghost" size="sm" className="h-7 text-[10px] flex-1" onClick={() => setDeleteConfirmFieldId(null)}>Cancel</Button>
                                                                <Button size="sm" className="h-7 text-[10px] flex-1 bg-[#EA9697]! hover:bg-[#e08081]! text-white border-none" onClick={() => removeCustomField(field.id)}>Delete</Button>
                                                            </div>
                                                        </div>
                                                    </PopoverContent>
                                                </Popover>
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
                                                        <SelectItem key={idx} value={opt.options || ""}>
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
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Option Name</Label>
                                        <Input 
                                            value={newOptionName} 
                                            onChange={(e) => setNewOptionName(e.target.value)} 
                                            placeholder="Label (e.g. Red)"
                                            className="h-8 text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Option Value</Label>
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
                                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Option Name</Label>
                                <Input 
                                    value={newTempOptionName} 
                                    onChange={(e) => setNewTempOptionName(e.target.value)} 
                                    placeholder="Label"
                                    className="h-8 text-xs"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Option Value</Label>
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
                                <div key={idx} className="flex items-center gap-2 p-2 bg-background rounded border group">
                                    <div className="flex flex-1 gap-2 min-w-0">
                                        <Input
                                            value={opt.name}
                                            onChange={(e) => setTempOptions(prev => prev.map((o, i) => i === idx ? { ...o, name: e.target.value } : o))}
                                            className="h-7 text-[10px] font-bold flex-1"
                                            placeholder="Label"
                                        />
                                        <Input
                                            value={opt.options}
                                            onChange={(e) => setTempOptions(prev => prev.map((o, i) => i === idx ? { ...o, options: e.target.value } : o))}
                                            className="h-7 text-[10px] font-mono flex-1"
                                            placeholder="Value"
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeTempOption(opt.name)}
                                        className="text-slate-300 hover:text-red-500 transition-colors shrink-0"
                                    >
                                        <Trash2 className="h-3 w-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditOptionsDialogOpen(false)} disabled={isSavingOptions}>Cancel</Button>
                        <Button onClick={handleUpdateOptions} disabled={isSavingOptions}>
                            {isSavingOptions ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Saving...</> : "Save Changes"}
                        </Button>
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

// --- Searchable Asset Type Select Component ---
export function AssetTypeSelect({ value, onChange, options, onAdd, onDelete }: {
    value: string;
    onChange: (val: string) => void;
    options: { id: number | string; name: string; shortKey: string }[];
    onAdd: (name: string, shortKey: string) => void;
    onDelete: (id: number | string) => void;
}) {
    const [searchValue, setSearchValue] = useState("");
    const [shortKey, setShortKey] = useState("");
    const [isCreating, setIsCreating] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [open, setOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState<number | string | null>(null);
    const [deletePopoverId, setDeletePopoverId] = useState<number | string | null>(null);

    const isDuplicate = options.some(opt => opt.name.toLowerCase() === searchValue.trim().toLowerCase());
    const isAddDisabled = !searchValue.trim() || !shortKey.trim() || isDuplicate;

    // Reset state when closing
    useEffect(() => {
        if (!open) {
            setIsCreating(false);
            setSearchValue("");
            setShortKey("");
        }
    }, [open]);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button 
                    variant="outline" 
                    role="combobox" 
                    aria-expanded={open}
                    className="w-full h-9 justify-between bg-white border-slate-200 font-normal text-sm"
                >
                    {value ? <span className="truncate">{value}</span> : <span className="text-muted-foreground">Select asset type</span>}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 shadow-xl border-slate-200" align="start">
                <Command className="rounded-lg" shouldFilter={true}>
                    <div className="flex items-center border-b pr-1">
                        <div className="flex-1 min-w-0">
                            <CommandInput
                                placeholder="Search asset type..."
                                value={searchValue}
                                onValueChange={setSearchValue}
                            />
                        </div>
                        <Popover open={isCreating} onOpenChange={setIsCreating}>
                            <PopoverTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-400 hover:text-primary shrink-0">
                                    <Plus className="h-3.5 w-3.5" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-56 p-3 shadow-xl border-slate-200 z-[60]" side="bottom" align="end" sideOffset={10}>
                                <div className="space-y-3">
                                    <div className="space-y-1">
                                        <Label className="text-[10px] font-bold text-slate-500 uppercase">Asset Type Name</Label>
                                        <Input 
                                            placeholder="e.g. Workstation Laptop"
                                            className="h-8 text-xs"
                                            value={searchValue}
                                            onChange={(e) => setSearchValue(e.target.value)}
                                            autoFocus
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-[10px] font-bold text-slate-500 uppercase">Short Key</Label>
                                        <Input 
                                            placeholder="e.g. LTP"
                                            className="h-8 text-xs uppercase"
                                            value={shortKey}
                                            onChange={(e) => setShortKey(e.target.value.toUpperCase())}
                                        />
                                    </div>
                                    <div className="pt-1">
                                        <Button 
                                            size="sm" 
                                            className="h-8 w-full text-xs font-bold"
                                            disabled={isAddDisabled || submitting}
                                            onClick={async (e) => {
                                                e.stopPropagation();
                                                setSubmitting(true);
                                                try {
                                                    await onAdd(searchValue, shortKey);
                                                    setOpen(false);
                                                    setIsCreating(false);
                                                } catch (err) {
                                                    // Error handled by parent onAdd
                                                } finally {
                                                    setSubmitting(false);
                                                }
                                            }}
                                        >
                                            {submitting ? (
                                                <div className="flex items-center gap-2">
                                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                    <span>Creating...</span>
                                                </div>
                                            ) : "Create Asset Type"}
                                        </Button>
                                    </div>
                                    {isDuplicate && <p className="text-[9px] text-red-500 font-medium">This type already exists</p>}
                                </div>
                            </PopoverContent>
                        </Popover>
                    </div>
                    <CommandList className="max-h-[300px] overflow-y-auto">
                        <CommandEmpty className="py-6 text-center text-sm text-slate-500">
                            {searchValue ? (
                                <button 
                                    onClick={() => setIsCreating(true)} 
                                    className="text-primary hover:underline font-medium"
                                >
                                    Click + to add "{searchValue}"
                                </button>
                            ) : "No types available"}
                        </CommandEmpty>
                        <CommandGroup>
                            {options.map((opt) => (
                                <CommandItem 
                                    key={opt.id} 
                                    value={opt.name} 
                                    onSelect={() => {
                                        onChange(opt.name);
                                        setOpen(false);
                                    }}
                                    disabled={false}
                                    onPointerDown={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                    }}
                                    className="flex items-center justify-between px-3 py-2 cursor-pointer !opacity-100 !pointer-events-auto aria-selected:bg-slate-100 data-[disabled]:opacity-100 data-[disabled]:pointer-events-auto"
                                >
                                    <div className="flex items-center flex-1 min-w-0">
                                        <Check 
                                            className={`mr-2 h-4 w-4 text-primary shrink-0 ${value === opt.name ? "opacity-100" : "opacity-0"}`} 
                                        />
                                        <div className="flex flex-col truncate">
                                            <span className={`text-sm ${value === opt.name ? 'font-bold text-primary' : ''} truncate`}>
                                                {opt.name}
                                            </span>
                                            <span className="text-[10px] text-slate-400 font-mono">
                                                {opt.shortKey}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    <div className="ml-2" onClick={(e) => e.stopPropagation()}>
                                        <Popover 
                                            open={deletePopoverId === opt.id} 
                                            onOpenChange={(isOpen) => setDeletePopoverId(isOpen ? opt.id : null)}
                                        >
                                            <PopoverTrigger asChild>
                                                <button className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-all">
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-48 p-3" side="right" align="start">
                                                <div className="space-y-2">
                                                    <p className="text-[11px] font-medium leading-none">Delete this type?</p>
                                                    <p className="text-[10px] text-muted-foreground">This cannot be undone.</p>
                                                    <div className="flex justify-end gap-2 pt-1">
                                                        <Button variant="ghost" size="sm" className="h-7 text-[10px]" onClick={() => setDeletePopoverId(null)}>Cancel</Button>
                                                        <Button 
                                                            variant="destructive" 
                                                            size="sm" 
                                                            className="h-7 text-[10px]"
                                                            onClick={async (e) => {
                                                                e.stopPropagation();
                                                                setIsDeleting(opt.id);
                                                                await onDelete(opt.id);
                                                                setIsDeleting(null);
                                                                setDeletePopoverId(null);
                                                            }}
                                                        >
                                                            {isDeleting === opt.id ? <Loader2 className="h-3 w-3 animate-spin" /> : "Delete"}
                                                        </Button>
                                                    </div>
                                                </div>
                                            </PopoverContent>
                                        </Popover>
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
