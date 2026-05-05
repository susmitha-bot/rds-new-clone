"use client"

import { useState, useEffect } from "react"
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
  Loader2,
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
import { fetchScopeById } from "@/store/slices/scopeSlice"
import { updateSubscope, fetchSubscopes } from "@/store/slices/subscopeSlice"

const SCOPE_TYPE_META: Record<string, { label: string; icon: React.ReactNode }> = {
  "3d_model": { label: "3D Model", icon: <Layers size={14} /> },
  "2d_model": { label: "2D Model", icon: <FileText size={14} /> },
  "custom":   { label: "Custom",   icon: <FileText size={14} /> },
}

export default function EditSubscopePage() {
  const navigate = useNavigate()
  const { projectId = "", scopeId = "", subscopeId = "" } = useParams<{
    projectId: string
    scopeId: string
    subscopeId: string
  }>()

  const dispatch = useAppDispatch()
  const selectedScope = useAppSelector((state) => state.scope.selectedScope)
  const subscopes = useAppSelector((state) => state.subscope.subscopes)

  const currentSubscope = subscopes.find((s) => String(s.id) === String(subscopeId))
  const parentScopeType = (currentSubscope?.subtask_type as string) || ""
  const is3D     = parentScopeType === "3d_model"
  const is2D     = parentScopeType === "2d_model"
  const isCustom = parentScopeType === "custom"
  const isSheet  = is2D || isCustom

  const scopeBudget: number = selectedScope?.initial_fund ?? 0
  // Exclude the current subscope's own fund so remaining reflects what's left for others
  const alreadyAllocated: number = subscopes
    .filter((s) => String(s.id) !== String(subscopeId))
    .reduce((sum: number, t) => sum + (t.initial_fund ?? 0), 0)
  const remainingBudget = scopeBudget - alreadyAllocated

  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)

  // Form state
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [sheetPricingMode, setSheetPricingMode] = useState<"hourly" | "sheet">("hourly")
  const [hourlyPrice, setHourlyPrice] = useState<number>(0)
  const [baseAmount, setBaseAmount] = useState<number>(0)
  const [variation, setVariation] = useState<number>(0)
  const [visibilityPercent, setVisibilityPercent] = useState<number>(100)
  const [links, setLinks] = useState<{ label: string; url: string }[]>([])

  useEffect(() => {
    if (projectId && scopeId) {
      dispatch(fetchScopeById({ projectId, scopeId }))
      dispatch(fetchSubscopes({ scopeId }))
    }
  }, [projectId, scopeId, dispatch])

  // Pre-populate form once subscope is found in state
  useEffect(() => {
    if (!currentSubscope || ready) return
    setTitle((currentSubscope.subtask_title as string) || "")
    setDescription((currentSubscope.description as string) || "")
    setStartDate(
      currentSubscope.start_date
        ? (currentSubscope.start_date as string).split("T")[0]
        : ""
    )
    setEndDate(
      currentSubscope.end_date
        ? (currentSubscope.end_date as string).split("T")[0]
        : ""
    )
    setBaseAmount(currentSubscope.initial_fund ?? 0)
    setVariation(currentSubscope.variation ?? 0)
    setVisibilityPercent(currentSubscope.pm_visibility ?? 100)
    setLinks(
      Array.isArray(currentSubscope.reference_links) ? currentSubscope.reference_links : []
    )
    const model3d = (currentSubscope as any).model_3d
    const model2d = (currentSubscope as any).model_2d
    const modelCustom = (currentSubscope as any).model_custom
    const modelData = model3d || model2d || modelCustom
    if (modelData?.hourly_price) setHourlyPrice(modelData.hourly_price)
    if (model2d?.pricing_type === "sheet_based" || modelCustom?.pricing_type === "sheet_based") {
      setSheetPricingMode("sheet")
    }
    setReady(true)
  }, [currentSubscope, ready])

  const totalScopeValue = baseAmount + variation
  const pmVisibleAmount = totalScopeValue * (visibilityPercent / 100)
  const isOverBudget = scopeBudget > 0 && baseAmount > remainingBudget

  const fmt = (val: number) =>
    new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(val)

  const addLink = () => setLinks([...links, { label: "", url: "" }])
  const removeLink = (index: number) => setLinks(links.filter((_, i) => i !== index))
  const updateLink = (index: number, field: "label" | "url", value: string) => {
    const next = [...links]
    next[index][field] = value
    setLinks(next)
  }

  const handleSubmit = async () => {
    if (!title.trim() || totalScopeValue <= 0) return
    const payload: Record<string, unknown> = {
      SubTask_title: title.trim(),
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
        pricing_type: sheetPricingMode === "sheet" ? "sheet_based" : "hourly",
        hourly_price: sheetPricingMode === "sheet" ? 0 : hourlyPrice,
      }
    } else if (isCustom) {
      payload.model_custom = {
        pricing_type: sheetPricingMode === "sheet" ? "sheet_based" : "hourly",
        hourly_price: sheetPricingMode === "sheet" ? 0 : hourlyPrice,
      }
    }

    try {
      setLoading(true)
      await dispatch(updateSubscope({ scopeId, subscopeId, payload })).unwrap()
      toast.success("Subscope updated successfully")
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
            <h1 className="text-base font-semibold">Edit Subscope</h1>
          </div>
        </header>

        <div className="flex flex-col gap-4 p-6 pb-0 max-w-400 mx-auto w-full h-[calc(100vh-3rem)] overflow-hidden">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6 shrink-0">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-primary">Edit Subscope</h1>
              <p className="text-muted-foreground text-sm hidden sm:block">Update pricing and financial allocation for this subscope.</p>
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
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin" />
                    Saving...
                  </span>
                ) : "Save Changes"}
              </Button>
            </div>
          </div>

          <main className="flex-1 min-h-0 overflow-y-auto">
            <div className="flex flex-col lg:flex-row">

              {/* LEFT: Identity */}
              <div className="flex-1 p-8 lg:border-r border-slate-100 space-y-8">

                {/* INHERITED SCOPE TYPE — read-only */}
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
                      <AlertCircle size={14} /> Unknown scope type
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

                {/* PRICING MODE — only for 2D / custom */}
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

                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Subscope details..."
                    className="min-h-[100px] border-slate-200 resize-none [field-sizing:fixed] overflow-x-hidden break-all"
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
                        <span className={`text-[10px] font-bold ${isOverBudget ? "text-red-500" : "text-slate-400"}`}>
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
                        className={`pl-7 h-12 bg-white font-bold text-lg shadow-sm ${isOverBudget ? "border-red-200 focus:ring-red-500" : "border-slate-200"}`}
                      />
                    </div>
                    {isOverBudget && (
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

                {/* Hourly Price */}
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
