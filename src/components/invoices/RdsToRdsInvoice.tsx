import { useState } from 'react';
import { Save, X, Plus, Trash2 } from 'lucide-react';
// @ts-ignore
import Logo from "@/assets/images/RDSLogo.png";
import { useNavigate } from 'react-router-dom';

// Interface for Invoice Items
interface InvoiceItem {
    id: number;
    description: string;
    sac: string;
    amount: number;
}

const RdsToRdsInvoice = () => {

    const navigate = useNavigate();
    // --- STATE MANAGEMENT ---
    const [senderDetails, setSenderDetails] = useState({
        companyName: "Roberts Design Services Private Ltd",
        addressLine1: "Office 12, Level -4",
        addressLine2: "Wing B, Indeevaram",
        addressLine3: "Infopark Koratty 680 308",
        location: "Kerala, India.",
        phone: "Telephone: +91 8139898388",
        email: "Email: contact@rdsind.co",
        taxInfo: "CIN: U72900KL2019PTC060624  GSTIN: 32AAJCR9465Q1ZH"
    });

    const [invoiceMeta, setInvoiceMeta] = useState({
        invoiceNo: "RDS-RDS-INT-0588",
        date: "2026-01-10",
        dueDate: "2026-02-09",
        period: "21-11-2025 to 31-12-2025",
        ref: "DE-RM-20251016-001",
        projectCode: "RDS_BIM_100_00",
        projectName: "Inter-company Transfer"
    });

    const [clientDetails, setClientDetails] = useState({
        name: "Roberts Design Services Pty Ltd",
        address: "1 Quist Pde, Cranbourne West. Vic 3977, Australia\nTel: +61411 579 721\nABN : 12 664 415 749, ACN : 664 415 749",
        phone: "",
        attn: ""
    });

    const [items, setItems] = useState<InvoiceItem[]>([
        {
            id: 1,
            description: "Inter-company transfer for claims received from Kapitol not received from RDS AUS.\n\n(Detailed break-up provided in attached calculation sheet)",
            sac: "",
            amount: 95644.00
        }
    ]);

    const [bankDetails, setBankDetails] = useState({
        name: "Roberts Design Services Private Ltd",
        account: "A/c 16500200001858",
        bank: "Federal Bank Koratty Branch",
        location: "Thrissur District Kerala",
        ifsc: "IFSC: FDRL0001650  MICR 680049022",
        swift: "Swift Code: FDRLINBBIBD"
    });

    // --- LOGIC HANDLERS ---

    const handleInputChange = (setter: any, state: any, field: string, value: string) => {
        setter({ ...state, [field]: value });
    };

    const handleItemChange = (id: number, field: keyof InvoiceItem, value: any) => {
        const newItems = items.map(item => item.id === id ? { ...item, [field]: value } : item);
        setItems(newItems);
    };

    const deleteItem = (id: number) => setItems(items.filter(item => item.id !== id));

    const addNewItem = () => {
        setItems([...items, { id: Date.now(), description: "New Item...", sac: "", amount: 0 }]);
    };

    // Calculate Total
    const totalAmount = items.reduce((sum, item) => sum + Number(item.amount), 0);

    // --- SUBMIT ACTION ---
    const handleGenerateInvoice = async () => {
        navigate('/invoices');
        alert("Invoice Saved Successfully! Redirecting to Invoice List...");
    };

    const handleCancel = () => {
        navigate('/invoices');
        alert("Creation Cancelled. Redirecting back...");
    };

    // --- STYLES ---
    const inputBase = "w-full bg-transparent outline-none border-none p-0 text-slate-900 placeholder-slate-400 focus:bg-gray-100 rounded-sm transition-colors";


    return (
        <div className="w-full flex flex-col items-center justify-center font-sans no-print">

            {/* --- A4 PAPER SHEET --- */}
            <div className="bg-white w-[210mm] min-h-[297mm] p-12 shadow-2xl relative text-sm leading-snug text-black border border-gray-200">

                {/* HEADER */}
                <div className="flex justify-between items-start mb-6">
                    {/* Left: Sender Info */}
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

                    {/* Right: Logo */}
                    <div className="w-1/2 flex justify-end">
                        <img src={Logo} alt="RDS Logo" className="w-32 object-contain" />
                    </div>
                </div>

                {/* INVOICE TITLE */}
                <div className="text-center mb-2">
                    <h1 className="text-2xl font-normal text-black">Invoice</h1>
                </div>

                {/* --- MAIN GRID CONTAINER --- */}
                <div className="border border-black">

                    {/* ROW 1: CLIENT & META */}
                    <div className="flex border-b border-black">
                        {/* Client Details (Left) */}
                        <div className="w-1/2 border-r border-black p-2">
                            <span className="block mb-1">To:</span>
                            <input className={`${inputBase} font-bold`} value={clientDetails.name} onChange={(e) => handleInputChange(setClientDetails, clientDetails, 'name', e.target.value)} />
                            <textarea
                                rows={3}
                                className={`${inputBase} resize-none overflow-hidden`}
                                value={clientDetails.address}
                                onChange={(e) => handleInputChange(setClientDetails, clientDetails, 'address', e.target.value)}
                            />
                            <input className={inputBase} value={clientDetails.phone} onChange={(e) => handleInputChange(setClientDetails, clientDetails, 'phone', e.target.value)} />
                        </div>

                        {/* Invoice Meta (Right) */}
                        <div className="w-1/2 p-2 grid grid-cols-[100px_1fr] gap-x-2 gap-y-1 content-start">
                            <span className="text-left">Invoice Date :</span>
                            <input type="date" className={`${inputBase} text-right`} value={invoiceMeta.date} onChange={(e) => handleInputChange(setInvoiceMeta, invoiceMeta, 'date', e.target.value)} />

                            <span className="text-left">Invoice Due date :</span>
                            <input type="date" className={`${inputBase} text-right`} value={invoiceMeta.dueDate} onChange={(e) => handleInputChange(setInvoiceMeta, invoiceMeta, 'dueDate', e.target.value)} />

                            <span className="text-left">Invoice Period :</span>
                            <input className={`${inputBase} text-right`} value={invoiceMeta.period} onChange={(e) => handleInputChange(setInvoiceMeta, invoiceMeta, 'period', e.target.value)} />

                            <div className="h-4 col-span-2"></div> {/* Spacer */}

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

                        {/* Description Column */}
                        <div className="w-[80%] border-r border-black p-4 relative">
                            {items.map((item) => (
                                <div key={item.id} className="mb-6 group relative">
                                    <textarea
                                        value={item.description}
                                        onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                                        className={`${inputBase} h-32 resize-none whitespace-pre-wrap leading-relaxed`}
                                    />
                                    {/* Delete Button (Visible on hover) */}
                                    <button
                                        onClick={() => deleteItem(item.id)}
                                        className="absolute -right-1 bottom-0 text-red-500 opacity-0 group-hover:opacity-100 p-1"
                                        title="Remove Item"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                            {/* Add Item Button */}
                            <button onClick={addNewItem} className="flex items-center text-xs text-gray-400 hover:text-black mt-4 no-print">
                                <Plus size={14} className="mr-1" /> Add Item
                            </button>
                        </div>

                        {/* Amount Column */}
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
                        <div className="w-[80%] border-r border-black p-2 flex items-center justify-end font-bold">
                            Total
                        </div>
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
                                <input className={`${inputBase}`} value={bankDetails.account.replace('A/c ', '')} onChange={(e) => handleInputChange(setBankDetails, bankDetails, 'account', 'A/c ' + e.target.value)} />
                            </div>
                            <input className={`${inputBase}`} value={bankDetails.bank} onChange={(e) => handleInputChange(setBankDetails, bankDetails, 'bank', e.target.value)} />
                            <input className={`${inputBase}`} value={bankDetails.location} onChange={(e) => handleInputChange(setBankDetails, bankDetails, 'location', e.target.value)} />
                            <input className={`${inputBase}`} value={bankDetails.ifsc} onChange={(e) => handleInputChange(setBankDetails, bankDetails, 'ifsc', e.target.value)} />
                            <input className={`${inputBase}`} value={bankDetails.swift} onChange={(e) => handleInputChange(setBankDetails, bankDetails, 'swift', e.target.value)} />
                        </div>

                        {/* Authorized Signatory Section */}
                        <div className="text-center w-[220px]">
                            <div className="border-t border-black pt-2 mt-20">
                                <p className="font-bold text-xs uppercase">Authorized Signatory</p>
                                <p className="text-[9px] italic text-gray-500">(Electronically Generated)</p>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* --- FLOATING ACTION BUTTONS (OUTSIDE SHEET) --- */}
            <div className="fixed bottom-8 flex gap-4 z-50 no-print">
                <button
                    onClick={handleCancel}
                    className="flex items-center gap-2 px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-full shadow-lg hover:bg-gray-50 transition-all font-semibold"
                >
                    <X size={20} /> Cancel
                </button>

                <button
                    onClick={handleGenerateInvoice}
                    className="flex items-center gap-2 px-8 py-3 bg-black text-white rounded-full shadow-xl hover:bg-gray-800 transition-all transform hover:-translate-y-1 font-semibold"
                >
                    <Save size={20} /> Generate Invoice
                </button>
            </div>

        </div>
    );
};

export default RdsToRdsInvoice;
