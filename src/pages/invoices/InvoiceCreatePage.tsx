import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchCompanyList } from "@/store/slices/companyslice";
import { getVendors } from "@/store/slices/vendorslice";
import { fetchProjects } from "@/store/slices/projectSlice";
import { fetchBankList } from "@/store/slices/bankslice";
import { createInvoice, fetchScopeSubtaskHistory, clearHistoryEntries } from "@/store/slices/invoiceSlice";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ChevronLeft, Plus, Trash2, Check, ChevronsUpDown, Save, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const InvoiceCreatePage = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    // Store state
    const companies = useAppSelector((state) => state.company?.companies) || [];
    const vendors = useAppSelector((state) => state.vendor?.vendor) || [];
    const projects = useAppSelector((state) => state.project?.projects) || [];
    const banks = useAppSelector((state) => state.bank?.banks) || [];
    const { historyEntries, historyLoading, submitting } = useAppSelector((state) => state.invoice) || { historyEntries: [], historyLoading: false, submitting: false };

    useEffect(() => {
        dispatch(fetchCompanyList({ limit: 100 }));
        dispatch(getVendors({ page: 1, limit: 100 }));
        dispatch(fetchProjects({ limit: 100 }));
        dispatch(fetchBankList({ limit: 100 }));

        return () => {
            dispatch(clearHistoryEntries());
        };
    }, [dispatch]);

    // Form state
    const [companyId, setCompanyId] = useState<string | number>("");
    const [vendorId, setVendorId] = useState<string | number>("");
    const [projectId, setProjectId] = useState<string | number>("");
    const [bankId, setBankId] = useState<string | number>("");
    const [issueDate, setIssueDate] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [notes, setNotes] = useState("");
    const [items, setItems] = useState([{ id: 1, description: "", sac: "", amount: 0 }]);
    
    // Editable history entries state
    const [editableHistory, setEditableHistory] = useState<any[]>([]);

    useEffect(() => {
        if (historyEntries && historyEntries.length > 0) {
            // Deep copy to allow editing without mutating redux state
            setEditableHistory(JSON.parse(JSON.stringify(historyEntries)));
        } else {
            setEditableHistory([]);
        }
    }, [historyEntries]);

    // Popover states
    const [companyOpen, setCompanyOpen] = useState(false);
    const [vendorOpen, setVendorOpen] = useState(false);
    const [projectOpen, setProjectOpen] = useState(false);
    const [bankOpen, setBankOpen] = useState(false);

    // Search queries
    const [companySearch, setCompanySearch] = useState("");
    const [vendorSearch, setVendorSearch] = useState("");
    const [projectSearch, setProjectSearch] = useState("");
    const [bankSearch, setBankSearch] = useState("");

    // Selectors
    const selectedCompany = companies.find((c: any) => c.id === companyId);
    const selectedVendor = vendors.find((v: any) => v.id === vendorId);
    const selectedProject = projects.find((p: any) => p.id === projectId);
    const selectedBank = banks.find((b: any) => b.id === bankId);

    // Filters
    const filteredCompanies = companies.filter((c: any) => c.name?.toLowerCase().includes(companySearch.toLowerCase()));
    const filteredVendors = vendors.filter((v: any) => v.name?.toLowerCase().includes(vendorSearch.toLowerCase()));
    const filteredProjects = projects.filter((p: any) => p.name?.toLowerCase().includes(projectSearch.toLowerCase()));
    const filteredBanks = banks.filter((b: any) => b.bankName?.toLowerCase().includes(bankSearch.toLowerCase()) || b.accountName?.toLowerCase().includes(bankSearch.toLowerCase()));

    const handleProjectSelect = (id: string | number) => {
        setProjectId(id);
        const pIdStr = String(id);
        const actualId = pIdStr.startsWith('p') ? pIdStr.substring(1) : pIdStr; // just in case
        dispatch(fetchScopeSubtaskHistory(actualId));
    };

    const handleAddItem = () => {
        setItems([...items, { id: items.length + 1, description: "", sac: "", amount: 0 }]);
    };

    const handleRemoveItem = (id: number) => {
        setItems(items.filter((item) => item.id !== id));
    };

    const handleItemChange = (id: number, field: string, value: string | number) => {
        setItems(items.map((item) => item.id === id ? { ...item, [field]: value } : item));
    };

    // Calculate totals
    const itemsTotal = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const historyCurrentTotal = editableHistory.reduce((sum: number, scope: any) => {
        let scSum = Number(scope.current_claim) || 0;
        if (scope.subtasks && scope.subtasks.length > 0) {
            scSum += scope.subtasks.reduce((subSum: number, sub: any) => subSum + (Number(sub.current_claim) || 0), 0);
        }
        return sum + scSum;
    }, 0);

    const invoiceTotal = itemsTotal + historyCurrentTotal;

    const handleHistoryScopeChange = (scopeIndex: number, field: string, value: any) => {
        const newHistory = [...editableHistory];
        newHistory[scopeIndex] = { ...newHistory[scopeIndex], [field]: value };
        if (field === 'current_claim') {
            const contract = Number(newHistory[scopeIndex].contract_amount) || 0;
            const prev = Number(newHistory[scopeIndex].previous_claim) || 0;
             newHistory[scopeIndex].balance = contract - prev - Number(value);
        }
        setEditableHistory(newHistory);
    };

    const handleHistorySubtaskChange = (scopeIndex: number, subtaskIndex: number, field: string, value: any) => {
        const newHistory = [...editableHistory];
        const newSubtasks = [...newHistory[scopeIndex].subtasks];
        newSubtasks[subtaskIndex] = { ...newSubtasks[subtaskIndex], [field]: value };
        if (field === 'current_claim') {
            const contract = Number(newSubtasks[subtaskIndex].contract_amount) || 0;
            const prev = Number(newSubtasks[subtaskIndex].previous_claim) || 0;
             newSubtasks[subtaskIndex].balance = contract - prev - Number(value);
        }
        newHistory[scopeIndex].subtasks = newSubtasks;
        setEditableHistory(newHistory);
    };

    const handleSave = async () => {
        if (!projectId) {
            toast.error("Please select a project.");
            return;
        }

        // Format dates correctly, typically API expects full ISO or just date string depending on backend, 
        // the given sample was "2026-04-22T00:00:00Z"
        const formattedIssueDate = issueDate ? `${issueDate}T00:00:00Z` : undefined;
        const formattedDueDate = dueDate ? `${dueDate}T00:00:00Z` : undefined;

        const payload = {
            projectId: Number(projectId),
            companyId: companyId ? Number(companyId) : undefined,
            vendorId: vendorId ? Number(vendorId) : undefined,
            bankId: bankId ? Number(bankId) : undefined,
            issueDate: formattedIssueDate,
            dueDate: formattedDueDate,
            notes,
            items: items.map(item => ({
                description: item.description,
                sac: item.sac,
                amount: Number(item.amount)
            })),
            historyEntries: editableHistory
        };

        const resultAction = await dispatch(createInvoice(payload));
        if (createInvoice.fulfilled.match(resultAction)) {
            toast.success("Invoice created successfully!");
            navigate("/invoices");
        } else {
            toast.error((resultAction.payload as string) || "Failed to create invoice");
        }
    };

    const inputBase = "flex h-9 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground";

    return (
        <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
            <AppSidebar variant="inset" />
            <SidebarInset className="bg-slate-100 min-h-screen">
                <header className="flex h-12 shrink-0 items-center justify-between border-b bg-white px-4 sticky top-0 z-10">
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => navigate("/invoices")} className="h-8 w-8">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Separator orientation="vertical" className="h-4 mx-1" />
                        <h1 className="text-sm font-bold">New Invoice</h1>
                    </div>
                    <div className="hidden md:flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Drafting mode
                        </span>
                    </div>
                </header>

                <main className="p-8 pb-48 flex flex-col items-center gap-12">
                    <div className="bg-white w-[210mm] min-h-[297mm] shadow-lg p-12 text-black font-sans relative flex flex-col mx-auto">
                        <div className="text-center mb-8 shrink-0 border-b pb-6">
                            <h1 className="text-2xl font-bold tracking-[0.2em] uppercase">Invoice</h1>
                        </div>

                        {/* Top Selection Fields */}
                        <div className="grid grid-cols-2 gap-8 mb-8 shrink-0">
                            {/* Left Column */}
                            <div className="space-y-4">
                                {/* Company */}
                                <div className="space-y-1">
                                    <span className="text-xs font-bold uppercase text-slate-500">Company (Bill From)</span>
                                    <Popover open={companyOpen} onOpenChange={setCompanyOpen}>
                                        <PopoverTrigger asChild>
                                            <button className="flex items-center justify-between w-full font-bold text-base text-slate-900 bg-slate-50 border border-slate-200 outline-none hover:bg-slate-100 transition-colors py-2 px-3 text-left rounded">
                                                <span>{selectedCompany?.name || "Select Company..."}</span>
                                                <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                                            </button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[380px] p-0" align="start">
                                            <div className="p-2 flex flex-col gap-2">
                                                <div className="px-2 pb-2 border-b border-slate-100">
                                                    <input className={inputBase} placeholder="Search company..." value={companySearch} onChange={(e) => setCompanySearch(e.target.value)} />
                                                </div>
                                                <div className="max-h-[300px] overflow-y-auto">
                                                    {filteredCompanies.map((company: any) => (
                                                        <div key={company.id} className="flex items-center justify-between px-2 py-2 text-sm hover:bg-slate-100 cursor-pointer rounded-sm" onClick={() => { setCompanyId(company.id); setCompanyOpen(false); }}>
                                                            <div>
                                                                <div className="font-bold">{company.name}</div>
                                                                {company.taxNumber && <div className="text-[10px] text-slate-500">Tax: {company.taxNumber}</div>}
                                                            </div>
                                                            <Check className={cn("h-4 w-4 text-primary", companyId === company.id ? "opacity-100" : "opacity-0")} />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </div>

                                {/* Vendor */}
                                <div className="space-y-1">
                                    <span className="text-xs font-bold uppercase text-slate-500">Vendor (Bill To)</span>
                                    <Popover open={vendorOpen} onOpenChange={setVendorOpen}>
                                        <PopoverTrigger asChild>
                                            <button className="flex items-center justify-between w-full font-bold text-base text-slate-900 bg-slate-50 border border-slate-200 outline-none hover:bg-slate-100 transition-colors py-2 px-3 text-left rounded">
                                                <span>{selectedVendor?.name || "Select Vendor..."}</span>
                                                <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                                            </button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[380px] p-0" align="start">
                                            <div className="p-2 flex flex-col gap-2">
                                                <div className="px-2 pb-2 border-b border-slate-100">
                                                    <input className={inputBase} placeholder="Search vendor..." value={vendorSearch} onChange={(e) => setVendorSearch(e.target.value)} />
                                                </div>
                                                <div className="max-h-[300px] overflow-y-auto">
                                                    {filteredVendors.map((vendor: any) => (
                                                        <div key={vendor.id} className="flex items-center justify-between px-2 py-2 text-sm hover:bg-slate-100 cursor-pointer rounded-sm" onClick={() => { setVendorId(vendor.id); setVendorOpen(false); }}>
                                                            <div className="font-bold">{vendor.name}</div>
                                                            <Check className={cn("h-4 w-4 text-primary", vendorId === vendor.id ? "opacity-100" : "opacity-0")} />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="space-y-4">
                                {/* Project */}
                                <div className="space-y-1">
                                    <span className="text-xs font-bold uppercase text-slate-500">Project</span>
                                    <Popover open={projectOpen} onOpenChange={setProjectOpen}>
                                        <PopoverTrigger asChild>
                                            <button className="flex items-center justify-between w-full font-bold text-base text-slate-900 bg-slate-50 border border-slate-200 outline-none hover:bg-slate-100 transition-colors py-2 px-3 text-left rounded">
                                                <span>{selectedProject?.project_name || selectedProject?.name || "Select Project..."}</span>
                                                <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                                            </button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[380px] p-0" align="start">
                                            <div className="p-2 flex flex-col gap-2">
                                                <div className="px-2 pb-2 border-b border-slate-100">
                                                    <input className={inputBase} placeholder="Search project..." value={projectSearch} onChange={(e) => setProjectSearch(e.target.value)} />
                                                </div>
                                                <div className="max-h-[300px] overflow-y-auto">
                                                    {filteredProjects.map((project: any) => (
                                                        <div key={project.id} className="flex items-center justify-between px-2 py-2 text-sm hover:bg-slate-100 cursor-pointer rounded-sm" onClick={() => { handleProjectSelect(project.id); setProjectOpen(false); }}>
                                                            <div className="font-bold">{project.project_name || project.name}</div>
                                                            <Check className={cn("h-4 w-4 text-primary", projectId === project.id ? "opacity-100" : "opacity-0")} />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </div>

                                {/* Bank */}
                                <div className="space-y-1">
                                    <span className="text-xs font-bold uppercase text-slate-500">Bank Details</span>
                                    <Popover open={bankOpen} onOpenChange={setBankOpen}>
                                        <PopoverTrigger asChild>
                                            <button className="flex items-center justify-between w-full font-bold text-base text-slate-900 bg-slate-50 border border-slate-200 outline-none hover:bg-slate-100 transition-colors py-2 px-3 text-left rounded">
                                                <span>{selectedBank?.bankName || "Select Bank..."}</span>
                                                <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                                            </button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[380px] p-0" align="start">
                                            <div className="p-2 flex flex-col gap-2">
                                                <div className="px-2 pb-2 border-b border-slate-100">
                                                    <input className={inputBase} placeholder="Search bank..." value={bankSearch} onChange={(e) => setBankSearch(e.target.value)} />
                                                </div>
                                                <div className="max-h-[300px] overflow-y-auto">
                                                    {filteredBanks.map((bank: any) => (
                                                        <div key={bank.id} className="flex items-center justify-between px-2 py-2 text-sm hover:bg-slate-100 cursor-pointer rounded-sm" onClick={() => { setBankId(bank.id); setBankOpen(false); }}>
                                                            <div>
                                                                <div className="font-bold">{bank.bankName}</div>
                                                                {bank.accountName && <div className="text-[10px] text-slate-500">Acc: {bank.accountName}</div>}
                                                            </div>
                                                            <Check className={cn("h-4 w-4 text-primary", bankId === bank.id ? "opacity-100" : "opacity-0")} />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </div>
                        </div>

                        {/* Dates Row */}
                        <div className="flex gap-8 mb-8 shrink-0 text-sm">
                            <div className="flex items-center gap-2">
                                <span className="font-bold uppercase text-slate-500">Issue Date:</span>
                                <input type="date" value={issueDate} onChange={e => setIssueDate(e.target.value)} className="bg-transparent border-b border-dashed border-slate-400 font-bold focus:outline-none p-1" />
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="font-bold uppercase text-slate-500">Due Date:</span>
                                <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="bg-transparent border-b border-dashed border-slate-400 font-bold focus:outline-none p-1" />
                            </div>
                        </div>

                        {/* Invoice Items Table */}
                        <div className="mb-10 w-full shrink-0">
                            <div className="flex bg-slate-900 text-white font-bold text-xs uppercase tracking-wider text-center rounded-t-md">
                                <div className="w-[10%] py-3">S.No.</div>
                                <div className="w-[50%] py-3 border-l border-white/20">Description</div>
                                <div className="w-[20%] py-3 border-l border-white/20">SAC</div>
                                <div className="w-[20%] py-3 border-l border-white/20">Amount</div>
                            </div>
                            <div className="border border-t-0 border-slate-200">
                                {items.map((item, idx) => (
                                    <div key={item.id} className="flex border-b border-slate-100 group relative">
                                        <button onClick={() => handleRemoveItem(item.id)} className="absolute -left-10 top-1/2 -translate-y-1/2 text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-rose-50 rounded-full">
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                        <div className="w-[10%] py-3 text-center text-sm font-medium border-r border-slate-100">{idx + 1}</div>
                                        <div className="w-[50%] py-2 px-3 border-r border-slate-100">
                                            <input className="w-full h-full bg-transparent outline-none text-sm font-medium" placeholder="Item description" value={item.description} onChange={(e) => handleItemChange(item.id, 'description', e.target.value)} />
                                        </div>
                                        <div className="w-[20%] py-2 px-3 border-r border-slate-100">
                                            <input className="w-full h-full bg-transparent outline-none text-center text-sm font-medium" placeholder="998314" value={item.sac} onChange={(e) => handleItemChange(item.id, 'sac', e.target.value)} />
                                        </div>
                                        <div className="w-[20%] py-2 px-3 flex items-center justify-center">
                                            <input type="number" className="w-full h-full bg-transparent outline-none text-center text-sm font-bold" placeholder="0" value={item.amount || ""} onChange={(e) => handleItemChange(item.id, 'amount', Number(e.target.value))} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-3">
                                <button onClick={handleAddItem} className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-primary transition-colors">
                                    <Plus className="h-4 w-4" /> Add Item Line
                                </button>
                            </div>
                        </div>

                        {/* Scope/Subtask History Section */}
                        {projectId && (
                            <div className="mb-10 w-full shrink-0">
                                <h3 className="text-xl font-bold uppercase tracking-widest mb-4">Project Progress Claim</h3>
                                {historyLoading ? (
                                    <div className="flex items-center justify-center py-10 bg-slate-50 rounded-lg">
                                        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
                                        <span className="ml-2 font-bold text-slate-500">Loading history...</span>
                                    </div>
                                ) : editableHistory.length === 0 ? (
                                    <div className="text-center py-10 bg-slate-50 rounded-lg border border-dashed border-slate-300">
                                        <p className="text-slate-500 font-bold uppercase text-xs tracking-widest">No history found for this project</p>
                                    </div>
                                ) : (
                                    <div className="border border-slate-300 rounded overflow-hidden">
                                        <div className="flex bg-[#cdcdcd] font-bold text-[10px] uppercase text-center border-b border-slate-300">
                                            <div className="w-[4%] p-2 border-r border-slate-300">Mark</div>
                                            <div className="w-[28%] p-2 border-r border-slate-300 text-left">Scope / Subtask</div>
                                            <div className="w-[12%] p-2 border-r border-slate-300">Contract Amt</div>
                                            <div className="w-[8%] p-2 border-r border-slate-300">Total %</div>
                                            <div className="w-[12%] p-2 border-r border-slate-300">Prev Claim</div>
                                            <div className="w-[12%] p-2 border-r border-slate-300 bg-yellow-100">Current Claim</div>
                                            <div className="w-[12%] p-2 border-r border-slate-300">Balance</div>
                                            <div className="w-[12%] p-2 bg-yellow-100">Remarks</div>
                                        </div>

                                        <div className="text-[11px]">
                                            {editableHistory.map((scope: any, scopeIdx: number) => {
                                                const hasSubtasks = scope.subtasks && scope.subtasks.length > 0;
                                                return (
                                                    <div key={`scope-${scopeIdx}`} className="flex flex-col">
                                                        <div className="flex bg-[#f5f5f5] font-bold border-b border-slate-200 hover:bg-slate-50 transition-colors">
                                                            <div className="w-[4%] p-2 border-r border-slate-300 flex items-center justify-center">
                                                                <input type="checkbox" checked={scope.marked || false} onChange={e => handleHistoryScopeChange(scopeIdx, 'marked', e.target.checked)} className="h-3 w-3 accent-slate-900" />
                                                            </div>
                                                            <div className="w-[28%] p-2 border-r border-slate-300 break-words">{scope.title} <span className="text-[9px] text-slate-400 font-normal">({scope.type})</span></div>
                                                            <div className="w-[12%] p-2 border-r border-slate-300 text-right">{Number(scope.contract_amount || 0).toLocaleString()}</div>
                                                            <div className="w-[8%] p-2 border-r border-slate-300 text-center">
                                                                {hasSubtasks ? `${scope.total_completion}%` : <input type="number" className="w-full text-center bg-transparent border-b border-transparent focus:border-slate-400 outline-none" value={scope.total_completion} onChange={e => handleHistoryScopeChange(scopeIdx, 'total_completion', Number(e.target.value))} />}
                                                            </div>
                                                            <div className="w-[12%] p-2 border-r border-slate-300 text-right">{Number(scope.previous_claim || 0).toLocaleString()}</div>
                                                            <div className="w-[12%] p-1 border-r border-slate-300 bg-yellow-50 relative">
                                                                {hasSubtasks ? <div className="text-right p-1 font-bold">{Number(scope.current_claim || 0).toLocaleString()}</div> : <input type="number" className="w-full h-full text-right bg-transparent outline-none font-bold placeholder:text-slate-300 px-1" placeholder="0" value={scope.current_claim || ""} onChange={e => handleHistoryScopeChange(scopeIdx, 'current_claim', Number(e.target.value))} />}
                                                            </div>
                                                            <div className="w-[12%] p-2 border-r border-slate-300 text-right">{Number(scope.balance || 0).toLocaleString()}</div>
                                                            <div className="w-[12%] p-1 bg-yellow-50 relative">
                                                                <input type="text" className="w-full h-full bg-transparent outline-none text-xs px-1" value={scope.remarks || ""} onChange={e => handleHistoryScopeChange(scopeIdx, 'remarks', e.target.value)} />
                                                            </div>
                                                        </div>

                                                        {hasSubtasks && scope.subtasks.map((sub: any, subIdx: number) => (
                                                            <div key={`sub-${scopeIdx}-${subIdx}`} className="flex bg-white font-medium border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                                                <div className="w-[4%] p-2 border-r border-slate-200 flex items-center justify-center">
                                                                    <input type="checkbox" checked={sub.marked || false} onChange={e => handleHistorySubtaskChange(scopeIdx, subIdx, 'marked', e.target.checked)} className="h-3 w-3 accent-slate-900" />
                                                                </div>
                                                                <div className="w-[28%] p-2 pl-6 border-r border-slate-200 break-words text-slate-700">- {sub.title}</div>
                                                                <div className="w-[12%] p-2 border-r border-slate-200 text-right text-slate-600">{Number(sub.contract_amount || 0).toLocaleString()}</div>
                                                                <div className="w-[8%] p-2 border-r border-slate-200 text-center">
                                                                    <input type="number" className="w-full text-center bg-transparent border-b border-transparent focus:border-slate-400 outline-none" value={sub.total_completion} onChange={e => handleHistorySubtaskChange(scopeIdx, subIdx, 'total_completion', Number(e.target.value))} />
                                                                </div>
                                                                <div className="w-[12%] p-2 border-r border-slate-200 text-right text-slate-600">{Number(sub.previous_claim || 0).toLocaleString()}</div>
                                                                <div className="w-[12%] p-1 border-r border-slate-200 bg-yellow-50/50">
                                                                    <input type="number" className="w-full h-full text-right bg-transparent outline-none font-bold text-black placeholder:text-slate-300 px-1" placeholder="0" value={sub.current_claim || ""} onChange={e => handleHistorySubtaskChange(scopeIdx, subIdx, 'current_claim', Number(e.target.value))} />
                                                                </div>
                                                                <div className="w-[12%] p-2 border-r border-slate-200 text-right text-slate-600">{Number(sub.balance || 0).toLocaleString()}</div>
                                                                <div className="w-[12%] p-1 bg-yellow-50/50">
                                                                    <input type="text" className="w-full h-full bg-transparent outline-none text-[10px] px-1 text-slate-700" value={sub.remarks || ""} onChange={e => handleHistorySubtaskChange(scopeIdx, subIdx, 'remarks', e.target.value)} />
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Grand Total */}
                        <div className="flex justify-end w-full mb-8 shrink-0">
                            <div className="text-right">
                                <span className="text-sm font-bold text-slate-500 uppercase tracking-widest mr-4">Total Amount</span>
                                <span className="text-2xl font-black">
                                    {(invoiceTotal || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                            </div>
                        </div>

                        {/* Notes */}
                        <div className="mt-auto pt-8 border-t border-slate-200 w-full shrink-0">
                            <span className="text-xs font-bold uppercase text-slate-500 block mb-2">Notes & Remarks</span>
                            <textarea
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm font-medium outline-none focus:border-slate-400 focus:bg-white transition-colors resize-none h-24"
                                placeholder="Enter any additional notes..."
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                            />
                        </div>
                    </div>
                </main>

                {/* Floating Action Buttons */}
                <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex gap-4 z-50">
                    <button
                        onClick={handleSave}
                        disabled={submitting || !projectId}
                        className="flex items-center gap-2 px-8 py-3 bg-black text-white rounded-full shadow-2xl hover:bg-slate-900 transition-all transform hover:-translate-y-1 font-bold text-sm disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
                    >
                        {submitting ? (
                            <><Loader2 size={18} className="animate-spin" /> Saving...</>
                        ) : (
                            <><Save size={18} /> Save Invoice</>
                        )}
                    </button>
                    <button
                        onClick={() => navigate("/invoices")}
                        className="flex items-center gap-2 px-6 py-3 bg-white text-slate-700 border border-slate-200 rounded-full shadow-2xl hover:bg-slate-50 transition-all font-bold text-sm"
                    >
                        <X size={18} /> Cancel
                    </button>
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
};

export default InvoiceCreatePage;
