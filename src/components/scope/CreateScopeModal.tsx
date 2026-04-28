"use client"

import { useState } from "react"
import {
  CircleDollarSign,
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
  Hash
} from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"

interface CreateScopeModalProps {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  totalProjectBudget: number
  alreadyAllocated: number
}

export default function CreateScopeModal({
  isOpen,
  setIsOpen,
  totalProjectBudget,
  alreadyAllocated,
}: CreateScopeModalProps) {
  const [scopeType, setScopeType] = useState<"Model" | "Sheets" | null>(null)
  const [sheetPricingMode, setSheetPricingMode] = useState<"hourly" | "sheet">("hourly")
  const [sheetCount, setSheetCount] = useState<number>(0)
  const [sheetDetails, setSheetDetails] = useState<{ name: string; price: number }[]>([])
  const [hourlyPrice, setHourlyPrice] = useState<number>(0)
  const [baseAmount, setBaseAmount] = useState<number>(0)
  const [variation, setVariation] = useState<number>(0)
  const [visibilityPercent, setVisibilityPercent] = useState<number>(100)
  const [links, setLinks] = useState<{ label: string; url: string }[]>([])

  const handleSheetCountChange = (count: number) => {
    setSheetCount(count)
    const newDetails = Array.from({ length: count }, (_, i) => ({
      name: sheetDetails[i]?.name || "",
      price: sheetDetails[i]?.price || 0,
    }))
    setSheetDetails(newDetails)
  }

  const updateSheetDetail = (index: number, field: "name" | "price", value: string) => {
    const updated = [...sheetDetails]
    if (field === "name") updated[index].name = value
    else updated[index].price = Number(value)
    setSheetDetails(updated)
  }

  const addLink = () => setLinks([...links, { label: "", url: "" }])
  const removeLink = (index: number) => setLinks(links.filter((_, i) => i !== index))
  const updateLink = (index: number, field: 'label' | 'url', value: string) => {
    const newLinks = [...links]
    newLinks[index][field] = value
    setLinks(newLinks)
  }

  const remainingBudget = totalProjectBudget - alreadyAllocated
  const totalScopeValue = baseAmount + variation
  const pmVisibleAmount = totalScopeValue * (visibilityPercent / 100)
  const isOverBudget = totalScopeValue > remainingBudget

  const fmt = (val: number) =>
    new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(val)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="p-0 border-none shadow-2xl bg-white rounded-xl overflow-hidden w-[95vw] lg:max-w-5xl max-h-[90vh] flex flex-col">

        {/* HEADER */}
        <DialogHeader className="px-8 py-5 border-b border-slate-100 bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-900">
              <CircleDollarSign size={20} />
            </div>
            <div>
              <DialogTitle className="text-lg font-semibold text-slate-900 tracking-tight">Scope Item Allocation</DialogTitle>
              <DialogDescription className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Budgeting & Deliverables</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* BODY - Single Scroll */}
        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col lg:flex-row min-h-full">

            {/* LEFT: Identity */}
            <div className="flex-1 p-8 lg:border-r border-slate-100 space-y-8">
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Scope Title</Label>
                <Input placeholder="e.g. Structural Steel Modeling" className="h-11 border-slate-200 focus:ring-slate-400" />
              </div>

              {/* CLEAN SCOPE TYPE */}
              <div className="space-y-3">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Scope Type</Label>
                <div className="flex gap-4">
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
                </div>
              </div>

              {/* PRICING MODE — only when 2D Sheets selected */}
              {scopeType === "Sheets" && (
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

              {/* SHEET DETAILS — only for sheet-based pricing */}
              {scopeType === "Sheets" && sheetPricingMode === "sheet" && (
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
                      <div className="space-y-2">
                        {sheetDetails.map((sheet, i) => (
                          <div key={i} className="flex gap-2 items-center">
                            <span className="text-[10px] font-bold text-slate-400 w-5 shrink-0 text-center">{i + 1}</span>
                            <Input
                              placeholder={`Sheet ${i + 1} name`}
                              value={sheet.name}
                              onChange={(e) => updateSheetDetail(i, "name", e.target.value)}
                              className="h-9 border-slate-200 text-xs flex-1"
                            />
                            <div className="relative w-28 shrink-0">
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
                <Textarea placeholder="Scope details..." className="min-h-[100px] border-slate-200 resize-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                    <CalendarDays size={12} /> Start Date
                  </Label>
                  <Input type="date" className="h-10 border-slate-200 text-xs font-medium uppercase" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                    <CalendarDays size={12} /> End Date
                  </Label>
                  <Input type="date" className="h-10 border-slate-200 text-xs font-medium uppercase" />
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
                        onChange={(e) => updateLink(index, 'label', e.target.value)}
                        className="h-9 border-slate-200 text-xs flex-1"
                      />
                      <Input
                        placeholder="URL (https://...)"
                        value={link.url}
                        onChange={(e) => updateLink(index, 'url', e.target.value)}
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
            <div className="w-full lg:w-[400px] bg-slate-50/30 p-8 space-y-8">
              <div className="flex items-center gap-2">
                <Wallet size={16} className="text-slate-400" />
                <h4 className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Financial Allocation</h4>
              </div>

              <div className="space-y-5">
                {/* NEW HOURLY PRICE FIELD */}


                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Base Fund</Label>
                    <span className={`text-[10px] font-bold ${isOverBudget ? 'text-red-500' : 'text-slate-400'}`}>
                      Remaining: {fmt(remainingBudget)}
                    </span>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                    <Input
                      type="number"
                      onChange={(e) => setBaseAmount(Number(e.target.value))}
                      className={`pl-7 h-12 bg-white font-bold text-lg ${isOverBudget ? 'border-red-200 focus:ring-red-500' : 'border-slate-200 shadow-sm'}`}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Variation</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                    <Input
                      type="number"
                      onChange={(e) => setVariation(Number(e.target.value))}
                      className={`pl-7 h-12 bg-white font-bold text-lg ${isOverBudget ? 'border-red-200 focus:ring-red-500' : 'border-slate-200 shadow-sm'}`}
                    />
                  </div>
                </div>
                {isOverBudget && (
                  <div className="flex items-center gap-2 text-red-500 text-[10px] font-bold uppercase p-2 rounded-lg bg-red-50 border border-red-100">
                    <AlertCircle size={14} /> Exceeds Project Budget
                  </div>
                )}
              </div>
              {/* Hourly Price — only for Model or Sheets+Hourly */}
              {(scopeType === "Model" || (scopeType === "Sheets" && sheetPricingMode === "hourly")) && (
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
                      onChange={(e) => setVisibilityPercent(Math.min(100, Number(e.target.value)))}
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
        </div>

        {/* FOOTER */}
        <DialogFooter className="px-8 py-5 border-t border-slate-100 bg-white shrink-0 sm:justify-between items-center flex-row">
          <div className="text-left hidden sm:block">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Total Scope</p>
            <p className={`text-xl font-bold tracking-tight ${isOverBudget ? 'text-red-500' : 'text-slate-900'}`}>{fmt(totalScopeValue)}</p>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <Button variant="ghost" onClick={() => setIsOpen(false)} className="text-xs font-semibold text-slate-400">Cancel</Button>
            <Button
              disabled={isOverBudget || totalScopeValue <= 0 || !scopeType}
              onClick={() => setIsOpen(false)}
              className="bg-slate-900 hover:bg-black text-white px-8 h-10 rounded-lg text-xs font-bold shadow-md shadow-slate-200 transition-all disabled:opacity-50"
            >
              Create Scope
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
