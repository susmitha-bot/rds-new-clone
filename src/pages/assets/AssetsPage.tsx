import { useState, useMemo, useEffect } from "react"
import { EditAssetDialog } from "@/components/assets/EditAssetDialog"
import { DynamicAssetTable } from "@/components/assets/DynamicAssetTable"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { differenceInDays, parseISO } from "date-fns"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getSpecifications } from "@/store/slices/specificationSlice";
import { getVendors } from "@/store/slices/vendorslice";
import { fetchEmployeeList } from "@/store/slices/employeeslice";
import { getPurchaseOrders } from "@/store/slices/purchaseOrderSlice";

export default function AssetsPage() {
    const navigate = useNavigate()
    // --- Dynamic Asset Logic ---
    const [customAssets, setCustomAssets] = useState<any[]>(() => {
        const stored = localStorage.getItem('assets_custom');
        if (stored) return JSON.parse(stored);
        return [];
    });

    // Custom Stats
    const [customTypes, setCustomTypes] = useState<string[]>([]);
    const [activeTab, setActiveTab] = useState<string>("");
    
    const dispatch = useAppDispatch();
    const { specifications } = useAppSelector((state) => state.specification) || { specifications: [] };

    useEffect(() => {
        dispatch(getSpecifications());
        dispatch(getVendors({ page: 1, limit: 1000 }));
        dispatch(fetchEmployeeList({ page: 1, limit: 1000 }));
        dispatch(getPurchaseOrders({}));
    }, [dispatch]);
    useEffect(() => {
        if (specifications && specifications.length > 0) {
            const types = specifications.map((s: any) => s.specification);
            setCustomTypes(types);
            if (!activeTab && types.length > 0) {
                setActiveTab(types[0]);
            }
        }
    }, [specifications]);

    useEffect(() => {
        localStorage.setItem('assets_custom', JSON.stringify(customAssets));
    }, [customAssets]);

    const [editingAsset, setEditingAsset] = useState<any | null>(null)
    const [editDialogOpen, setEditDialogOpen] = useState(false)

    const hasExpiringSoftware = useMemo(() => {
        // Since software is now part of dynamic assets, check types named 'software'
        return customAssets.some(ass => {
            if (ass.type?.toLowerCase() === 'software' && ass.expiryDate) {
                const daysLeft = differenceInDays(parseISO(ass.expiryDate), new Date());
                return daysLeft >= 0 && daysLeft < 5;
            }
            return false;
        });
    }, [customAssets]);

    // const handleAddAsset = (newAsset: any) => {
    //     // Refresh custom types from storage to ensure we catch newly added specs
    //     const storedSpecs = localStorage.getItem('custom_specs');
    //     let currentCustomTypes = customTypes;
    //     if (storedSpecs) {
    //         try {
    //             const parsed = JSON.parse(storedSpecs);
    //             setCustomTypes(parsed);
    //             currentCustomTypes = parsed;
    //         } catch (e) {
    //             console.error("Failed to update custom specs", e);
    //         }
    //     }

    //     if ('expiryDate' in newAsset) {
    //         setSoftwareAssets([...softwareAssets, newAsset])
    //     } else if (newAsset.type === "HR") {
    //         setHrAssets([...hrAssets, newAsset])
    //     } else if (currentCustomTypes.includes(newAsset.type)) {
    //         setCustomAssets([...customAssets, newAsset])
    //     } else {
    //         setAssets([...assets, newAsset])
    //     }
    // }

    const handleEditAsset = (updatedAsset: any) => {
        setCustomAssets(customAssets.map(a => a.id === updatedAsset.id ? updatedAsset : a));
        
        // Force refresh custom types if user added one via modal
        if (specifications && specifications.length > 0) {
            setCustomTypes(specifications.map((s: any) => s.specification));
        }
        setEditingAsset(null)
    }

    const openEditDialog = (asset: any) => {
        setEditingAsset(asset)
        setEditDialogOpen(true)
    }



    return (
        <SidebarInset>
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator
                        orientation="vertical"
                        className="mx-2 data-[orientation=vertical]:h-4"
                    />
                    <h1 className="text-base font-semibold">Assets</h1>
                </div>
            </header>
            <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6 pt-0">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2 border-b mb-6">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-primary">Assets Inventory</h1>
                        <p className="text-muted-foreground text-sm hidden sm:block">Manage company assets, workstations, and equipment.</p>
                    </div>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                        <TabsList className="bg-muted/70  p-1 h-auto flex-wrap justify-start">
                            {/* Dynamic Tabs Headers fetched from Backend API */}
                            {customTypes.map(type => (
                                <TabsTrigger 
                                    key={type} 
                                    value={type} 
                                    className="relative font-medium text-muted-foreground/70 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm px-6 capitalize"
                                >
                                    {type}
                                    {type.toLowerCase() === 'software' && hasExpiringSoftware && (
                                        <span className="absolute -top-1 -right-1 flex h-2 w-2">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-300 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-400"></span>
                                        </span>
                                    )}
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        <Button
                            onClick={() => navigate('/asset-registry/add')}
                            className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
                        >
                            <Plus className="h-4 w-4" />
                            Add New Asset
                        </Button>
                    </div>


                    {/* Dynamic Tabs Content */}
                    {customTypes.map(type => (
                        <TabsContent key={type} value={type} className="m-0 border-none p-0">
                            <DynamicAssetTable
                                assets={customAssets.filter(a => a.type === type)}
                                onEdit={openEditDialog}
                                onDelete={(assetId) => {
                                    if (confirm("Are you sure you want to delete this asset?")) {
                                        setCustomAssets(prev => prev.filter(a => a.id !== assetId));
                                    }
                                }}
                                onDeleteSpec={(specType) => {
                                    if (confirm(`Are you sure you want to delete the "${specType}" specification? All associated assets will be permanently removed.`)) {
                                        // 1. Remove from types
                                        const newTypes = customTypes.filter(t => t !== specType);
                                        setCustomTypes(newTypes);

                                        // 2. Remove assets
                                        const newAssets = customAssets.filter(a => a.type !== specType);
                                        setCustomAssets(newAssets);
                                        localStorage.setItem('assets_custom', JSON.stringify(newAssets));

                                        // 3. Remove schema (No-op for backend for now as backend delete not yet requested)
                                    }
                                }}
                                customType={type}
                            />
                        </TabsContent>
                    ))}
                </Tabs>

                <EditAssetDialog
                    asset={editingAsset}
                    open={editDialogOpen}
                    onOpenChange={setEditDialogOpen}
                    onSave={handleEditAsset}
                />
            </div>
        </SidebarInset>
    )
}
