import { useState, useMemo, useEffect } from "react"
import { AssetTable } from "@/components/assets/AssetTable"
import { SoftwareTable } from "@/components/assets/SoftwareTable"
import { EditAssetDialog } from "@/components/assets/EditAssetDialog"
import { DynamicAssetTable } from "@/components/assets/DynamicAssetTable"
import { defaultSystems, defaultHrAssets, defaultSoftwareAssets } from "@/components/assets/seed-data"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { differenceInDays, parseISO } from "date-fns"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default function AssetsPage() {
    const navigate = useNavigate()
    const [assets, setAssets] = useState<any[]>(() => {
        const stored = localStorage.getItem('assets_systems');
        if (stored) return JSON.parse(stored);
        return defaultSystems;
    });

    const [hrAssets, setHrAssets] = useState<any[]>(() => {
        const stored = localStorage.getItem('assets_hr');
        if (stored) return JSON.parse(stored);
        return defaultHrAssets;
    });

    const [softwareAssets, setSoftwareAssets] = useState<any[]>(() => {
        const stored = localStorage.getItem('assets_software');
        if (stored) return JSON.parse(stored);
        return defaultSoftwareAssets;
    });

    // Custom Stats
    const [customAssets, setCustomAssets] = useState<any[]>(() => {
        const stored = localStorage.getItem('assets_custom');
        if (stored) return JSON.parse(stored);
        return [];
    });

    const [customTypes, setCustomTypes] = useState<string[]>([]);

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

    // Save to localStorage
    useEffect(() => {
        localStorage.setItem('assets_systems', JSON.stringify(assets));
    }, [assets]);

    useEffect(() => {
        localStorage.setItem('assets_hr', JSON.stringify(hrAssets));
    }, [hrAssets]);

    useEffect(() => {
        localStorage.setItem('assets_software', JSON.stringify(softwareAssets));
    }, [softwareAssets]);

    useEffect(() => {
        localStorage.setItem('assets_custom', JSON.stringify(customAssets));
    }, [customAssets]);

    const [editingAsset, setEditingAsset] = useState<any | null>(null)
    const [editDialogOpen, setEditDialogOpen] = useState(false)

    const hasExpiringSoftware = useMemo(() => {
        return softwareAssets.some(sw => {
            const daysLeft = differenceInDays(parseISO(sw.expiryDate), new Date())
            return daysLeft >= 0 && daysLeft < 5
        })
    }, [softwareAssets])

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
        if ('expiryDate' in updatedAsset) {
            setSoftwareAssets(softwareAssets.map(a => a.id === updatedAsset.id ? updatedAsset : a))
        } else if (updatedAsset.type === "HR") {
            setHrAssets(hrAssets.map(a => a.id === updatedAsset.id ? updatedAsset : a))
        } else if (customTypes.includes(updatedAsset.type)) {
            setCustomAssets(customAssets.map(a => a.id === updatedAsset.id ? updatedAsset : a))
        } else {
            setAssets(assets.map(a => a.id === updatedAsset.id ? updatedAsset : a))
        }
        // Force refresh custom types if user added one via modal
        const storedSpecs = localStorage.getItem('custom_specs');
        if (storedSpecs) {
            setCustomTypes(JSON.parse(storedSpecs));
        }
        setEditingAsset(null)
    }

    const openEditDialog = (asset: any) => {
        setEditingAsset(asset)
        setEditDialogOpen(true)
    }

    const allAssets = [...assets, ...softwareAssets, ...hrAssets, ...customAssets]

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

                <Tabs defaultValue="systems" className="w-full">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                        <TabsList className="bg-muted/70  p-1 h-auto flex-wrap justify-start">
                            <TabsTrigger value="systems" className="font-medium text-muted-foreground/70 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm px-6">Systems</TabsTrigger>
                            <TabsTrigger value="software" className="relative text-muted-foreground/70 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm px-6">
                                Software
                                {hasExpiringSoftware && (
                                    <span className="absolute -top-1 -right-1 flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-300 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-400"></span>
                                    </span>
                                )}
                            </TabsTrigger>
                            <TabsTrigger value="hr" className="font-medium text-muted-foreground/70 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm px-6">HR Assets</TabsTrigger>
                            {/* Dynamic Tabs Headers */}
                            {customTypes.map(type => (
                                <TabsTrigger key={type} value={type} className="font-medium text-muted-foreground/70 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm px-6 capitalize">
                                    {type}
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

                    <TabsContent value="systems" className="m-0 border-none p-0">
                        <AssetTable
                            data={assets}
                            onEdit={openEditDialog}
                            onDelete={(id) => {
                                if (confirm("Are you sure you want to delete this system asset?")) {
                                    setAssets(prev => prev.filter(a => a.id !== id));
                                }
                            }}
                        />
                    </TabsContent>

                    <TabsContent value="software" className="m-0 border-none p-0">
                        <SoftwareTable
                            data={softwareAssets}
                            onEdit={openEditDialog}
                            onDelete={(id) => {
                                if (confirm("Are you sure you want to delete this software asset?")) {
                                    setSoftwareAssets(prev => prev.filter(a => a.id !== id));
                                }
                            }}
                        />
                    </TabsContent>

                    <TabsContent value="hr" className="m-0 border-none p-0">
                        <AssetTable
                            data={hrAssets}
                            onEdit={openEditDialog}
                            isHr={true}
                            onDelete={(id) => {
                                if (confirm("Are you sure you want to delete this HR asset?")) {
                                    setHrAssets(prev => prev.filter(a => a.id !== id));
                                }
                            }}
                        />
                    </TabsContent>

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
                                        localStorage.setItem('custom_specs', JSON.stringify(newTypes));

                                        // 2. Remove assets
                                        const newAssets = customAssets.filter(a => a.type !== specType);
                                        setCustomAssets(newAssets);
                                        localStorage.setItem('assets_custom', JSON.stringify(newAssets));

                                        // 3. Remove schema
                                        const storedSchemas = localStorage.getItem('custom_specs_schema');
                                        if (storedSchemas) {
                                            try {
                                                const schemas = JSON.parse(storedSchemas);
                                                delete schemas[specType];
                                                localStorage.setItem('custom_specs_schema', JSON.stringify(schemas));
                                            } catch (e) { console.error(e); }
                                        }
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
                    existingAssets={allAssets}
                />
            </div>
        </SidebarInset>
    )
}
