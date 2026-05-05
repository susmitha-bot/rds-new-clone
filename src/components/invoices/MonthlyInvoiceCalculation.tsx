import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export interface InvoiceCalculationRow {
    id: number | string;
    packageDescription: string;
    contractAmount: number;
    totalCompletionPercent: number;
    totalPreviousClaim: number;
    currentClaim: number;
    balance: number;
    remarks: string;
}

const mockData: InvoiceCalculationRow[] = [
    {
        id: 1,
        packageDescription: "Concrete profile shop drawings (CPP)",
        contractAmount: 86130.00,
        totalCompletionPercent: 95,
        totalPreviousClaim: 77517.00,
        currentClaim: 4306.50,
        balance: 4306.50,
        remarks: ""
    },
    {
        id: 2,
        packageDescription: "Partition plans",
        contractAmount: 52965.00,
        totalCompletionPercent: 60,
        totalPreviousClaim: 31779.00,
        currentClaim: 0.00,
        balance: 21186.00,
        remarks: ""
    },
    {
        id: 3,
        packageDescription: "Reflected ceiling plans",
        contractAmount: 48510.00,
        totalCompletionPercent: 60,
        totalPreviousClaim: 24255.00,
        currentClaim: 4851.00,
        balance: 19404.00,
        remarks: ""
    },
    {
        id: 4,
        packageDescription: "Blockwork elevations",
        contractAmount: 16830.00,
        totalCompletionPercent: 0,
        totalPreviousClaim: 0.00,
        currentClaim: 0.00,
        balance: 16830.00,
        remarks: ""
    },
    {
        id: 5,
        packageDescription: "Inground Services modelling & plan",
        contractAmount: 3960.00,
        totalCompletionPercent: 100,
        totalPreviousClaim: 3960.00,
        currentClaim: 0.00,
        balance: 0.00,
        remarks: ""
    },
    {
        id: 6,
        packageDescription: "4D Simulation as per Logistics and construction methodology",
        contractAmount: 5670.00,
        totalCompletionPercent: 100,
        totalPreviousClaim: 5670.00,
        currentClaim: 0.00,
        balance: 0.00,
        remarks: ""
    },
    {
        id: 7,
        packageDescription: "Construction tracker",
        contractAmount: 11880.00,
        totalCompletionPercent: 30,
        totalPreviousClaim: 3564.00,
        currentClaim: 0.00,
        balance: 8316.00,
        remarks: ""
    },
    {
        id: 8,
        packageDescription: "Early validation - Accessibility Compliance Validation modelling",
        contractAmount: 1485.00,
        totalCompletionPercent: 85,
        totalPreviousClaim: 1262.25,
        currentClaim: 0.00,
        balance: 222.75,
        remarks: ""
    },
    {
        id: 9,
        packageDescription: "Temporary works - Hoarding, Handrails, Scaffold, Overhead protection structure, Tower Cranes x2, Hoists x2, Temporary props, Loading Bay",
        contractAmount: 7425.00,
        totalCompletionPercent: 60,
        totalPreviousClaim: 4455.00,
        currentClaim: 0.00,
        balance: 2970.00,
        remarks: ""
    },
    {
        id: 10,
        packageDescription: "Site features modelling",
        contractAmount: 1485.00,
        totalCompletionPercent: 100,
        totalPreviousClaim: 1485.00,
        currentClaim: 0.00,
        balance: 0.00,
        remarks: ""
    },
    {
        id: 11,
        packageDescription: "Bulk excavation level modelling and plan",
        contractAmount: 3960.00,
        totalCompletionPercent: 0,
        totalPreviousClaim: 0.00,
        currentClaim: 0.00,
        balance: 3960.00,
        remarks: ""
    },
    {
        id: 12,
        packageDescription: "Modelling of grids",
        contractAmount: 495.00,
        totalCompletionPercent: 100,
        totalPreviousClaim: 495.00,
        currentClaim: 0.00,
        balance: 0.00,
        remarks: ""
    },
    {
        id: 13,
        packageDescription: "Civil/Landscape modelling",
        contractAmount: 3465.00,
        totalCompletionPercent: 50,
        totalPreviousClaim: 1732.50,
        currentClaim: 0.00,
        balance: 1732.50,
        remarks: ""
    },
    {
        id: 14,
        packageDescription: "Miscellaneous Modeling Tasks",
        contractAmount: 10000.00,
        totalCompletionPercent: 0,
        totalPreviousClaim: 0.00,
        currentClaim: 0.00,
        balance: 10000.00,
        remarks: ""
    },
    {
        id: "14 A",
        packageDescription: "511SRC | Civil Construction Issue Update",
        contractAmount: 6325.00,
        totalCompletionPercent: 0,
        totalPreviousClaim: 0.00,
        currentClaim: 0.00,
        balance: 6325.00,
        remarks: ""
    },
    {
        id: "14 B",
        packageDescription: "Model Clearance Zones - GL, L01 & L02 dated 09-04-2025",
        contractAmount: 1980.00,
        totalCompletionPercent: 100,
        totalPreviousClaim: 1980.00,
        currentClaim: 0.00,
        balance: 0.00,
        remarks: ""
    },
    {
        id: "",
        packageDescription: "Preparation of non-climbable zone modeling based on the client's reference drawings, markups and models (LOD 300) (KAPITOL).",
        contractAmount: 1980.00,
        totalCompletionPercent: 100,
        totalPreviousClaim: 1980.00,
        currentClaim: 0.00,
        balance: 0.00,
        remarks: ""
    },
    {
        id: "",
        packageDescription: "LOD 400 modeling for Waste Chutes of project 511 SRC based on the client's reference drawings, markups and models (KAPITOL).",
        contractAmount: 1980.00,
        totalCompletionPercent: 100,
        totalPreviousClaim: 1980.00,
        currentClaim: 0.00,
        balance: 0.00,
        remarks: ""
    },
    {
        id: "",
        packageDescription: "LOD 400 modeling for Stair A & B as per PCF drawings of project 511 SRC (KAPITOL).",
        contractAmount: 2970.00,
        totalCompletionPercent: 90,
        totalPreviousClaim: 2673.00,
        currentClaim: 0.00,
        balance: 297.00,
        remarks: ""
    },
    {
        id: "",
        packageDescription: "LOD 400 modeling for Breezeway Stair A & B as per JCB drawings of project 511 SRC (KAPITOL).",
        contractAmount: 2475.00,
        totalCompletionPercent: 90,
        totalPreviousClaim: 2227.50,
        currentClaim: 0.00,
        balance: 247.50,
        remarks: ""
    },
    {
        id: "",
        packageDescription: "Modeling of Tree Root Ball for project 511 SRC based on the client's reference drawings, markups and models (KAPITOL)",
        contractAmount: 990.00,
        totalCompletionPercent: 100,
        totalPreviousClaim: 990.00,
        currentClaim: 0.00,
        balance: 0.00,
        remarks: ""
    },
    {
        id: "",
        packageDescription: "Preparation of revision in ground floor CPP based on the client's reference drawings, markups and models (LOD 300) (KAPITOL).",
        contractAmount: 4950.00,
        totalCompletionPercent: 100,
        totalPreviousClaim: 4950.00,
        currentClaim: 0.00,
        balance: 0.00,
        remarks: ""
    },
    {
        id: "",
        packageDescription: "Modeling of Temporary Handrail markups for project 511 SRC based on the client's reference drawings, markups and models (KAPITOL)",
        contractAmount: 1650.00,
        totalCompletionPercent: 80,
        totalPreviousClaim: 1320.00,
        currentClaim: 0.00,
        balance: 330.00,
        remarks: ""
    },
    {
        id: "",
        packageDescription: "Modeling of Pod bathrooms upto Level 06 for project 511 SRC based on the client's (KAPITOL) reference drawings, markups and models",
        contractAmount: 1100.00,
        totalCompletionPercent: 95,
        totalPreviousClaim: 1045.00,
        currentClaim: 0.00,
        balance: 55.00,
        remarks: ""
    }
];

interface MonthlyInvoiceCalculationProps {
    isEditable?: boolean;
    initialRows?: InvoiceCalculationRow[];
    loading?: boolean;
    defaultCurrency?: string;
    defaultTitle?: string;
    onMarkedChange?: (markedIds: Set<number | string>) => void;
}

const MonthlyInvoiceCalculation = ({
    isEditable = false,
    initialRows,
    loading = false,
    defaultCurrency,
    defaultTitle,
    onMarkedChange,
}: MonthlyInvoiceCalculationProps) => {
    const seedRows = initialRows ?? mockData
    const [title, setTitle] = useState(defaultTitle ?? "511 SRC Monthly Invoice Calculation | RDS");
    const [currency, setCurrency] = useState(defaultCurrency ?? "AUD");
    const [rows, setRows] = useState<InvoiceCalculationRow[]>(seedRows);
    const [highlightedCells, setHighlightedCells] = useState<Set<string>>(new Set([
        "0-id", "0-desc", "0-contract", "0-completion", "0-prev", "0-current", "0-balance", "0-remarks",
        "2-id", "2-desc", "2-contract", "2-completion", "2-prev", "2-current", "2-balance", "2-remarks",
        `${seedRows.length}-id`, `${seedRows.length}-desc`, `${seedRows.length}-contract`, `${seedRows.length}-completion`, `${seedRows.length}-prev`, `${seedRows.length}-current`, `${seedRows.length}-balance`, `${seedRows.length}-remarks`
    ]));

    // Re-seed when API data arrives after initial render
    useEffect(() => {
        if (initialRows && initialRows.length > 0) {
            setRows(initialRows)
        }
    }, [initialRows]);

    // Derive marked row IDs from highlighted cells and notify parent
    const notifyMarked = (newHighlights: Set<string>, currentRows: InvoiceCalculationRow[]) => {
        if (!onMarkedChange) return
        const markedIds = new Set<number | string>()
        currentRows.forEach((row, index) => {
            if (newHighlights.has(`${index}-id`)) {
                markedIds.add(row.id)
            }
        })
        onMarkedChange(markedIds)
    }

    const toggleHighlight = (cellId: string) => {
        if (!isEditable) return;
        const columns = ["id", "desc", "contract", "completion", "prev", "current", "balance", "remarks"]
        const newHighlights = new Set(highlightedCells);

        if (cellId.endsWith('-id')) {
            // Clicking the serial number cell toggles the entire row
            const rowIndex = cellId.split('-')[0];
            const isCurrentlyHighlighted = newHighlights.has(cellId);
            if (isCurrentlyHighlighted) {
                columns.forEach(col => newHighlights.delete(`${rowIndex}-${col}`));
            } else {
                columns.forEach(col => newHighlights.add(`${rowIndex}-${col}`));
            }
        } else {
            if (newHighlights.has(cellId)) {
                newHighlights.delete(cellId);
            } else {
                newHighlights.add(cellId);
            }
        }

        setHighlightedCells(newHighlights);
        notifyMarked(newHighlights, rows);
    };

    const updateRow = (index: number, field: keyof InvoiceCalculationRow, value: any) => {
        const newRows = [...rows];
        const row = { ...newRows[index], [field]: value };

        // Auto-calculate balance if contract, previous, or current claim changes
        if (['contractAmount', 'totalPreviousClaim', 'currentClaim'].includes(field as string)) {
            row.balance = Number(row.contractAmount) - Number(row.totalPreviousClaim) - Number(row.currentClaim);
        }

        newRows[index] = row;
        setRows(newRows);
    };

    const addRow = () => {
        setRows([...rows, {
            id: rows.length + 1,
            packageDescription: "",
            contractAmount: 0,
            totalCompletionPercent: 0,
            totalPreviousClaim: 0,
            currentClaim: 0,
            balance: 0,
            remarks: ""
        }]);
    };

    const deleteRow = (index: number) => {
        const newRows = rows.filter((_, i) => i !== index);
        setRows(newRows);
        // Clean up highlights for deleted row? Optional, but good practice.
    };

    const safeNum = (v: any) => { const x = Number(v); return isNaN(x) ? 0 : x }
    const totals = rows.reduce((acc, row) => ({
        contract: acc.contract + safeNum(row.contractAmount),
        previous: acc.previous + safeNum(row.totalPreviousClaim),
        current: acc.current + safeNum(row.currentClaim),
        balance: acc.balance + safeNum(row.balance),
    }), { contract: 0, previous: 0, current: 0, balance: 0 });

    const formatCurrency = (val: number) => {
        const locale = currency === 'AUD' ? 'en-AU' : currency === 'INR' ? 'en-IN' : currency === 'USD' ? 'en-US' : currency === 'EUR' ? 'en-IE' : 'en-AE';
        if (!val || val === 0) return `${currency} 0.00`;
        return `${currency} ${Number(val).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const getCellClass = (cellId: string) => {
        const isHighlighted = isEditable && highlightedCells.has(cellId);
        return `p-1 min-h-[24px] flex items-center transition-colors ${isEditable ? 'cursor-cell hover:bg-slate-100' : ''} ${isHighlighted ? 'bg-yellow-300 font-bold' : 'bg-transparent'}`;
    };

    if (loading) {
        return (
            <div className="bg-white w-[210mm] p-[10mm] shadow-2xl border border-gray-300 mx-auto my-10 flex items-center justify-center min-h-[200px]">
                <div className="flex flex-col items-center gap-3 text-slate-400">
                    <div className="h-6 w-6 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin" />
                    <span className="text-xs">Loading calculation table…</span>
                </div>
            </div>
        )
    }

    return (
        <div className={`bg-white w-[210mm] ${isEditable ? 'min-h-auto' : 'min-h-[297mm]'} p-[10mm] shadow-2xl print:shadow-none text-[10px] text-black font-sans leading-snug border border-gray-300 print:border-none mx-auto my-10 flex flex-col relative`}>
            {isEditable && (
                <div className="absolute -top-10 left-0 bg-blue-50 text-blue-700 px-4 py-2 rounded-t-lg font-bold text-xs flex items-center gap-2 border border-b-0 border-blue-200">
                    <span className="flex h-2 w-2 rounded-full bg-blue-500"></span>
                    Edit Mode active. Click on any cell's background to toggle its highlight.
                </div>
            )}

            <div className="relative flex items-center bg-white border border-black p-1">
                {isEditable ? (
                    <input
                        type="text"
                        className="text-center text-sm font-bold bg-transparent mb-0 w-full outline-none hover:bg-slate-50 focus:bg-white"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                    />
                ) : (
                    <h1 className="text-center text-sm font-bold bg-transparent w-full mb-0">{title}</h1>
                )}

                {isEditable && (
                    <div className="absolute right-1 top-1/2 -translate-y-1/2">
                        <Select value={currency} onValueChange={setCurrency}>
                            <SelectTrigger className="h-6 border-none bg-transparent shadow-none focus:ring-0 text-xs font-bold gap-1 px-2 m-0 min-w-0 pointer-events-auto">
                                <SelectValue placeholder="Currency" />
                            </SelectTrigger>
                            <SelectContent className="text-xs min-w-[100px]">
                                <SelectItem value="AUD">AUD ($)</SelectItem>
                                <SelectItem value="AED">AED (د.إ)</SelectItem>
                                <SelectItem value="USD">USD ($)</SelectItem>
                                <SelectItem value="EUR">EUR (€)</SelectItem>
                                <SelectItem value="INR">INR (₹)</SelectItem>
                                <SelectItem value="GBP">GBP (£)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                )}
            </div>

            {/* Header Rows */}
            <div className="border-x border-b border-black flex bg-[#e0e0e0]">
                <div className="w-[4%] border-r border-black p-1"></div>
                <div className="w-[36%] border-r border-black p-1"></div>
                <div className="w-[12%] border-r border-black p-1"></div>
                <div className="w-[8%] border-r border-black p-1"></div>
                <div className="w-[12%] border-r border-black p-1"></div>
                <div className="w-[10%] border-r border-black p-1"></div>
                <div className="w-[10%] border-r border-black p-1"></div>
                <div className="w-[8%] p-1"></div>
            </div>

            <div className="border-x border-b border-black text-center font-bold bg-[#cdcdcd] p-1">
                Price breakdown and Calculations
            </div>

            <div className="border-x border-b border-black flex text-center font-bold items-center">
                <div className="w-[4%] border-r border-black py-1">Sl No</div>
                <div className="w-[36%] border-r border-black py-1">Package /Description</div>
                <div className="w-[12%] border-r border-black py-1">Contract Amount</div>
                <div className="w-[8%] border-r border-black py-1 flex flex-col"><span>Total %</span><span>Completion</span></div>
                <div className="w-[12%] border-r border-black py-1 flex flex-col"><span>Total Previous</span><span>Claim</span></div>
                <div className="w-[10%] border-r border-black py-1">Current Claim</div>
                <div className="w-[10%] border-r border-black py-1">Balance</div>
                <div className="w-[8%] py-1">Remarks</div>
            </div>

            {/* Body Rows */}
            {rows.map((row, index) => {
                return (
                    <div key={index} className="flex border-x border-b border-black relative group">
                        {isEditable && (
                            <button onClick={() => deleteRow(index)} className="absolute -left-8 top-1/2 -translate-y-1/2 text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-rose-50 rounded-full border border-rose-200">
                                <Trash2 className="h-3 w-3" />
                            </button>
                        )}
                        <div className={`w-[4%] border-r border-black text-center ${getCellClass(`${index}-id`)}`} onClick={() => toggleHighlight(`${index}-id`)}>
                            {isEditable ? <input type="text" className="w-full bg-transparent outline-none text-center" value={row.id} onChange={e => updateRow(index, 'id', e.target.value)} /> : row.id}
                        </div>
                        <div className={`w-[36%] border-r border-black whitespace-pre-wrap ${getCellClass(`${index}-desc`)}`} onClick={(e) => { if ((e.target as HTMLElement).tagName !== 'TEXTAREA') toggleHighlight(`${index}-desc`) }}>
                            {isEditable ? <textarea className="w-full bg-transparent outline-none resize-none overflow-hidden" rows={row.packageDescription.split('\n').length || 1} value={row.packageDescription} onChange={e => updateRow(index, 'packageDescription', e.target.value)} /> : row.packageDescription}
                        </div>
                        <div className={`w-[12%] border-r border-black text-right ${getCellClass(`${index}-contract`)}`} onClick={(e) => { if ((e.target as HTMLElement).tagName !== 'INPUT') toggleHighlight(`${index}-contract`) }}>
                            {isEditable ? <input type="number" className="w-full bg-transparent outline-none text-right" value={row.contractAmount} onChange={e => updateRow(index, 'contractAmount', Number(e.target.value))} /> : formatCurrency(row.contractAmount)}
                        </div>
                        <div className={`w-[8%] border-r border-black text-center ${getCellClass(`${index}-completion`)}`} onClick={(e) => { if ((e.target as HTMLElement).tagName !== 'INPUT') toggleHighlight(`${index}-completion`) }}>
                            {isEditable ? <input type="number" className="w-full bg-transparent outline-none text-center" value={row.totalCompletionPercent} onChange={e => updateRow(index, 'totalCompletionPercent', Number(e.target.value))} /> : row.totalCompletionPercent ? `${row.totalCompletionPercent}%` : ''}
                        </div>
                        <div className={`w-[12%] border-r border-black text-right ${getCellClass(`${index}-prev`)}`} onClick={(e) => { if ((e.target as HTMLElement).tagName !== 'INPUT') toggleHighlight(`${index}-prev`) }}>
                            {isEditable ? <input type="number" className="w-full bg-transparent outline-none text-right" value={row.totalPreviousClaim} onChange={e => updateRow(index, 'totalPreviousClaim', Number(e.target.value))} /> : (row.totalCompletionPercent ? formatCurrency(row.totalPreviousClaim) : '')}
                        </div>
                        <div className={`w-[10%] border-r border-black text-right ${getCellClass(`${index}-current`)}`} onClick={(e) => { if ((e.target as HTMLElement).tagName !== 'INPUT') toggleHighlight(`${index}-current`) }}>
                            {isEditable ? <input type="number" className="w-full bg-transparent outline-none text-right" value={row.currentClaim} onChange={e => updateRow(index, 'currentClaim', Number(e.target.value))} /> : formatCurrency(row.currentClaim)}
                        </div>
                        <div className={`w-[10%] border-r border-black text-right ${getCellClass(`${index}-balance`)}`} onClick={(e) => { if ((e.target as HTMLElement).tagName !== 'INPUT') toggleHighlight(`${index}-balance`) }}>
                            {isEditable ? <input type="number" className="w-full bg-transparent outline-none text-right" value={row.balance} onChange={e => updateRow(index, 'balance', Number(e.target.value))} /> : formatCurrency(row.balance)}
                        </div>
                        <div className={`w-[8%] whitespace-pre-wrap ${getCellClass(`${index}-remarks`)}`} onClick={(e) => { if ((e.target as HTMLElement).tagName !== 'TEXTAREA') toggleHighlight(`${index}-remarks`) }}>
                            {isEditable ? <textarea className="w-full bg-transparent outline-none resize-none" rows={1} value={row.remarks} onChange={e => updateRow(index, 'remarks', e.target.value)} /> : row.remarks}
                        </div>
                    </div>
                );
            })}

            {isEditable && (
                <button onClick={addRow} className="my-2 flex items-center justify-center gap-1 w-full p-2 border border-dashed border-slate-300 text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors">
                    <Plus className="h-4 w-4" /> Add Row
                </button>
            )}

            {/* Footer Total Row */}
            <div className="flex border-x border-b border-black font-bold bg-[#f3f3f3]">
                <div className={`w-[4%] border-r border-black p-1 ${getCellClass(`${rows.length}-id`)}`} onClick={() => toggleHighlight(`${rows.length}-id`)}></div>
                <div className={`w-[36%] border-r border-black p-1 text-right ${getCellClass(`${rows.length}-desc`)}`} onClick={() => toggleHighlight(`${rows.length}-desc`)}></div>
                <div className={`w-[12%] border-r border-black p-1 text-right ${getCellClass(`${rows.length}-contract`)}`} onClick={() => toggleHighlight(`${rows.length}-contract`)}>{formatCurrency(totals.contract)}</div>
                <div className={`w-[8%] border-r border-black p-1 text-center ${getCellClass(`${rows.length}-completion`)}`} onClick={() => toggleHighlight(`${rows.length}-completion`)}></div>
                <div className={`w-[12%] border-r border-black p-1 text-right ${getCellClass(`${rows.length}-prev`)}`} onClick={() => toggleHighlight(`${rows.length}-prev`)}>{formatCurrency(totals.previous)}</div>
                <div className={`w-[10%] border-r border-black p-1 text-right ${getCellClass(`${rows.length}-current`)}`} onClick={() => toggleHighlight(`${rows.length}-current`)}>{formatCurrency(totals.current)}</div>
                <div className={`w-[10%] border-r border-black p-1 text-right ${getCellClass(`${rows.length}-balance`)}`} onClick={() => toggleHighlight(`${rows.length}-balance`)}>{formatCurrency(totals.balance)}</div>
                <div className={`w-[8%] p-1 ${getCellClass(`${rows.length}-remarks`)}`} onClick={() => toggleHighlight(`${rows.length}-remarks`)}></div>
            </div>

        </div>
    );
};

export default MonthlyInvoiceCalculation;
