import { useState, useEffect, useCallback } from "react"
import { toast } from "sonner"
import { DynamicAssetTable } from "@/components/assets/DynamicAssetTable"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { getSpecifications } from "@/store/slices/specificationSlice"
import { IconBox } from "@tabler/icons-react"
import { fetchAssetList, fetchAssetFilterOptions, clearAssetFilterOptions, deleteAsset } from "@/store/slices/assetSlice"
import { useDebounce } from "@/hooks/use-debounce"
import type { ColumnFiltersState, PaginationState } from "@tanstack/react-table"

export default function AssetsPage() {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()

    const { specifications, loading: specsLoading } = useAppSelector((state) => state.specification) || { specifications: [], loading: false }
    const { assetList, assetListLoading, assetPagination, assetFilterOptions, filterOptionsLoading } = useAppSelector((state) => state.asset)

    const [searchParams] = useSearchParams()
    const initialTab = searchParams.get("tab") || ""

    const [customTypes, setCustomTypes] = useState<string[]>([])
    const [activeTab, setActiveTab] = useState<string>(initialTab)
    const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
    const [search, setSearch] = useState("")
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
    const debouncedSearch = useDebounce(search, 400)

    useEffect(() => {
        dispatch(getSpecifications())
    }, [dispatch])

    useEffect(() => {
        if (specifications && specifications.length > 0) {
            const types = specifications.map((s: any) => s.specification)
            setCustomTypes(types)
            if (!activeTab && types.length > 0) {
                // If initial tab from URL is valid, use it; otherwise default to first
                const urlTab = searchParams.get("tab")
                const matchedTab = urlTab ? types.find((t: string) => t.toLowerCase() === urlTab.toLowerCase()) : null
                setActiveTab(matchedTab || types[0])
            }
        }
    }, [specifications])

    const getActiveSpec = useCallback(() => {
        return specifications.find((s: any) => s.specification === activeTab)
    }, [specifications, activeTab])

    const fetchList = useCallback((
        tab: string,
        page: number,
        pageSize: number,
        searchVal: string,
        filters: ColumnFiltersState
    ) => {
        const spec = specifications.find((s: any) => s.specification === tab)
        if (!spec) return
        dispatch(fetchAssetList({
            specId: spec.id,
            page: page + 1,
            limit: pageSize,
            search: searchVal || undefined,
            filters: filters.map(f => ({
                id: f.id,
                value: Array.isArray(f.value) ? f.value as string[] : [f.value as string]
            })),
        }))
    }, [dispatch, specifications])

    // Fetch list when tab/pagination/search/filters change
    useEffect(() => {
        if (!activeTab) return
        fetchList(activeTab, pagination.pageIndex, pagination.pageSize, debouncedSearch, columnFilters)
    }, [activeTab, pagination.pageIndex, pagination.pageSize, debouncedSearch, columnFilters, fetchList])

    // When tab changes: reset state and clear filter options cache
    const handleTabChange = (tab: string) => {
        setActiveTab(tab)
        setPagination({ pageIndex: 0, pageSize: 10 })
        setSearch("")
        setColumnFilters([])
        dispatch(clearAssetFilterOptions())
    }

    const handleFetchFilterOptions = (category: string) => {
        const spec = getActiveSpec()
        if (!spec) return
        if (assetFilterOptions[category]) return // already fetched
        dispatch(fetchAssetFilterOptions({ specId: spec.id, category }))
    }

    const handleEditAsset = (id: string) => {
        navigate(`/asset-registry/${id}/edit?tab=${encodeURIComponent(activeTab)}`)
    }

    const handleDeleteAsset = async (id: string) => {
        try {
            await dispatch(deleteAsset(id)).unwrap()
            toast.success("Asset deleted")
            fetchList(activeTab, pagination.pageIndex, pagination.pageSize, debouncedSearch, columnFilters)
        } catch (error: any) {
            toast.error(error || "Failed to delete asset")
        }
    }

    const activeSpecCustomFields = getActiveSpec()?.custom_properties || []

    return (
        <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <h1 className="text-base font-semibold">Assets</h1>
                </div>
            </header>

            <div className="flex flex-col gap-2 p-6 pb-0 pt-2 max-w-400 mx-auto w-full h-[calc(100vh-3rem)] overflow-y-auto">
                <div className="flex flex-col pb-2 sm:flex-row items-center justify-between gap-2 border-b shrink-0">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-primary">Assets Inventory</h1>
                        <p className="text-muted-foreground text-sm hidden sm:block">Manage company assets and equipment.</p>
                    </div>
                    <PermissionGate module="Asset_Management" permissionKey="can_change_asset">
                        <Button
                            size="sm"
                            onClick={() => navigate('/asset-registry/add')}
                            className="gap-2 font-bold shadow-sm"
                        >
                            <Plus className="h-4 w-4" />
                            Add New Asset
                        </Button>
                    </PermissionGate>
                </div>

                {specsLoading ? (
                    <div className="flex flex-1 items-center justify-center py-24">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-400" />
                    </div>
                ) : customTypes.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-muted/5 rounded-2xl border border-dashed border-muted-foreground/20 mt-4">
                        <div className="h-12 w-12 rounded-full bg-muted/10 flex items-center justify-center mb-4">
                            <IconBox className="h-6 w-6 text-muted-foreground/30" />
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">No assets found</h3>
                        <p className="text-xs text-slate-500 mt-1">Click 'Add New Asset' to create one</p>
                        <Button size="sm" onClick={() => navigate('/asset-registry/add')} className="gap-2 font-bold shadow-sm mt-4">
                            <Plus className="h-4 w-4" />
                            Add New Asset
                        </Button>
                    </div>
                ) : (
                    <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full flex-1">
                        <TabsList className="bg-muted/70 p-1 h-auto flex-wrap justify-start mb-1">
                            {customTypes.map(type => (
                                <TabsTrigger
                                    key={type}
                                    value={type}
                                    className="font-medium text-muted-foreground/70 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm px-6 capitalize"
                                >
                                    {type}
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        {customTypes.map(type => (
                            <TabsContent key={type} value={type} className="m-0 border-none p-0">
                                <DynamicAssetTable
                                    data={assetList}
                                    loading={assetListLoading}
                                    customType={type}
                                    filterCategories={activeSpecCustomFields}
                                    filterOptions={assetFilterOptions}
                                    filterOptionsLoading={filterOptionsLoading}
                                    rowCount={assetPagination.total}
                                    pageCount={assetPagination.totalPages}
                                    pagination={pagination}
                                    onPaginationChange={setPagination}
                                    search={search}
                                    onSearchChange={setSearch}
                                    columnFilters={columnFilters}
                                    onColumnFiltersChange={setColumnFilters}
                                    onFetchFilterOptions={handleFetchFilterOptions}
                                    onEdit={handleEditAsset}
                                    onDelete={handleDeleteAsset}
                                />
                            </TabsContent>
                        ))}
                    </Tabs>
                )}
            </div>
        </SidebarInset>
    )
}
