import { useEffect, useState } from 'react';
import { Save, X, Plus, Trash2, Check, ChevronsUpDown } from 'lucide-react';
// @ts-ignore
import Logo from "@/assets/images/RDSLogo.png";
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
    createRdsToRdsInvoice,
    setRdsToRdsFormField,
    resetRdsToRdsForm,
    fetchIndianInvoiceDetailBatch,
    clearBatchedIndianInvoices,
} from '@/store/slices/invoiceSlice';
import { fetchCompanyDetail, fetchCompanyList } from '@/store/slices/companyslice';
import { fetchBankList } from '@/store/slices/bankslice';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';

interface InvoiceItem {
    id: number;
    description: string;
    sac: string;
    amount: number;
}

interface RdsToRdsInvoiceProps {
    selectedInvoiceIds?: string[];
}

const RdsToRdsInvoice = ({ selectedInvoiceIds = [] }: RdsToRdsInvoiceProps) => {

    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { rdsToRdsForm, rdsToRdsSubmitting } = useAppSelector((s) => s.invoice);
    const { companyDetail, companies } = useAppSelector((s) => s.company);
    const { banks } = useAppSelector((s) => s.bank);

    const today = new Date().toISOString().split('T')[0];

    const [senderDetails, setSenderDetails] = useState({
        companyName: "",
        addressLine1: "",
        addressLine2: "",
        addressLine3: "",
        location: "",
        phone: "",
        email: "",
        taxInfo: ""
    });

    const [invoiceMeta, setInvoiceMeta] = useState({
        invoiceNo: "",
        date: today,
        dueDate: "",
        period: "",
        ref: "",
        projectCode: "",
        projectName: "Inter-company Transfer"
    });

    const [clientDetails, setClientDetails] = useState({
        name: "",
        address: "",
        phone: "",
        attn: ""
    });

    const [items, setItems] = useState<InvoiceItem[]>([
        { id: 1, description: "", sac: "", amount: 0 }
    ]);

    const [bankDetails, setBankDetails] = useState({
        name: "",
        account: "",
        bank: "",
        location: "",
        ifsc: "",
        swift: ""
    });

    const [companyId, setCompanyId] = useState("");
    const [clientCompanyOpen, setClientCompanyOpen] = useState(false);

    // On mount: fetch sender company detail + full company list for dropdown
    useEffect(() => {
        const storedCompanyId = localStorage.getItem("selectedCompanyId");
        if (storedCompanyId) {
            dispatch(fetchCompanyDetail(storedCompanyId));
            dispatch(fetchBankList({ filters: [{ id: "companyId", value: storedCompanyId }] }));
        }
        dispatch(fetchCompanyList({ limit: 100 }));
    }, [dispatch]);

    // Auto-populate sender details when company detail loads
    useEffect(() => {
        if (!companyDetail) return;
        setSenderDetails({
            companyName: companyDetail.name ?? "",
            addressLine1: companyDetail.address?.addressline1 ?? (companyDetail as any).addressline1 ?? "",
            addressLine2: companyDetail.address?.addressline2 ?? (companyDetail as any).addressline2 ?? "",
            addressLine3: "",
            location: [
                companyDetail.address?.city ?? (companyDetail as any).city,
                companyDetail.address?.state ?? (companyDetail as any).state,
                companyDetail.address?.pincode ?? (companyDetail as any).pincode,
            ].filter(Boolean).join(", "),
            phone: companyDetail.address?.phone ?? (companyDetail as any).phone ?? "",
            email: companyDetail.address?.email ?? (companyDetail as any).email ?? "",
            taxInfo: companyDetail.taxType && companyDetail.taxNumber
                ? `${companyDetail.taxType}: ${companyDetail.taxNumber}`
                : "",
        });
    }, [companyDetail]);

    // Populate bank details from Redux banks slice (separate API, more reliable than company.banks[])
    useEffect(() => {
        if (!banks || banks.length === 0) return;
        const bd = banks[0];
        setBankDetails({
            name: bd.accountName ?? bd.name ?? "",
            account: bd.accountNumber ?? "",
            bank: bd.name ?? "",
            location: bd.branch ?? "",
            ifsc: bd.ifscCode ?? (bd as any).ifscOrIban ?? "",
            swift: bd.swiftCode ?? "",
        });
    }, [banks]);

    // Batch-fetch Indian invoice details when IDs are available
    useEffect(() => {
        if (selectedInvoiceIds.length > 0) {
            dispatch(fetchIndianInvoiceDetailBatch(selectedInvoiceIds));
        }
        return () => { dispatch(clearBatchedIndianInvoices()); };
    }, [selectedInvoiceIds.join(","), dispatch]);

    // Sync date fields to Redux
    useEffect(() => {
        dispatch(setRdsToRdsFormField({ field: "issuedDate", value: invoiceMeta.date }));
    }, [invoiceMeta.date, dispatch]);

    useEffect(() => {
        dispatch(setRdsToRdsFormField({ field: "dueDate", value: invoiceMeta.dueDate }));
    }, [invoiceMeta.dueDate, dispatch]);

    useEffect(() => {
        dispatch(setRdsToRdsFormField({ field: "companyId", value: companyId }));
    }, [companyId, dispatch]);

    // Cleanup on unmount
    useEffect(() => () => { dispatch(resetRdsToRdsForm()); }, [dispatch]);

    const handleInputChange = (setter: any, state: any, field: string, value: string) => {
        setter({ ...state, [field]: value });
    };

    const handleItemChange = (id: number, field: keyof InvoiceItem, value: any) => {
        setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
    };

    const deleteItem = (id: number) => setItems(items.filter(item => item.id !== id));

    const addNewItem = () => {
        setItems([...items, { id: Date.now(), description: "New Item...", sac: "", amount: 0 }]);
    };

    const totalAmount = items.reduce((sum, item) => sum + Number(item.amount), 0);

    const handleGenerateInvoice = async () => {
        if (!rdsToRdsForm.companyId) {
            toast.error("Please select a client company");
            return;
        }
        if (rdsToRdsForm.indianInvoiceIds.length === 0) {
            toast.error("Add at least one Indian invoice in the calculation table");
            return;
        }
        if (!rdsToRdsForm.issuedDate || !rdsToRdsForm.dueDate) {
            toast.error("Invoice date and due date are required");
            return;
        }

        const result = await dispatch(
            createRdsToRdsInvoice({
                indianInvoiceIds: rdsToRdsForm.indianInvoiceIds,
                companyId: rdsToRdsForm.companyId,
                issuedDate: new Date(rdsToRdsForm.issuedDate).toISOString(),
                dueDate: new Date(rdsToRdsForm.dueDate).toISOString(),
                notes: rdsToRdsForm.notes,
            })
        );

        if (createRdsToRdsInvoice.fulfilled.match(result)) {
            toast.success("RDS to RDS invoice created successfully");
            navigate('/invoices');
        } else {
            toast.error((result.payload as string) || "Failed to create invoice");
        }
    };

    const handleCancel = () => navigate('/invoices');

    const inputBase = "w-full bg-transparent outline-none border-none p-0 text-slate-900 placeholder-slate-400 focus:bg-gray-100 rounded-sm transition-colors";

    return (
        <>
        <div className="bg-white w-[210mm] min-h-[297mm] p-12 shadow-2xl relative text-sm leading-snug text-black">

                {/* HEADER */}
                <div className="flex justify-between items-start mb-6">
                    <div className="w-1/2 space-y-0.5">
                        <input
                            className={`${inputBase} font-bold text-base`}
                            value={senderDetails.companyName}
                            onChange={(e) => handleInputChange(setSenderDetails, senderDetails, 'companyName', e.target.value)}
                        />
                        <div className="text-xs space-y-0.5">
                            <input className={inputBase} value={senderDetails.addressLine1} onChange={(e) => handleInputChange(setSenderDetails, senderDetails, 'addressLine1', e.target.value)} />
                            <input className={inputBase} value={senderDetails.addressLine2} onChange={(e) => handleInputChange(setSenderDetails, senderDetails, 'addressLine2', e.target.value)} />
                            <input className={inputBase} value={senderDetails.addressLine3} onChange={(e) => handleInputChange(setSenderDetails, senderDetails, 'addressLine3', e.target.value)} />
                            <input className={inputBase} value={senderDetails.location} onChange={(e) => handleInputChange(setSenderDetails, senderDetails, 'location', e.target.value)} />
                            <div className="mt-2"></div>
                            <input className={inputBase} value={senderDetails.phone} onChange={(e) => handleInputChange(setSenderDetails, senderDetails, 'phone', e.target.value)} />
                            <input className={inputBase} value={senderDetails.email} onChange={(e) => handleInputChange(setSenderDetails, senderDetails, 'email', e.target.value)} />
                            <input className={`${inputBase} font-bold italic mt-1`} value={senderDetails.taxInfo} onChange={(e) => handleInputChange(setSenderDetails, senderDetails, 'taxInfo', e.target.value)} />
                        </div>
                    </div>
                    <div className="w-1/2 flex justify-end">
                        <img src={Logo} alt="RDS Logo" className="w-32 object-contain" />
                    </div>
                </div>

                {/* INVOICE TITLE */}
                <div className="text-center mb-2">
                    <h1 className="text-2xl font-normal text-black">Invoice</h1>
                </div>

                {/* MAIN GRID */}
                <div className="border border-black">

                    {/* ROW 1: CLIENT & META */}
                    <div className="flex border-b border-black">
                        {/* Client Details */}
                        <div className="w-1/2 border-r border-black p-2">
                            <span className="block mb-1">To:</span>

                            {/* Searchable company dropdown / display mode */}
                            {clientDetails.name ? (
                                <div className="flex items-center gap-1 group">
                                    <span className="font-bold flex-1 truncate">{clientDetails.name}</span>
                                    <button
                                        onClick={() => { setClientDetails({ name: "", address: "", phone: "", attn: "" }); setCompanyId(""); }}
                                        title="Clear client"
                                        className="shrink-0 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            ) : (
                                <Popover open={clientCompanyOpen} onOpenChange={setClientCompanyOpen}>
                                    <PopoverTrigger asChild>
                                        <button className="w-full flex items-center justify-between font-bold text-left bg-transparent outline-none border-none p-0 text-slate-900 hover:bg-gray-100 rounded-sm transition-colors text-sm">
                                            <span className="text-slate-400 font-normal">Select client company...</span>
                                            <ChevronsUpDown size={13} className="text-slate-400 shrink-0 ml-1" />
                                        </button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-72 p-0" align="start">
                                        <Command>
                                            <CommandInput placeholder="Search company..." />
                                            <CommandList>
                                                <CommandEmpty>No company found.</CommandEmpty>
                                                <CommandGroup>
                                                    {Array.from(
                                                        new Map(
                                                            companies
                                                                .filter((co: any) => co.name)
                                                                .map((co: any) => [co.name.toLowerCase(), co])
                                                        ).values()
                                                    ).map((co: any) => (
                                                        <CommandItem
                                                            key={co.id}
                                                            value={co.name}
                                                            onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                                            onSelect={() => {
                                                                setClientDetails({
                                                                    name: co.name ?? "",
                                                                    address: [
                                                                        co.addressline1,
                                                                        co.address?.city ?? co.city,
                                                                        co.address?.country ?? co.country,
                                                                    ].filter(Boolean).join(", "),
                                                                    phone: co.phone ?? co.address?.phone ?? "",
                                                                    attn: "",
                                                                });
                                                                setCompanyId(String(co.id));
                                                                setClientCompanyOpen(false);
                                                            }}
                                                            className="flex items-center px-2 py-1.5 cursor-pointer opacity-100! pointer-events-auto! aria-selected:bg-slate-100 data-disabled:opacity-100 data-disabled:pointer-events-auto"
                                                        >
                                                            <Check
                                                                size={13}
                                                                className={cn("mr-2 shrink-0", clientDetails.name === co.name ? "opacity-100" : "opacity-0")}
                                                            />
                                                            {co.name}
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            )}

                            <textarea
                                rows={3}
                                className={`${inputBase} resize-none overflow-hidden text-xs mt-1`}
                                value={clientDetails.address}
                                onChange={(e) => handleInputChange(setClientDetails, clientDetails, 'address', e.target.value)}
                                placeholder="Address..."
                            />
                            <input className={`${inputBase} text-xs`} value={clientDetails.phone} placeholder="Phone..." onChange={(e) => handleInputChange(setClientDetails, clientDetails, 'phone', e.target.value)} />
                        </div>

                        {/* Invoice Meta */}
                        <div className="w-1/2 p-2 grid grid-cols-[120px_1fr] gap-x-2 gap-y-1 content-start text-xs">
                            <span className="text-left">Invoice Date :</span>
                            <input type="date" className={`${inputBase} text-right`} value={invoiceMeta.date} onChange={(e) => handleInputChange(setInvoiceMeta, invoiceMeta, 'date', e.target.value)} />

                            <span className="text-left whitespace-nowrap">Invoice Due date :</span>
                            <input type="date" className={`${inputBase} text-right`} value={invoiceMeta.dueDate} onChange={(e) => handleInputChange(setInvoiceMeta, invoiceMeta, 'dueDate', e.target.value)} />

                            <span className="text-left">Invoice Period :</span>
                            <input className={`${inputBase} text-right`} value={invoiceMeta.period} placeholder="01-01-2025 to 31-01-2025" onChange={(e) => handleInputChange(setInvoiceMeta, invoiceMeta, 'period', e.target.value)} />

                            <div className="h-4 col-span-2"></div>

                            <span className="text-left font-bold">Invoice No:</span>
                            <input className={`${inputBase} text-right font-bold`} value={invoiceMeta.invoiceNo} onChange={(e) => handleInputChange(setInvoiceMeta, invoiceMeta, 'invoiceNo', e.target.value)} />

                            <span className="text-left">Reference :</span>
                            <input className={`${inputBase} text-right`} value={invoiceMeta.ref} onChange={(e) => handleInputChange(setInvoiceMeta, invoiceMeta, 'ref', e.target.value)} />
                        </div>
                    </div>

                    {/* ROW 2: ATTN & PROJECT */}
                    <div className="flex border-b border-black">
                        <div className="w-1/2 border-r border-black p-2 font-bold">
                            <input className={`${inputBase} font-bold`} value={clientDetails.attn} onChange={(e) => handleInputChange(setClientDetails, clientDetails, 'attn', e.target.value)} />
                        </div>
                        <div className="w-1/2 p-2 font-bold flex">
                            <span className="whitespace-nowrap mr-2">Project Name:</span>
                            <input className={`${inputBase} font-bold`} value={invoiceMeta.projectName} onChange={(e) => handleInputChange(setInvoiceMeta, invoiceMeta, 'projectName', e.target.value)} />
                        </div>
                    </div>

                    {/* ROW 3: HEADERS */}
                    <div className="flex border-b border-black font-bold">
                        <div className="w-[80%] border-r border-black p-2 text-center">Description</div>
                        <div className="w-[20%] p-2 text-right">Amount (RDS IND)</div>
                    </div>

                    {/* ROW 4: CONTENT ITEMS */}
                    <div className="flex min-h-[400px]">
                        <div className="w-[80%] border-r border-black p-4 relative">
                            {items.map((item) => (
                                <div key={item.id} className="mb-6 group relative">
                                    <textarea
                                        value={item.description}
                                        onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                                        className={`${inputBase} h-32 resize-none whitespace-pre-wrap leading-relaxed`}
                                    />
                                    <button
                                        onClick={() => deleteItem(item.id)}
                                        className="absolute -right-1 bottom-0 text-red-500 opacity-0 group-hover:opacity-100 p-1"
                                        title="Remove Item"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                            <button onClick={addNewItem} className="flex items-center text-xs text-gray-400 hover:text-black mt-4 no-print">
                                <Plus size={14} className="mr-1" /> Add Item
                            </button>
                        </div>

                        <div className="w-[20%] p-4">
                            {items.map((item) => (
                                <div key={item.id} className="mb-6 h-32 flex items-start justify-end">
                                    <input
                                        type="number"
                                        value={item.amount}
                                        onChange={(e) => handleItemChange(item.id, 'amount', Number(e.target.value))}
                                        className={`${inputBase} text-right font-bold`}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ROW 5: TOTAL */}
                    <div className="flex border-t border-black">
                        <div className="w-[80%] border-r border-black p-2 flex items-center justify-end font-bold">Total</div>
                        <div className="w-[20%] p-2 text-right font-bold">
                            {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                    </div>
                </div>

                {/* FOOTER */}
                <div className="mt-8 space-y-6">
                    <div className="font-bold text-xs uppercase text-left">
                        SUPPLY MEANT FOR EXPORT UNDER LETTER OF UNDERTAKING WITHOUT PAYMENT OF IGST
                    </div>

                    <div className="flex justify-between items-start">
                        <div className="text-[11px] leading-relaxed w-1/2">
                            <p className="font-bold mb-1">BANK DETAILS:</p>
                            <input className={`${inputBase} font-bold`} value={senderDetails.companyName} disabled />
                            <div className="flex">
                                <span className="mr-1">A/c</span>
                                <input className={inputBase} value={bankDetails.account} onChange={(e) => handleInputChange(setBankDetails, bankDetails, 'account', e.target.value)} />
                            </div>
                            <input className={inputBase} value={bankDetails.bank} onChange={(e) => handleInputChange(setBankDetails, bankDetails, 'bank', e.target.value)} />
                            <input className={inputBase} value={bankDetails.location} onChange={(e) => handleInputChange(setBankDetails, bankDetails, 'location', e.target.value)} />
                            <input className={inputBase} value={bankDetails.ifsc} onChange={(e) => handleInputChange(setBankDetails, bankDetails, 'ifsc', e.target.value)} />
                            <input className={inputBase} value={bankDetails.swift} onChange={(e) => handleInputChange(setBankDetails, bankDetails, 'swift', e.target.value)} />
                        </div>

                        <div className="text-center w-[220px]">
                            <div className="border-t border-black pt-2 mt-20">
                                <p className="font-bold text-xs uppercase">Authorized Signatory</p>
                                <p className="text-[9px] italic text-gray-500">(Electronically Generated)</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* FLOATING ACTION BUTTONS */}
            <div className="fixed bottom-8 flex gap-4 z-50 no-print">
                <button
                    onClick={handleCancel}
                    className="flex items-center gap-2 px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-full shadow-lg hover:bg-gray-50 transition-all font-semibold"
                >
                    <X size={20} /> Cancel
                </button>

                <button
                    onClick={handleGenerateInvoice}
                    disabled={rdsToRdsSubmitting}
                    className="flex items-center gap-2 px-8 py-3 bg-black text-white rounded-full shadow-xl hover:bg-gray-800 transition-all transform hover:-translate-y-1 font-semibold disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
                >
                    <Save size={20} /> {rdsToRdsSubmitting ? "Saving..." : "Generate Invoice"}
                </button>
            </div>
        </>
    );
};

export default RdsToRdsInvoice;
