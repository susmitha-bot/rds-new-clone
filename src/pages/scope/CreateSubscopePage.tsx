"use client"

import { useRef, useState, useEffect } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import {
  CalendarDays,
  Wallet,
  Eye,
  AlertCircle,
  Layers,
  FileText,
  Check,
  Clock,
  Link,
  Plus,
  X,
  Hash,
  Loader2,
  Upload,
} from "lucide-react"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { toast } from "sonner"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { importSheets, fetchScopeById } from "@/store/slices/scopeSlice"
import { createSubscope, fetchSubscopes } from "@/store/slices/subscopeSlice"

// Maps API scope type string → human label + icon
const SCOPE_TYPE_META: Record<string, { label: string; icon: React.ReactNode }> = {
  "3d_model": { label: "3D Model", icon: <Layers size={14} /> },
  "2d_model": { label: "2D Model", icon: <FileText size={14} /> },
  "custom":   { label: "Custom",   icon: <FileText size={14} /> },
}

export default function CreateSubscopePage() {
  const navigate = useNavigate()
  const { projectId = "", scopeId = "" } = useParams<{ projectId: string; scopeId: string }>()
  const [searchParams] = useSearchParams()

  // Inherit type from parent scope via ?type= query param
  const parentScopeType = searchParams.get("type") || ""
  const is3D     = parentScopeType === "3d_model"
  const is2D     = parentScopeType === "2d_model"
  const isCustom = parentScopeType === "custom"
  const isSheet  = is2D || isCustom

  const dispatch = useAppDispatch()
  const selectedScope = useAppSelector((state) => state.scope.selectedScope)
  const subscopes = useAppSelector((state) => state.subscope.subscopes)
  const scopeBudget: number = selectedScope?.initial_fund ?? 0
  const alreadyAllocated: number = subscopes.reduce((sum: number, t) => sum + (t.initial_fund ?? 0), 0)
  const remainingBudget = scopeBudget - alreadyAllocated

  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (projectId && scopeId) {
      dispatch(fetchScopeById({ projectId, scopeId }))
      dispatch(fetchSubscopes({ scopeId }))
    }
  }, [projectId, scopeId, dispatch])

  // Identity fields
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  // Pricing (only relevant for 2D / custom)
  const [sheetPricingMode, setSheetPricingMode] = useState<"hourly" | "sheet">("hourly")
  const [hourlyPrice, setHourlyPrice] = useState<number>(0)

  // Sheet details (only when sheetPricingMode === "sheet")
  const [sheetCount, setSheetCount] = useState<number>(0)
  const [sheetDetails, setSheetDetails] = useState<{
    name: string
    price: number
    drawing_number: string
    drawing_description: string
    drawing_category: string
  }[]>([])

  // Import sheet file
  const [importSheetFile, setImportSheetFile] = useState<File | null>(null)
  const [importLoading, setImportLoading] = useState(false)
  const importFileRef = useRef<HTMLInputElement>(null)

  // Financial fields
  const [baseAmount, setBaseAmount] = useState<number>(0)
  const [variation, setVariation] = useState<number>(0)
  const [visibilityPercent, setVisibilityPercent] = useState<number>(100)

  // Links
  const [links, setLinks] = useState<{ label: string; url: string }[]>([])

  const handleSheetCountChange = (count: number) => {
    setSheetCount(count)
    setSheetDetails(
      Array.from({ length: count }, (_, i) => ({
        name: sheetDetails[i]?.name || "",
        price: sheetDetails[i]?.price || 0,
        drawing_number: sheetDetails[i]?.drawing_number || "",
        drawing_description: sheetDetails[i]?.drawing_description || "",
        drawing_category: sheetDetails[i]?.drawing_category || "",
      }))
    )
  }

  const updateSheetDetail = (
    index: number,
    field: "name" | "price" | "drawing_number" | "drawing_description" | "drawing_category",
    value: string,
  ) => {
    const updated = [...sheetDetails]
    if (field === "price") updated[index].price = Number(value)
    else updated[index][field] = value
    setSheetDetails(updated)
  }

  const addLink = () => setLinks([...links, { label: "", url: "" }])
  const removeLink = (index: number) => setLinks(links.filter((_, i) => i !== index))
  const updateLink = (index: number, field: "label" | "url", value: string) => {
    const next = [...links]
    next[index][field] = value
    setLinks(next)
  }

  const totalScopeValue = baseAmount + variation
  const pmVisibleAmount = totalScopeValue * (visibilityPercent / 100)

  const fmt = (val: number) =>
    new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(val)

  const handleSubmit = async () => {
    const isSheetBased = sheetPricingMode === "sheet"
    const mappedSheetDetails = sheetDetails.map((s) => ({
      sheet_name: s.name,
      price: s.price,
      drawing_number: s.drawing_number,
      drawing_description: s.drawing_description,
      drawing_category: s.drawing_category,
    }))

    const payload: Record<string, unknown> = {
      SubTask_title: title.trim(),
      SubTask_type: parentScopeType,
      description: description.trim() || undefined,
      start_date: startDate ? new Date(startDate).toISOString() : undefined,
      end_date: endDate ? new Date(endDate).toISOString() : undefined,
      initial_fund: baseAmount,
      variation,
      pm_visibility: visibilityPercent,
      visible_amount: Math.round((visibilityPercent / 100) * baseAmount),
      reference_links: links.filter((l) => l.label.trim() && l.url.trim()),
    }

    if (is3D) {
      payload.model_3d = { hourly_price: hourlyPrice }
    } else if (is2D) {
      payload.model_2d = {
        pricing_type: isSheetBased ? "sheet_based" : "hourly",
        hourly_price: isSheetBased ? 0 : hourlyPrice,
        no_of_sheets: isSheetBased ? sheetCount : 0,
        ...(isSheetBased && mappedSheetDetails.length > 0 && { sheet_details: mappedSheetDetails }),
      }
    } else if (isCustom) {
      payload.model_custom = {
        pricing_type: isSheetBased ? "sheet_based" : "hourly",
        hourly_price: isSheetBased ? 0 : hourlyPrice,
        no_of_sheets: isSheetBased ? sheetCount : 0,
        ...(isSheetBased && mappedSheetDetails.length > 0 && { sheet_details: mappedSheetDetails }),
      }
    }

    try {
      setLoading(true)
      const result = await dispatch(createSubscope({ scopeId, payload })).unwrap()
      const newSubscopeId = result?.response?.data?.id ?? result?.data?.id ?? result?.id

      if (importSheetFile && newSubscopeId && (is2D || isCustom)) {
        try {
          setImportLoading(true)
          await dispatch(importSheets({
            projectId,
            scopeId,
            scopeType: parentScopeType,
            file: importSheetFile,
          })).unwrap()
          toast.success("Subscope created and sheets imported successfully")
        } catch {
          toast.success("Subscope created successfully")
          toast.error("Sheet import failed — you can re-import later")
        } finally {
          setImportLoading(false)
        }
      } else {
        toast.success("Subscope created successfully")
      }
      navigate(`/project/${projectId}/scope/${scopeId}`)
    } catch (error) {
      toast.error(error as string)
    } finally {
      setLoading(false)
    }
  }

  const typeMeta = SCOPE_TYPE_META[parentScopeType]

  return (
    <SidebarProvider style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
      <AppSidebar variant="inset" />

      <SidebarInset className="bg-white max-h-[95vh]">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <div className="flex w-full items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
            <h1 className="text-base font-semibold">Create Subscope</h1>
          </div>
        </header>

        <div className="flex flex-col gap-4 p-6 pb-0 max-w-400 mx-auto w-full h-[calc(100vh-3rem)] overflow-hidden">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6 shrink-0">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-primary">Subscope Allocation</h1>
              <p className="text-muted-foreground text-sm hidden sm:block">Define pricing and financial allocation for this subscope.</p>
            </div>
            <div className="flex items-center gap-3">
              {totalScopeValue > 0 && (
                <div className="hidden sm:block text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-0.5">Total Value</p>
                  <p className="text-lg font-bold text-slate-900">{fmt(totalScopeValue)}</p>
                </div>
              )}
              <Button variant="ghost" onClick={() => navigate(-1)} disabled={loading} className="font-semibold text-slate-500">
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={totalScopeValue <= 0 || !title.trim() || loading}
                onClick={handleSubmit}
                className="gap-2 bg-primary hover:bg-primary/90 shadow-md font-bold h-10 px-5"
              >
                {loading || importLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin" />
                    {importLoading ? "Importing..." : "Creating..."}
                  </span>
                ) : "Create Subscope"}
              </Button>
            </div>
          </div>

          <main className="flex-1 min-h-0 overflow-y-auto">
            <div className="flex flex-col lg:flex-row">

              {/* LEFT: Identity */}
              <div className="flex-1 p-8 lg:border-r border-slate-100 space-y-8">

                {/* INHERITED SCOPE TYPE — read-only badge */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Inherited Scope Type</Label>
                  {typeMeta ? (
                    <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-900 bg-slate-50 text-slate-900">
                      {typeMeta.icon}
                      <span className="text-sm font-semibold">{typeMeta.label}</span>
                      <Check size={14} className="text-slate-900 ml-1" />
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-amber-600 text-[10px] font-bold uppercase p-2 rounded-lg bg-amber-50 border border-amber-100">
                      <AlertCircle size={14} /> Unknown scope type — navigate from the scope detail page
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Subscope Title</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Foundation Detail Sheets"
                    className="h-11 border-slate-200 focus:ring-slate-400"
                  />
                </div>

                {/* PRICING MODE — only for 2D Sheets and custom */}
                {isSheet && (
                  <div className="space-y-3">
                    <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pricing Mode</Label>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setSheetPricingMode("hourly")}
                        className={`flex-1 flex items-center justify-between p-3 rounded-lg border transition-all text-sm font-medium cursor-pointer ${
                          sheetPricingMode === "hourly"
                            ? "border-slate-900 bg-slate-50 text-slate-900"
                            : "border-slate-200 bg-white text-slate-400 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Clock size={14} />
                          <span>Hourly</span>
                        </div>
                        {sheetPricingMode === "hourly" && <Check size={14} className="text-slate-900" />}
                      </button>
                      <button
                        onClick={() => setSheetPricingMode("sheet")}
                        className={`flex-1 flex items-center justify-between p-3 rounded-lg border transition-all text-sm font-medium cursor-pointer ${
                          sheetPricingMode === "sheet"
                            ? "border-slate-900 bg-slate-50 text-slate-900"
                            : "border-slate-200 bg-white text-slate-400 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <FileText size={14} />
                          <span>Sheet Based</span>
                        </div>
                        {sheetPricingMode === "sheet" && <Check size={14} className="text-slate-900" />}
                      </button>
                    </div>
                  </div>
                )}

                {/* IMPORT SHEET — only when sheet-based pricing */}
                {isSheet && sheetPricingMode === "sheet" && (
                  <div className="flex items-center gap-2">
                    <input
                      ref={importFileRef}
                      type="file"
                      accept=".xlsx"
                      className="hidden"
                      onChange={(e) => setImportSheetFile(e.target.files?.[0] ?? null)}
                    />
                    {importSheetFile ? (
                      <>
                        <span className="text-xs text-slate-500 truncate max-w-[160px]">{importSheetFile.name}</span>
                        <span className="text-[10px] font-semibold text-teal-600 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                          Will import on save
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={importLoading}
                          onClick={() => { setImportSheetFile(null); if (importFileRef.current) importFileRef.current.value = "" }}
                          className="h-8 w-8 p-0 text-slate-400 hover:text-red-500"
                        >
                          <X size={13} />
                        </Button>
                      </>
                    ) : (
                      <button
                        onClick={() => importFileRef.current?.click()}
                        className="text-xs font-semibold text-slate-400 hover:text-slate-600 flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Upload size={12} />
                        Import Sheet
                      </button>
                    )}
                  </div>
                )}

                {/* SHEET DETAILS — sheet-based pricing only */}
                {isSheet && sheetPricingMode === "sheet" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                        <Hash size={12} /> Number of Sheets
                      </Label>
                      <Input
                        type="number"
                        min={0}
                        value={sheetCount || ""}
                        placeholder="e.g. 3"
                        onChange={(e) => handleSheetCountChange(Math.max(0, Number(e.target.value)))}
                        className="h-10 border-slate-200 font-medium w-32"
                      />
                    </div>

                    {sheetCount > 0 && (
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sheet Details</Label>
                        <div className="space-y-3">
                          {sheetDetails.map((sheet, i) => (
                            <div key={i} className="rounded-lg border border-slate-200 p-3 space-y-2 bg-white">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sheet {i + 1}</span>
                              <div className="grid grid-cols-3 gap-2">
                                <Input
                                  placeholder="Sheet name"
                                  value={sheet.name}
                                  onChange={(e) => updateSheetDetail(i, "name", e.target.value)}
                                  className="h-9 border-slate-200 text-xs"
                                />
                                <Input
                                  placeholder="Drawing No."
                                  value={sheet.drawing_number}
                                  onChange={(e) => updateSheetDetail(i, "drawing_number", e.target.value)}
                                  className="h-9 border-slate-200 text-xs"
                                />
                                <Input
                                  placeholder="Category"
                                  value={sheet.drawing_category}
                                  onChange={(e) => updateSheetDetail(i, "drawing_category", e.target.value)}
                                  className="h-9 border-slate-200 text-xs"
                                />
                                <Input
                                  placeholder="Description"
                                  value={sheet.drawing_description}
                                  onChange={(e) => updateSheetDetail(i, "drawing_description", e.target.value)}
                                  className="h-9 border-slate-200 text-xs col-span-2"
                                />
                                <div className="relative">
                                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">$</span>
                                  <Input
                                    type="number"
                                    placeholder="Price"
                                    value={sheet.price || ""}
                                    onChange={(e) => updateSheetDetail(i, "price", e.target.value)}
                                    className="h-9 pl-6 border-slate-200 text-xs font-medium"
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Sheet Value</span>
                          <span className="text-sm font-bold text-slate-900">
                            ${sheetDetails.reduce((s, d) => s + d.price, 0).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Subscope details..."
                    className="min-h-[100px] border-slate-200 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <CalendarDays size={12} /> Start Date
                    </Label>
                    <Input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="h-10 border-slate-200 text-xs font-medium uppercase"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <CalendarDays size={12} /> End Date
                    </Label>
                    <Input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="h-10 border-slate-200 text-xs font-medium uppercase"
                    />
                  </div>
                </div>

                {/* REFERENCE LINKS */}
                <div className="space-y-3 pt-6 border-t border-slate-100">
                  <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                    <Link size={12} /> Reference Links
                  </Label>
                  <div className="space-y-2">
                    {links.map((link, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          placeholder="Label (e.g. Specs)"
                          value={link.label}
                          onChange={(e) => updateLink(index, "label", e.target.value)}
                          className="h-9 border-slate-200 text-xs flex-1"
                        />
                        <Input
                          placeholder="URL (https://...)"
                          value={link.url}
                          onChange={(e) => updateLink(index, "url", e.target.value)}
                          className="h-9 border-slate-200 text-xs flex-[2]"
                        />
                        <Button
                          onClick={() => removeLink(index)}
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-slate-400 hover:text-red-500"
                        >
                          <X size={14} />
                        </Button>
                      </div>
                    ))}
                    <Button
                      onClick={addLink}
                      variant="outline"
                      className="w-full h-9 border-dashed border-slate-300 text-slate-500 hover:text-slate-700 hover:border-slate-400 text-xs uppercase font-bold tracking-wider"
                    >
                      <Plus size={12} className="mr-2" /> Add Link
                    </Button>
                  </div>
                </div>
              </div>

              {/* RIGHT: Financials */}
              <div className="w-full lg:w-[400px] bg-slate-50/30 p-8 space-y-8 lg:border-l border-slate-100">
                <div className="flex items-center gap-2">
                  <Wallet size={16} className="text-slate-400" />
                  <h4 className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Financial Allocation</h4>
                </div>

                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Base Fund</Label>
                      {scopeBudget > 0 && (
                        <span className={`text-[10px] font-bold ${baseAmount > remainingBudget ? "text-red-500" : "text-slate-400"}`}>
                          Remaining: {fmt(Math.max(0, remainingBudget))}
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                      <Input
                        type="number"
                        value={baseAmount || ""}
                        onChange={(e) => setBaseAmount(Number(e.target.value))}
                        className={`pl-7 h-12 bg-white font-bold text-lg shadow-sm ${baseAmount > remainingBudget && scopeBudget > 0 ? "border-red-200 focus:ring-red-500" : "border-slate-200"}`}
                      />
                    </div>
                    {baseAmount > remainingBudget && scopeBudget > 0 && (
                      <div className="flex items-center gap-2 text-red-500 text-[10px] font-bold uppercase p-2 rounded-lg bg-red-50 border border-red-100">
                        <AlertCircle size={14} /> Exceeds Scope Budget
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Variation</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                      <Input
                        type="number"
                        value={variation || ""}
                        onChange={(e) => setVariation(Number(e.target.value))}
                        className="pl-7 h-12 bg-white font-bold text-lg border-slate-200 shadow-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Hourly Price — 3D always, or 2D/custom on hourly mode */}
                {(is3D || (isSheet && sheetPricingMode === "hourly")) && (
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <Clock size={12} /> Hourly Price (Rate)
                    </Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                      <Input
                        type="number"
                        placeholder="0.00"
                        value={hourlyPrice || ""}
                        onChange={(e) => setHourlyPrice(Number(e.target.value))}
                        className="pl-7 h-10 bg-white border-slate-200 font-medium"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold uppercase">/ HR</span>
                    </div>
                  </div>
                )}

                {/* PM Visibility */}
                <div className="pt-6 border-t border-slate-200 space-y-6">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Eye size={14} className="text-slate-400" />
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">PM Visibility</span>
                    </div>
                    <div className="relative w-20">
                      <Input
                        type="number"
                        value={visibilityPercent}
                        onChange={(e) => setVisibilityPercent(Math.min(100, Math.max(0, Number(e.target.value))))}
                        className="h-8 pr-5 text-right text-xs font-bold border-slate-200"
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold">%</span>
                    </div>
                  </div>

                  <Slider value={[visibilityPercent]} max={100} onValueChange={(val) => setVisibilityPercent(val[0])} />

                  <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-1 shadow-sm">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Visible Amount</p>
                    <p className="text-xl font-bold text-slate-900 tracking-tight">{fmt(pmVisibleAmount)}</p>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
