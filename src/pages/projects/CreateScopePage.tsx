"use client"

import { useRef, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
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
  Pencil,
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
import { createScope, importSheets } from "@/store/slices/scopeSlice"

export default function CreateScopePage() {
  const navigate = useNavigate()
  const { projectId = "" } = useParams<{ projectId: string }>()

  const dispatch = useAppDispatch()
  const projectDetail = useAppSelector((state) => (state as any).project?.project)
  const scopes = useAppSelector((state) => state.scope.scopes)
  const totalProjectBudget: number = (projectDetail as any)?.contractAmount || 0
  const alreadyAllocated: number = scopes.reduce((sum, s) => sum + ((s as any).initial_fund || 0), 0)
  const [loading, setLoading] = useState(false)

  // Identity fields
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  // Scope type & pricing
  const [scopeType, setScopeType] = useState<string | null>(null)
  const [customScopeTypes, setCustomScopeTypes] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("custom_scope_types") || "[]") } catch { return [] }
  })
  const [showCustomInput, setShowCustomInput] = useState(false)
  const [newCustomTypeInput, setNewCustomTypeInput] = useState("")
  const [sheetPricingMode, setSheetPricingMode] = useState<"hourly" | "sheet">("hourly")
  const [sheetCount, setSheetCount] = useState<number>(0)
  const [sheetDetails, setSheetDetails] = useState<{
    name: string
    price: number
    drawing_number: string
    drawing_description: string
    drawing_category: string
  }[]>([])
  const [hourlyPrice, setHourlyPrice] = useState<number>(0)

  // Financial fields
  const [baseAmount, setBaseAmount] = useState<number>(0)
  const [variation, setVariation] = useState<number>(0)
  const [visibilityPercent, setVisibilityPercent] = useState<number>(100)

  // Import sheet
  const [importSheetFile, setImportSheetFile] = useState<File | null>(null)
  const [importLoading, setImportLoading] = useState(false)
  const importFileRef = useRef<HTMLInputElement>(null)

  // Links
  const [links, setLinks] = useState<{ label: string; url: string }[]>([])

  const handleSheetCountChange = (count: number) => {
    setSheetCount(count)
    const newDetails = Array.from({ length: count }, (_, i) => ({
      name: sheetDetails[i]?.name || "",
      price: sheetDetails[i]?.price || 0,
      drawing_number: sheetDetails[i]?.drawing_number || "",
      drawing_description: sheetDetails[i]?.drawing_description || "",
      drawing_category: sheetDetails[i]?.drawing_category || "",
    }))
    setSheetDetails(newDetails)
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
    const newLinks = [...links]
    newLinks[index][field] = value
    setLinks(newLinks)
  }

  const addCustomType = (name: string) => {
    const updated = [...customScopeTypes, name]
    setCustomScopeTypes(updated)
    localStorage.setItem("custom_scope_types", JSON.stringify(updated))
    setScopeType(name)
    setShowCustomInput(false)
    setNewCustomTypeInput("")
  }

  const removeCustomType = (name: string) => {
    const updated = customScopeTypes.filter((t) => t !== name)
    setCustomScopeTypes(updated)
    localStorage.setItem("custom_scope_types", JSON.stringify(updated))
    if (scopeType === name) setScopeType(null)
  }

  const isCustomType = scopeType !== null && scopeType !== "Model" && scopeType !== "Sheets"

  const remainingBudget = totalProjectBudget - alreadyAllocated
  const totalScopeValue = baseAmount + variation
  const pmVisibleAmount = totalScopeValue * (visibilityPercent / 100)
  const isOverBudget = totalScopeValue > remainingBudget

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
      scope_title: title.trim(),
      scope_type: scopeType === "Model" ? "3d_model" : scopeType === "Sheets" ? "2d_model" : "custom",
      description: description.trim() || undefined,
      start_date: startDate ? new Date(startDate).toISOString() : undefined,
      end_date: endDate ? new Date(endDate).toISOString() : undefined,
      initial_fund: baseAmount,
      variation,
      pm_visibility: visibilityPercent,
      visible_amount: Math.round((visibilityPercent / 100) * baseAmount),
      reference_links: links.filter((l) => l.label.trim() && l.url.trim()),
    }

    if (scopeType === "Model") {
      payload.model_3d = { hourly_price: hourlyPrice }
    } else if (scopeType === "Sheets") {
      payload.model_2d = {
        pricing_type: isSheetBased ? "sheet_based" : "hourly",
        hourly_price: isSheetBased ? 0 : hourlyPrice,
        no_of_sheets: isSheetBased ? sheetCount : 0,
        ...(isSheetBased && mappedSheetDetails.length > 0 && { sheet_details: mappedSheetDetails }),
      }
    } else if (isCustomType) {
      payload.custom_type_name = scopeType
      payload.model_custom = {
        pricing_type: isSheetBased ? "sheet_based" : "hourly",
        hourly_price: isSheetBased ? 0 : hourlyPrice,
        no_of_sheets: isSheetBased ? sheetCount : 0,
        ...(isSheetBased && mappedSheetDetails.length > 0 && { sheet_details: mappedSheetDetails }),
      }
    }

    try {
      setLoading(true)
      const result = await dispatch(createScope({ projectId, payload })).unwrap()
      const newScopeId = result?.response?.data?.id ?? result?.data?.id ?? result?.id
      if (importSheetFile && newScopeId) {
        const apiScopeType = scopeType === "Model" ? "3d_model" : scopeType === "Sheets" ? "2d_model" : "custom"
        try {
          setImportLoading(true)
          await dispatch(importSheets({ projectId, scopeId: newScopeId, scopeType: apiScopeType, file: importSheetFile })).unwrap()
          toast.success("Scope created and sheets imported successfully")
        } catch {
          toast.success("Scope created successfully")
          toast.error("Sheet import failed — you can re-import from the scope detail page")
        } finally {
          setImportLoading(false)
        }
      } else {
        toast.success("Scope created successfully")
      }
      navigate(-1)
    } catch (error) {
      toast.error(error as string)
    } finally {
      setLoading(false)
    }
  }

  return (
    <SidebarProvider style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
      <AppSidebar variant="inset" />

      <SidebarInset className="bg-white max-h-[95vh]">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <div className="flex w-full items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
            <h1 className="text-base font-semibold">Scope Item Allocation</h1>
          </div>
        </header>

        <div className="flex flex-col gap-4 p-6 pb-0 max-w-400 mx-auto w-full h-[calc(100vh-3rem)] overflow-hidden">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6 shrink-0">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-primary">Scope Item Allocation</h1>
              <p className="text-muted-foreground text-sm hidden sm:block">Define scope type, pricing, and financial allocation for this project.</p>
            </div>
            <div className="flex items-center gap-3">
              {totalScopeValue > 0 && (
                <div className="hidden sm:block text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-0.5">Total Scope</p>
                  <p className={`text-lg font-bold ${isOverBudget ? "text-red-500" : "text-slate-900"}`}>{fmt(totalScopeValue)}</p>
                </div>
              )}
              <Button variant="ghost" onClick={() => navigate(-1)} disabled={loading} className="font-semibold text-slate-500">
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={isOverBudget || totalScopeValue <= 0 || !scopeType || loading}
                onClick={handleSubmit}
                className="gap-2 bg-primary hover:bg-primary/90 shadow-md font-bold h-10 px-5"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin" /> Creating...
                  </span>
                ) : "Create Scope"}
              </Button>
            </div>
          </div>

          <main className="flex-1 min-h-0 overflow-y-auto">
          <div className="flex flex-col lg:flex-row">

            {/* LEFT: Identity */}
            <div className="flex-1 p-8 lg:border-r border-slate-100 space-y-8">
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Scope Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Structural Steel Modeling"
                  className="h-11 border-slate-200 focus:ring-slate-400"
                />
              </div>

              {/* SCOPE TYPE */}
              <div className="space-y-3">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Scope Type</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  <button
                    onClick={() => setScopeType("Model")}
                    className={`flex-1 flex items-center justify-between p-4 rounded-lg border transition-all ${scopeType === "Model"
                      ? "border-slate-900 bg-slate-50 text-slate-900"
                      : "border-slate-200 bg-white text-slate-400 hover:border-slate-300"
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <Layers size={18} />
                      <span className="text-sm font-medium">3D Model</span>
                    </div>
                    {scopeType === "Model" && <Check size={16} className="text-slate-900" />}
                  </button>

                  <button
                    onClick={() => setScopeType("Sheets")}
                    className={`flex-1 flex items-center justify-between p-4 rounded-lg border transition-all ${scopeType === "Sheets"
                      ? "border-slate-900 bg-slate-50 text-slate-900"
                      : "border-slate-200 bg-white text-slate-400 hover:border-slate-300"
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <FileText size={18} />
                      <span className="text-sm font-medium">2D Model</span>
                    </div>
                    {scopeType === "Sheets" && <Check size={16} className="text-slate-900" />}
                  </button>

                  {customScopeTypes.map((type) => (
                    <button
                      key={type}
                      onClick={() => setScopeType(type)}
                      className={`flex-1 flex items-center justify-between p-4 rounded-lg border transition-all ${scopeType === type
                        ? "border-slate-900 bg-slate-50 text-slate-900"
                        : "border-slate-200 bg-white text-slate-400 hover:border-slate-300"
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <Pencil size={18} />
                        <span className="text-sm font-medium">{type}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {scopeType === type && <Check size={16} className="text-slate-900" />}
                        <span
                          role="button"
                          onClick={(e) => { e.stopPropagation(); removeCustomType(type) }}
                          className="p-0.5 rounded hover:text-red-500 transition-colors"
                        >
                          <X size={13} />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                {showCustomInput ? (
                  <div className="flex gap-2 items-center pt-1">
                    <Input
                      autoFocus
                      value={newCustomTypeInput}
                      onChange={(e) => setNewCustomTypeInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const trimmed = newCustomTypeInput.trim()
                          if (!trimmed) return
                          addCustomType(trimmed)
                        }
                        if (e.key === "Escape") { setShowCustomInput(false); setNewCustomTypeInput("") }
                      }}
                      placeholder="e.g. Structural Analysis"
                      className="h-9 border-slate-200 text-sm flex-1"
                    />
                    <Button
                      size="sm"
                      disabled={!newCustomTypeInput.trim()}
                      onClick={() => {
                        const trimmed = newCustomTypeInput.trim()
                        if (!trimmed) return
                        addCustomType(trimmed)
                      }}
                      className="h-9 px-4 bg-slate-900 hover:bg-black text-white text-xs font-bold"
                    >
                      Add
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => { setShowCustomInput(false); setNewCustomTypeInput("") }}
                      className="h-9 w-9 p-0 text-slate-400 hover:text-slate-600"
                    >
                      <X size={14} />
                    </Button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowCustomInput(true)}
                    className="text-xs font-semibold text-slate-400 hover:text-slate-600 flex items-center gap-1.5 transition-colors"
                  >
                    <Plus size={12} />
                    Add Custom Type
                  </button>
                )}
              </div>

              {/* PRICING MODE — for 2D Sheets and custom types */}
              {(scopeType === "Sheets" || isCustomType) && (
                <div className="space-y-3">
                  <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pricing Mode</Label>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setSheetPricingMode("hourly")}
                      className={`flex-1 flex items-center justify-between p-3 rounded-lg border transition-all text-sm font-medium ${sheetPricingMode === "hourly"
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
                      className={`flex-1 flex items-center justify-between p-3 rounded-lg border transition-all text-sm font-medium ${sheetPricingMode === "sheet"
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

              {/* IMPORT SHEET */}
              {sheetPricingMode === "sheet" && (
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
                      className="text-xs font-semibold text-slate-400 hover:text-slate-600 flex items-center gap-1.5 transition-colors"
                    >
                      <Upload size={12} />
                      Import Sheet 
                    </button>
                  )}
                </div>
              )}

              {/* SHEET DETAILS — for sheet-based pricing on 2D Sheets and custom types */}
              {(scopeType === "Sheets" || isCustomType) && sheetPricingMode === "sheet" && (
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
                  placeholder="Scope details..."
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
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                    <Link size={12} /> Reference Links
                  </Label>
                </div>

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
                    <span className={`text-[10px] font-bold ${isOverBudget ? "text-red-500" : "text-slate-400"}`}>
                      Remaining: {fmt(remainingBudget)}
                    </span>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                    <Input
                      type="number"
                      value={baseAmount || ""}
                      onChange={(e) => setBaseAmount(Number(e.target.value))}
                      className={`pl-7 h-12 bg-white font-bold text-lg ${isOverBudget ? "border-red-200 focus:ring-red-500" : "border-slate-200 shadow-sm"}`}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Variation</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                    <Input
                      type="number"
                      value={variation || ""}
                      onChange={(e) => setVariation(Number(e.target.value))}
                      className={`pl-7 h-12 bg-white font-bold text-lg ${isOverBudget ? "border-red-200 focus:ring-red-500" : "border-slate-200 shadow-sm"}`}
                    />
                  </div>
                </div>

                {isOverBudget && (
                  <div className="flex items-center gap-2 text-red-500 text-[10px] font-bold uppercase p-2 rounded-lg bg-red-50 border border-red-100">
                    <AlertCircle size={14} /> Exceeds Project Budget
                  </div>
                )}
              </div>

              {/* Hourly Price — for Model, or Sheets/custom type + hourly pricing */}
              {(scopeType === "Model" || ((scopeType === "Sheets" || isCustomType) && sheetPricingMode === "hourly")) && (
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
