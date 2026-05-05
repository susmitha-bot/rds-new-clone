import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setRdsToRdsIndianInvoiceIds } from '@/store/slices/invoiceSlice';

interface RdsToRdsRow {
    id: string;
    kgInvNo: string;
    invDate: string;
    invDue: string;
    invPeriod: string;
    description: string;
    rdsIndAmount: number;
    projects: string;
    kgInvAmount: number;
    indInvNo: string;
}

interface RdsToRdsCalculationTableProps {
    isEditable?: boolean;
    initialInvoices?: any[];
}

const formatDateOnly = (val: string | undefined): string => {
    if (!val) return '';
    return val.includes('T') ? val.split('T')[0] : val;
};

const seedFromInvoices = (invoices: any[]): RdsToRdsRow[] =>
    invoices.map((inv, i) => ({
        id: String(i + 1),
        kgInvNo: '',
        invDate: formatDateOnly(inv.issueDate || inv.issuedDate),
        invDue: formatDateOnly(inv.dueDate),
        invPeriod: inv.invoicePeriod || '',
        description: '',
        rdsIndAmount: inv.netReceivable ?? inv.outstanding ?? inv.amount ?? 0,
        projects: inv.project?.projectTitle || inv.project || inv.client || '',
        kgInvAmount: 0,
        indInvNo: inv.invoiceNo || inv.invoice_no || String(inv.id || ''),
    }));

const RdsToRdsCalculationTable = ({ isEditable = false, initialInvoices }: RdsToRdsCalculationTableProps) => {
    const dispatch = useAppDispatch();
    const { batchedIndianInvoices, batchedIndianInvoicesLoading } = useAppSelector((s) => s.invoice);

    const [rows, setRows] = useState<RdsToRdsRow[]>(() =>
        initialInvoices && initialInvoices.length > 0
            ? seedFromInvoices(initialInvoices)
            : [{ id: '1', kgInvNo: '', invDate: '', invDue: '', invPeriod: '', description: '', rdsIndAmount: 0, projects: '', kgInvAmount: 0, indInvNo: '' }]
    );

    // When batch-fetched detail arrives, replace seed rows with richer data
    useEffect(() => {
        if (batchedIndianInvoices.length > 0) {
            setRows(seedFromInvoices(batchedIndianInvoices));
        }
    }, [batchedIndianInvoices]);

    // Keep the store in sync so RdsToRdsInvoice can read the IDs at submit time
    useEffect(() => {
        const uniqueIds = [...new Set(rows.map((r) => r.indInvNo).filter(Boolean))];
        dispatch(setRdsToRdsIndianInvoiceIds(uniqueIds));
    }, [rows, dispatch]);

    const [headerTitle, setHeaderTitle] = useState("");
    const [highlightedCells, setHighlightedCells] = useState<Set<string>>(new Set());

    const toggleHighlight = (cellId: string) => {
        if (!isEditable) return;
        const newHighlights = new Set(highlightedCells);
        if (newHighlights.has(cellId)) {
            newHighlights.delete(cellId);
        } else {
            newHighlights.add(cellId);
        }
        setHighlightedCells(newHighlights);
    };

    const getCellClass = (cellId: string, baseClass: string) => {
        const isHighlighted = isEditable && highlightedCells.has(cellId);
        return `${baseClass} transition-colors ${isEditable ? 'cursor-cell hover:bg-slate-50' : ''} ${isHighlighted ? 'bg-yellow-300' : ''}`;
    };

    // Sum calculations
    const totalRdsInd = rows.reduce((sum, row) => sum + (Number(row.rdsIndAmount) || 0), 0);
    const totalKgInv = rows.reduce((sum, row) => sum + (Number(row.kgInvAmount) || 0), 0);

    const handleAddRow = () => {
        const newRow: RdsToRdsRow = {
            id: crypto.randomUUID(),
            kgInvNo: '',
            invDate: '',
            invDue: '',
            invPeriod: '',
            description: '',
            rdsIndAmount: 0,
            projects: '',
            kgInvAmount: 0,
            indInvNo: ''
        };
        setRows([...rows, newRow]);
    };

    const handleDeleteRow = (id: string) => {
        setRows(rows.filter(row => row.id !== id));
    };

    const handleUpdateRow = (id: string, field: keyof RdsToRdsRow, value: string | number) => {
        setRows(rows.map(row => {
            if (row.id === id) {
                return { ...row, [field]: value };
            }
            return row;
        }));
    };

    const formatNumber = (num: number) => {
        return new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(num);
    };

    // Shared cell styling to match the screenshot closely
    const cellClass = "border border-black p-1 text-[8.5px] text-center";
    const inputClass = "w-full bg-transparent text-center outline-none focus:bg-gray-100 placeholder-gray-400 text-[8.5px]";
    const headerClass = "bg-[#D9D9D9] font-bold text-[9px] border border-black p-1 text-center";

    return (
        <div className="bg-white w-[210mm] min-h-[297mm] p-[10mm] shadow-2xl print:shadow-none text-black font-sans leading-snug border border-gray-300 print:border-none mx-auto my-10 flex flex-col relative">
            {batchedIndianInvoicesLoading && (
                <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10 rounded">
                    <span className="text-xs text-slate-500 animate-pulse">Loading invoice data...</span>
                </div>
            )}

            <div className="text-center font-bold text-[11px] underline mb-4">
                Calculation Sheet
            </div>

            <table className="w-full border-collapse border border-black">
                <colgroup>
                    <col style={{ width: '70px' }} />
                    <col style={{ width: '60px' }} />
                    <col style={{ width: '60px' }} />
                    <col style={{ width: '55px' }} />
                    <col style={{ width: '90px' }} />
                    <col style={{ width: '55px' }} />
                    <col style={{ width: '70px' }} />
                    <col style={{ width: '55px' }} />
                    <col style={{ width: '85px' }} />
                </colgroup>
                {/* Main Title Row */}
                <thead>
                    <tr>
                        <th colSpan={8} className={getCellClass('header-main', "border border-black font-bold text-center text-[9px] p-1 bg-white")} onClick={() => toggleHighlight('header-main')}>
                            {isEditable ? (
                                <input
                                    className={`${inputClass} font-bold text-[9px]`}
                                    value={headerTitle}
                                    onChange={(e) => setHeaderTitle(e.target.value)}
                                    onClick={(e) => e.stopPropagation()}
                                />
                            ) : (
                                headerTitle
                            )}
                        </th>
                        <th className="border border-black bg-white p-0"></th>
                    </tr>
                    {/* Column Headers */}
                    <tr className="bg-[#D9D9D9]">
                        <th className={getCellClass('h-kg', `${headerClass}`)} onClick={() => toggleHighlight('h-kg')}>KG INV NO</th>
                        <th className={getCellClass('h-date', `${headerClass}`)} onClick={() => toggleHighlight('h-date')}>INV DATE</th>
                        <th className={getCellClass('h-due', `${headerClass}`)} onClick={() => toggleHighlight('h-due')}>INV DUE</th>
                        <th className={getCellClass('h-period', `${headerClass}`)} onClick={() => toggleHighlight('h-period')}>INV PERIOD</th>
                        <th className={getCellClass('h-desc', `${headerClass}`)} onClick={() => toggleHighlight('h-desc')}>DESCRIPTION</th>
                        <th className={getCellClass('h-ind-amt', `${headerClass}`)} onClick={() => toggleHighlight('h-ind-amt')}>RDS IND Amount</th>
                        <th className={getCellClass('h-projects', `${headerClass}`)} onClick={() => toggleHighlight('h-projects')}>Projects</th>
                        <th className={getCellClass('h-kg-amt', `${headerClass}`)} onClick={() => toggleHighlight('h-kg-amt')}>KG INV Amount</th>
                        <th className={getCellClass('h-ind-no', `${headerClass}`)} onClick={() => toggleHighlight('h-ind-no')}>IND INV NO</th>
                    </tr>
                </thead>

                <tbody>
                    {rows.map((row, index) => (
                        <tr key={row.id} className="relative group">
                            <td className={getCellClass(`${index}-kg`, `${cellClass} relative break-all whitespace-normal align-middle`)} onClick={() => toggleHighlight(`${index}-kg`)}>
                                {isEditable && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDeleteRow(row.id); }}
                                        className="absolute -left-8 top-1/2 -translate-y-1/2 text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-rose-50 rounded-full border border-rose-200 no-print"
                                        title="Delete Row"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                )}
                                {isEditable ? <input className={`${inputClass}`} value={row.kgInvNo} onChange={(e) => handleUpdateRow(row.id, 'kgInvNo', e.target.value)} onClick={(e) => e.stopPropagation()} /> : row.kgInvNo}
                            </td>
                            <td className={getCellClass(`${index}-date`, `${cellClass} break-all whitespace-normal align-middle`)} onClick={() => toggleHighlight(`${index}-date`)}>
                                {isEditable ? <input className={inputClass} value={row.invDate} onChange={(e) => handleUpdateRow(row.id, 'invDate', e.target.value)} onClick={(e) => e.stopPropagation()} /> : row.invDate}
                            </td>
                            <td className={getCellClass(`${index}-due`, `${cellClass} break-all whitespace-normal align-middle`)} onClick={() => toggleHighlight(`${index}-due`)}>
                                {isEditable ? <input className={inputClass} value={row.invDue} onChange={(e) => handleUpdateRow(row.id, 'invDue', e.target.value)} onClick={(e) => e.stopPropagation()} /> : row.invDue}
                            </td>
                            <td className={getCellClass(`${index}-period`, `${cellClass} break-all whitespace-normal align-middle`)} onClick={() => toggleHighlight(`${index}-period`)}>
                                {isEditable ? <textarea className={`${inputClass} resize-none min-h-7.5 text-[8.5px] py-1`} value={row.invPeriod} onChange={(e) => handleUpdateRow(row.id, 'invPeriod', e.target.value)} onClick={(e) => e.stopPropagation()} /> : row.invPeriod}
                            </td>
                            <td className={getCellClass(`${index}-desc`, `${cellClass} wrap-break-word whitespace-normal align-middle`)} onClick={() => toggleHighlight(`${index}-desc`)}>
                                {isEditable ? <textarea className="w-full bg-transparent outline-none text-center resize-none min-h-7.5 text-[8.5px] py-1" value={row.description} onChange={(e) => handleUpdateRow(row.id, 'description', e.target.value)} onClick={(e) => e.stopPropagation()} /> : row.description}
                            </td>
                            <td className={getCellClass(`${index}-ind-amt`, `${cellClass} break-all whitespace-normal align-middle`)} onClick={() => toggleHighlight(`${index}-ind-amt`)}>
                                {isEditable ? (
                                    <input
                                        type="number"
                                        className={`${inputClass} font-sans`}
                                        value={row.rdsIndAmount || ''}
                                        onChange={(e) => handleUpdateRow(row.id, 'rdsIndAmount', parseFloat(e.target.value))}
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                ) : (
                                    formatNumber(row.rdsIndAmount)
                                )}
                            </td>
                            <td className={getCellClass(`${index}-projects`, `${cellClass} wrap-break-word whitespace-normal align-middle`)} onClick={() => toggleHighlight(`${index}-projects`)}>
                                {isEditable ? <textarea className="w-full bg-transparent outline-none text-center resize-none min-h-7.5 text-[8.5px] py-1" value={row.projects} onChange={(e) => handleUpdateRow(row.id, 'projects', e.target.value)} onClick={(e) => e.stopPropagation()} /> : row.projects}
                            </td>
                            <td className={getCellClass(`${index}-kg-amt`, `${cellClass} break-all whitespace-normal align-middle`)} onClick={() => toggleHighlight(`${index}-kg-amt`)}>
                                {isEditable ? (
                                    <input
                                        type="number"
                                        className={`${inputClass} font-sans`}
                                        value={row.kgInvAmount || ''}
                                        onChange={(e) => handleUpdateRow(row.id, 'kgInvAmount', parseFloat(e.target.value))}
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                ) : (
                                    formatNumber(row.kgInvAmount)
                                )}
                            </td>

                            <td className={getCellClass(`${index}-ind-no`, `${cellClass} align-middle break-all whitespace-normal leading-tight px-1`)} onClick={() => toggleHighlight(`${index}-ind-no`)}>
                                {isEditable ? (
                                    <input
                                        className={`${inputClass} min-h-10`}
                                        placeholder="INV-..."
                                        value={row.indInvNo}
                                        onChange={(e) => handleUpdateRow(row.id, 'indInvNo', e.target.value)}
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                ) : (
                                    <div className="w-full text-center whitespace-normal break-all">
                                        {row.indInvNo}
                                    </div>
                                )}
                            </td>
                        </tr>
                    ))}
                    {isEditable && (
                        <tr className="no-print">
                            <td colSpan={8} className="p-0 border border-black">
                                <button
                                    onClick={handleAddRow}
                                    className="my-2 flex items-center justify-center gap-1 w-full p-2 border-y border-dashed border-slate-300 text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors text-xs font-bold"
                                >
                                    <Plus size={14} /> Add Row
                                </button>
                            </td>
                        </tr>
                    )}

                    <tr>
                        <td colSpan={5} className={getCellClass('f-total', "border border-black font-bold text-center text-[10px] text-red-600 p-1")} onClick={() => toggleHighlight('f-total')}>
                            GRAND TOTAL
                        </td>
                        <td className={getCellClass('f-ind-amt', "border border-black font-bold text-right pr-2 text-[10px] text-red-600 p-1")} onClick={() => toggleHighlight('f-ind-amt')}>
                            {formatNumber(totalRdsInd)}
                        </td>
                        <td className={getCellClass('f-empty', "border border-black bg-white p-1")} onClick={() => toggleHighlight('f-empty')}></td>
                        <td className={getCellClass('f-kg-amt', "border border-black font-bold text-right pr-2 text-[10px] text-red-600 p-1")} onClick={() => toggleHighlight('f-kg-amt')}>
                            {formatNumber(totalKgInv)}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    );
};

export default RdsToRdsCalculationTable;
