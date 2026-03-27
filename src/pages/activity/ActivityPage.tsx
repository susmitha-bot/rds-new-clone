"use client"

import  { useState } from "react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    IconSearch,
    IconFilter,
    IconDownload,
} from "@tabler/icons-react"

// Mock Activity Data
const activities = [
    { id: 1, name: "Prasad M G", action: "Generated Invoice #INV-2025-042", module: "Invoice", company: "RDS India", time: "2h ago", avatar: "PM", color: "bg-slate-100 text-slate-600" },
    { id: 2, name: "Ahmed Al Maktoum", action: "Approved PO RDS LPO 169_01", module: "Purchase Order", company: "RDS UAE", time: "4h ago", avatar: "AA", color: "bg-teal-50 text-teal-600" },
    { id: 3, name: "Arjun K V", action: "Submitted Asset audit report", module: "Assets", company: "RDS India", time: "6h ago", avatar: "AK", color: "bg-orange-50 text-orange-500" },
    { id: 4, name: "James Mitchell", action: "Processed Vendor payment", module: "Vendor", company: "RDS Australia", time: "1d ago", avatar: "JM", color: "bg-purple-50 text-[#9982ad]" },
    { id: 5, name: "Rajesh Kumar", action: "Onboarded new vendor 'Tech Mahindra'", module: "Vendor", company: "Tech Mahindra", time: "1d ago", avatar: "RK", color: "bg-gray-100 text-gray-500" },
    { id: 6, name: "John Doe", action: "Finalized Project scope", module: "Project", company: "Acme Global", time: "2d ago", avatar: "JD", color: "bg-rose-50 text-rose-400" },
    { id: 7, name: "Sarah Connor", action: "Updated roles and permissions for 'Finance Team'", module: "Settings", company: "RDS Global", time: "2d ago", avatar: "SC", color: "bg-blue-50 text-blue-500" },
    { id: 8, name: "Michael Chen", action: "Created new project 'Cloud Migration V2'", module: "Project", company: "RDS UAE", time: "3d ago", avatar: "MC", color: "bg-indigo-50 text-indigo-500" },
    { id: 9, name: "Prasad M G", action: "Generated Invoice #INV-2025-041", module: "Invoice", company: "RDS India", time: "4d ago", avatar: "PM", color: "bg-slate-100 text-slate-600" },
    { id: 10, name: "Ahmed Al Maktoum", action: "Rejected PO RDS LPO 168_03", module: "Purchase Order", company: "RDS UAE", time: "5d ago", avatar: "AA", color: "bg-teal-50 text-teal-600" },
]

export default function ActivityPage() {
    const [searchQuery, setSearchQuery] = useState("")
    const [moduleFilter, setModuleFilter] = useState("all")

    // Filter logic
    const filteredActivities = activities.filter((activity) => {
        const matchesSearch = activity.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            activity.action.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesModule = moduleFilter === "all" || activity.module === moduleFilter
        return matchesSearch && matchesModule
    })

    return (
        <SidebarInset className="bg-white">
            {/* ── Header ── */}
            <header className="flex h-12 shrink-0 items-center justify-between border-b px-4">
                <div className="flex items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <h1 className="text-base font-semibold">Global Activity</h1>
                </div>
                <div className="flex items-center justify-center gap-2">
                    <Button variant="outline" size="sm" className="h-8 shadow-none bg-slate-50">
                        <IconDownload className="w-4 h-4 mr-1.5" />
                        <span className="text-xs">Export</span>
                    </Button>
                </div>
            </header>

            <div className="flex flex-col gap-6 p-6 lg:p-8 max-w-[1200px] mx-auto w-full">
                <div className="mb-2">
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">Activity Log</h2>
                    <p className="text-sm text-slate-500 mt-1">
                        Track user actions and system events across all modules.
                    </p>
                </div>

                <Card className="border-slate-200 shadow-xs">
                    <CardHeader className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <CardTitle className="text-sm font-semibold text-slate-800">Recent Activity</CardTitle>

                        {/* ── Filters ── */}
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <Input
                                    type="text"
                                    placeholder="Search user or action..."
                                    className="pl-9 h-8 w-[200px] text-xs bg-slate-50 border-slate-200"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <Select value={moduleFilter} onValueChange={setModuleFilter}>
                                <SelectTrigger className="h-8 w-[140px] text-xs bg-slate-50 border-slate-200">
                                    <SelectValue placeholder="All Modules" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Modules</SelectItem>
                                    <SelectItem value="Invoice">Invoices</SelectItem>
                                    <SelectItem value="Purchase Order">Purchase Orders</SelectItem>
                                    <SelectItem value="Project">Projects</SelectItem>
                                    <SelectItem value="Vendor">Vendors</SelectItem>
                                    <SelectItem value="Assets">Assets</SelectItem>
                                    <SelectItem value="Settings">Settings</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button variant="outline" size="icon" className="h-8 w-8 shadow-none bg-slate-50 border-slate-200">
                                <IconFilter className="h-4 w-4 text-slate-500" />
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        {filteredActivities.length === 0 ? (
                            <div className="py-12 text-center">
                                <p className="text-slate-500 text-sm">No activity found matching your criteria.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {filteredActivities.map((item) => (
                                    <div key={item.id} className="p-4 flex items-start gap-4 hover:bg-slate-50/50 transition-colors">
                                        <div className={`h-10 w-10 mt-1 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${item.color}`}>
                                            {item.avatar}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm font-semibold text-slate-900 truncate">
                                                    {item.name}
                                                </p>
                                                <span className="text-xs text-slate-400 shrink-0 ml-2">
                                                    {item.time}
                                                </span>
                                            </div>
                                            <p className="text-sm text-slate-600 mt-0.5">
                                                {item.action}
                                            </p>
                                            <div className="flex items-center gap-3 mt-2">
                                                <span className="inline-flex items-center rounded-sm bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                                                    {item.module}
                                                </span>
                                                <span className="text-xs text-slate-400 flex items-center gap-1">
                                                    <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                                    {item.company}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </SidebarInset>
    )
}
