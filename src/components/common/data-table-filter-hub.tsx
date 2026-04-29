"use client"

import * as React from "react"
import { Check, Filter, Loader2, Search, X } from "lucide-react"
import { type Table } from "@tanstack/react-table"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { subDays, startOfWeek, startOfMonth, startOfYear, subMonths, format } from "date-fns"

export type FilterCategoryType = "select" | "date" | "amount"

export type DateRangeType =
    | "today"
    | "yesterday"
    | "thisWeek"
    | "thisMonth"
    | "last3Months"
    | "last6Months"
    | "thisYear"
    | "custom"

export interface FilterCategory {
    id: string
    title: string
    type?: FilterCategoryType
    options?: {
        label: string
        value: string
        icon?: React.ComponentType<{ className?: string }>
    }[]
    min?: number // For amount
    max?: number // For amount
    step?: number // For amount
}

interface DataTableFilterHubProps<TData> {
    table: Table<TData>
    categories: FilterCategory[]
    hideLabel?: boolean
    onCategoryOpen?: (categoryId: string) => void
    optionsLoading?: boolean
}

export function DataTableFilterHub<TData>({
    table,
    categories,
    hideLabel = false,
    onCategoryOpen,
    optionsLoading = false,
}: DataTableFilterHubProps<TData>) {
    const [selectedCategoryId, setSelectedCategoryId] = React.useState<string>(
        categories[0]?.id || ""
    )
    const [searchTerm, setSearchTerm] = React.useState("")

    const activeCategory = categories.find((c) => c.id === selectedCategoryId)
    const activeColumn = table.getColumn(selectedCategoryId)

    // Total count of active filters across all categories
    const countActiveFilters = () => {
        return table.getState().columnFilters.length
    }
    const totalSelectedCount = countActiveFilters()

    // Filter options based on search term
    const filteredOptions = React.useMemo(() => {
        if (!activeCategory || !activeCategory.options) return []
        if (!searchTerm) return activeCategory.options
        return activeCategory.options.filter(opt =>
            opt.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [activeCategory, searchTerm])

    // Reset search when category changes and notify parent
    React.useEffect(() => {
        setSearchTerm("")
        if (selectedCategoryId) onCategoryOpen?.(selectedCategoryId)
    }, [selectedCategoryId])

    const renderDateFilter = (_category: FilterCategory, column: any) => {
        const currentDateValue = column?.getFilterValue() as { preset?: string; from?: Date; to?: Date } | undefined
        const activePreset = currentDateValue?.preset

        const predefinedRanges: { label: string; value: DateRangeType; getRange: () => { from?: Date; to?: Date } }[] = [
            { label: "Today", value: "today", getRange: () => ({ from: new Date(), to: new Date() }) },
            { label: "Yesterday", value: "yesterday", getRange: () => ({ from: subDays(new Date(), 1), to: subDays(new Date(), 1) }) },
            { label: "This Week", value: "thisWeek", getRange: () => ({ from: startOfWeek(new Date()), to: new Date() }) },
            { label: "This Month", value: "thisMonth", getRange: () => ({ from: startOfMonth(new Date()), to: new Date() }) },
            { label: "Last 3 Months", value: "last3Months", getRange: () => ({ from: subMonths(new Date(), 3), to: new Date() }) },
            { label: "Last 6 Months", value: "last6Months", getRange: () => ({ from: subMonths(new Date(), 6), to: new Date() }) },
            { label: "This Year", value: "thisYear", getRange: () => ({ from: startOfYear(new Date()), to: new Date() }) },
            { label: "Custom", value: "custom", getRange: () => ({ from: currentDateValue?.from, to: currentDateValue?.to }) },
        ]

        return (
            <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
                {predefinedRanges.map((range) => {
                    const isSelected = activePreset === range.value

                    return (
                        <div key={range.value}>
                            <button
                                type="button"
                                onClick={() => {
                                    if (isSelected && range.value !== "custom") {
                                        column?.setFilterValue(undefined)
                                    } else {
                                        column?.setFilterValue({ preset: range.value, ...range.getRange() })
                                    }
                                }}
                                className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground text-left"
                            >
                                <div
                                    className={cn(
                                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-primary",
                                        isSelected
                                            ? "bg-primary text-primary-foreground"
                                            : "opacity-50 [&_svg]:invisible"
                                    )}
                                >
                                    <Check className="h-3 w-3" />
                                </div>
                                <span className="flex-1 truncate">{range.label}</span>
                            </button>

                            {range.value === "custom" && isSelected && (
                                <div className="pl-6 pr-2 py-2 flex flex-col gap-2 mt-1 mb-2 bg-muted/30 rounded-md border border-muted/50">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] text-muted-foreground w-8">From:</span>
                                        <Input
                                            type="date"
                                            className="h-8 text-xs flex-1 bg-white"
                                            value={currentDateValue?.from && !isNaN(currentDateValue.from.getTime()) ? format(currentDateValue.from, 'yyyy-MM-dd') : ''}
                                            onChange={(e) => {
                                                const newDate = e.target.value ? new Date(e.target.value) : undefined
                                                column?.setFilterValue({ preset: "custom", from: newDate, to: currentDateValue?.to })
                                            }}
                                        />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] text-muted-foreground w-8">To:</span>
                                        <Input
                                            type="date"
                                            className="h-8 text-xs flex-1 bg-white"
                                            value={currentDateValue?.to && !isNaN(currentDateValue.to.getTime()) ? format(currentDateValue.to, 'yyyy-MM-dd') : ''}
                                            onChange={(e) => {
                                                const newDate = e.target.value ? new Date(e.target.value) : undefined
                                                column?.setFilterValue({ preset: "custom", from: currentDateValue?.from, to: newDate })
                                            }}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        )
    }

    const renderAmountFilter = (category: FilterCategory, column: any) => {
        const min = category.min ?? 0
        const max = category.max ?? 1000000
        const step = category.step ?? 100
        const currentAmountValue = (column?.getFilterValue() as [number, number]) || [min, max]

        return (
            <div className="flex flex-col h-full p-6">
                <h4 className="font-medium leading-none text-sm mb-2">{category.title}</h4>
                <p className="text-[11px] text-muted-foreground mb-8">Select the minimum and maximum amount.</p>

                <Slider
                    min={min}
                    max={max}
                    step={step}
                    value={currentAmountValue}
                    onValueChange={(val) => column?.setFilterValue(val as [number, number])}
                    className="mt-6"
                />

                <div className="flex items-center justify-between text-xs font-medium text-slate-500 pt-6">
                    <span>{currentAmountValue[0].toLocaleString()}</span>
                    <span>{currentAmountValue[1].toLocaleString()}</span>
                </div>
            </div>
        )
    }

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    size={hideLabel ? "icon" : "sm"}
                    className={cn("h-9 relative", !hideLabel && "gap-2")}
                >
                    <Filter className="h-4 w-4" />
                    {!hideLabel && <span className="hidden sm:inline">Filters</span>}
                    {totalSelectedCount > 0 && (
                        <Badge
                            variant="secondary"
                            className={cn(
                                "rounded-full px-1.5 py-0.5 text-[10px] font-bold bg-primary text-primary-foreground",
                                hideLabel ? "absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center z-100! p-0" : "ml-auto"
                            )}
                        >
                            {totalSelectedCount}
                        </Badge>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-120 p-0 overflow-hidden" align="end">
                <div className="flex h-100">
                    {/* Left: Categories */}
                    <div className="w-40 border-r bg-muted/30 overflow-y-auto">
                        <div className="p-3 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                            Categories
                        </div>
                        <div className="px-2 pb-4 space-y-1">
                            {categories.map((category) => {
                                const column = table.getColumn(category.id)
                                const filterVal = column?.getFilterValue()
                                let hasActiveFilter = filterVal !== undefined

                                if (category.type === "select" || !category.type) {
                                    hasActiveFilter = (filterVal as string[])?.length > 0
                                }

                                return (
                                    <button
                                        key={category.id}
                                        type="button"
                                        onClick={() => setSelectedCategoryId(category.id)}
                                        className={cn(
                                            "w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-all text-left group",
                                            selectedCategoryId === category.id
                                                ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                                                : "text-muted-foreground hover:bg-accent hover:text-foreground"
                                        )}
                                    >
                                        <span className="truncate">{category.title}</span>
                                        {hasActiveFilter && (
                                            <Badge
                                                variant="secondary"
                                                className={cn(
                                                    "h-4 min-w-4 justify-center px-1 text-[9px] border-none ml-2",
                                                    selectedCategoryId === category.id
                                                        ? "bg-primary-foreground text-primary"
                                                        : "bg-primary/10 text-primary"
                                                )}
                                            >
                                                {(category.type === "select" || !category.type) ? (filterVal as string[]).length : "1"}
                                            </Badge>
                                        )}
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    {/* Right: Options */}
                    <div className="flex-1 flex flex-col bg-popover">
                        <div className="p-3 border-b flex items-center justify-between bg-muted/5 shrink-0">
                            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{activeCategory?.title}</span>
                            {activeColumn?.getFilterValue() !== undefined && (activeCategory?.type !== "select" || (activeColumn?.getFilterValue() as string[])?.length > 0) && (
                                <button
                                    type="button"
                                    onClick={() => activeColumn?.setFilterValue(undefined)}
                                    className="text-[10px] font-medium text-primary hover:underline"
                                >
                                    Clear selections
                                </button>
                            )}
                        </div>

                        {activeCategory?.type === "date" ? renderDateFilter(activeCategory, activeColumn) :
                            activeCategory?.type === "amount" ? renderAmountFilter(activeCategory, activeColumn) : (
                                <>
                                    <div className="p-2 border-b shrink-0 relative">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                                        <Input
                                            placeholder={`Search ${activeCategory?.title?.toLowerCase()}...`}
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="h-8 pl-9 text-xs border-none bg-muted/40 focus-visible:ring-1 focus-visible:ring-primary/20"
                                        />
                                        {searchTerm && (
                                            <button
                                                onClick={() => setSearchTerm("")}
                                                className="absolute right-4 top-1/2 -translate-y-1/2"
                                            >
                                                <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-2">
                                        {optionsLoading && filteredOptions.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center py-12 gap-3">
                                                <Loader2 className="h-5 w-5 animate-spin text-primary/60" />
                                                <span className="text-xs text-muted-foreground font-medium">Loading options...</span>
                                            </div>
                                        ) : filteredOptions.length === 0 ? (
                                            <div className="p-8 text-center text-xs text-muted-foreground">
                                                No options found matching "{searchTerm}"
                                            </div>
                                        ) : (
                                            <div className="space-y-0.5">
                                                {filteredOptions.map((option) => {
                                                    const column = table.getColumn(activeCategory?.id || '')
                                                    if (!column) return null

                                                    const selectedValues = new Set(column.getFilterValue() as string[])
                                                    const isSelected = selectedValues.has(option.value)

                                                    return (
                                                        <button
                                                            key={option.value}
                                                            type="button"
                                                            onClick={() => {
                                                                if (!column) return
                                                                const currentValues = new Set(column.getFilterValue() as string[])
                                                                if (isSelected) {
                                                                    currentValues.delete(option.value)
                                                                } else {
                                                                    currentValues.add(option.value)
                                                                }
                                                                const filterValues = Array.from(currentValues)
                                                                column.setFilterValue(
                                                                    filterValues.length ? filterValues : undefined
                                                                )
                                                            }}
                                                            className={cn(
                                                                "w-full flex items-center px-2 py-2 rounded-md transition-colors text-left group",
                                                                isSelected ? "bg-primary/5" : "hover:bg-accent/50"
                                                            )}
                                                        >
                                                            <div
                                                                className={cn(
                                                                    "mr-3 flex h-4 w-4 items-center justify-center rounded border border-primary/30 transition-all shrink-0",
                                                                    isSelected
                                                                        ? "bg-primary border-primary text-primary-foreground"
                                                                        : "group-hover:border-primary/60"
                                                                )}
                                                            >
                                                                {isSelected && <Check className="h-3 w-3 stroke-3" />}
                                                            </div>
                                                            {option.icon && (
                                                                <option.icon className="mr-2 h-4 w-4 text-muted-foreground shrink-0" />
                                                            )}
                                                            <span className={cn(
                                                                "flex-1 truncate text-sm",
                                                                isSelected ? "font-medium text-foreground" : "text-muted-foreground group-hover:text-foreground"
                                                            )}>
                                                                {option.label}
                                                            </span>
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                    </div>
                </div>
                {totalSelectedCount > 0 && (
                    <div className="p-3 border-t bg-muted/50 flex items-center justify-between shrink-0">
                        <span className="text-[10px] font-medium text-muted-foreground">
                            {totalSelectedCount} categories active
                        </span>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => table.resetColumnFilters()}
                            className="h-7 px-2 text-[10px] font-bold text-primary hover:text-primary hover:bg-primary/10"
                        >
                            Reset all filters
                        </Button>
                    </div>
                )}
            </PopoverContent>
        </Popover>
    )
}
