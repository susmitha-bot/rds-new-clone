
import { useState, useEffect, useRef } from 'react';
import MonthlyInvoiceCalculation from "./MonthlyInvoiceCalculation";
import type { InvoiceCalculationRow } from "./MonthlyInvoiceCalculation";

const buildCalcRows = (data: any): InvoiceCalculationRow[] => {
  const entries: any[] = Array.isArray(data?.historyEntries) ? data.historyEntries : []
  const rows: InvoiceCalculationRow[] = []
  entries.forEach((scope, si) => {
    const subtasks: any[] = Array.isArray(scope.subtasks) ? scope.subtasks : []
    if (subtasks.length > 0) {
      subtasks.forEach((sub, ti) => {
        rows.push({
          id: `${si}-${ti}`,
          packageDescription: sub.description ?? sub.title ?? `Subtask #${sub.subtask_id ?? ti + 1}`,
          contractAmount: Number(sub.contract_amount ?? 0),
          totalCompletionPercent: Number(sub.total_completion ?? 0),
          totalPreviousClaim: Number(sub.previous_claim ?? 0),
          currentClaim: Number(sub.current_claim ?? 0),
          balance: Number(sub.balance ?? 0),
          remarks: sub.remarks ?? "",
        })
      })
    } else {
      rows.push({
        id: `${si}`,
        packageDescription: scope.description ?? scope.title ?? `Scope #${scope.scope_id ?? si + 1}`,
        contractAmount: Number(scope.contract_amount ?? 0),
        totalCompletionPercent: Number(scope.total_completion ?? 0),
        totalPreviousClaim: Number(scope.previous_claim ?? 0),
        currentClaim: Number(scope.current_claim ?? 0),
        balance: Number(scope.balance ?? 0),
        remarks: scope.remarks ?? "",
      })
    }
  })
  return rows
}

interface Props {
  data?: any;
  companyDetail?: any;
}

const fmtDate = (v: any) => {
  if (!v) return ""
  const d = new Date(v)
  if (isNaN(d.getTime())) return String(v)
  return d.toISOString().split("T")[0]
}

const PAGE_CLS = "bg-white w-[210mm] h-[297mm] p-[15mm] shadow-2xl print:shadow-none text-[12px] text-black font-sans leading-snug border border-gray-300 print:border-none"

const UaeInvoicePreview = ({ data, companyDetail: cd }: Props) => {
  const bd = cd ? (Array.isArray(cd.banks) ? (cd.banks.find((b: any) => b.isPrimary) ?? cd.banks[0]) : null) : null
  const co = data?.company ?? {}
  const cu = data?.customer ?? {}
  const proj = data?.project ?? {}
  const currencyCode = data?.currency?.currencyCode ?? "AED"

  const senderDetails = {
    name: co.name || "Roberts Design Services LLC",
    address: [co.addressline1, co.addressline2, co.city, co.country].filter(Boolean).join(", ") || "PO BOX 184886 VIALL 95 STREET 29C RASHIDIYA, DUBAI, UAE",
    email: co.email ? `Email: ${co.email}` : "Email: contact@rdsind.co",
    trn: co.taxType && co.taxNumber ? `${co.taxType} : ${co.taxNumber}` : "TRN : 104033042800003",
  }

  const clientDetails = {
    name: cu.orgName || cu.name || "ALEC Engineering and contracting LLC",
    address: [cu.addressLine1, cu.addressLine2, cu.city, cu.state, cu.pincode].filter(Boolean).join(", "),
    trn: cu.taxType && cu.taxNumber ? `TRN : ${cu.taxNumber}` : "",
    attn: data?.attention || data?.attn || "",
  }

  const invoiceMeta = {
    date: fmtDate(data?.issueDate),
    dueDate: fmtDate(data?.dueDate),
    period: data?.invoicePeriod || "",
    invoiceNo: data?.id || "",
    refNumber: data?.referenceNumber || "",
    projectName: proj.projectTitle || proj.name || "",
  }

  const rawItems: any[] = Array.isArray(data?.items) ? data.items : []
  const items = rawItems.length > 0
    ? rawItems.map((item: any, idx: number) => ({
        id: item.id ?? idx + 1,
        description: item.description || "",
        quantity: Number(item.quantity ?? item.qty ?? 1),
        unitPrice: Number(item.unitPrice ?? item.unit_price ?? item.amount ?? 0),
        discount: Number(item.discount ?? 0),
        vatRate: Number(item.vatRate ?? item.vat_rate ?? 5),
      }))
    : [{ id: 1, description: "Progress Payment No : 26\nPreparation of shop drawings", quantity: 14, unitPrice: 650, discount: 0, vatRate: 5 }]

  const calculateRow = (item: typeof items[0]) => {
    const taxableValue = item.quantity * item.unitPrice * (1 - item.discount / 100)
    const vatAmount = taxableValue * (item.vatRate / 100)
    return { taxableValue, vatAmount, grossAmount: taxableValue + vatAmount }
  }

  const totals = items.reduce((acc, item) => {
    const row = calculateRow(item)
    return { taxable: acc.taxable + row.taxableValue, vat: acc.vat + row.vatAmount, gross: acc.gross + row.grossAmount }
  }, { taxable: 0, vat: 0, gross: 0 })

  // ── Overflow detection ────────────────────────────────────────────────────
  // Measure items body (flex-1 min-h-0) against its clipped clientHeight.
  // Reset to single-page on every items change first so the measurement
  // always happens with the footer present on page 1 (tightest allocation).
  const pageRef = useRef<HTMLDivElement>(null)
  const footerRef = useRef<HTMLDivElement>(null)
  const [needsPage2, setNeedsPage2] = useState(false)

  useEffect(() => {
    setNeedsPage2(false)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const page = pageRef.current
        const footer = footerRef.current
        if (!page || !footer) return
        const pageBottom = page.getBoundingClientRect().bottom
        const footerBottom = footer.getBoundingClientRect().bottom
        if (footerBottom > pageBottom + 2) setNeedsPage2(true)
      })
    })
  }, [data])

  // ── Footer block (bank details + signature) ───────────────────────────────
  const FooterBlock = ({ compact = false }: { compact?: boolean }) => (
    <>
      <div className={`shrink-0 ${compact ? 'mt-3' : 'mt-8'}`}>
        <p className="font-bold underline mb-2">Payment Terms:</p>
        <p className="italic mb-4">Progress payment as per contract.</p>
        <p className="font-bold uppercase text-[11px]">Bank Account Details:</p>
        {bd ? (
          <div className="text-[11px] space-y-0.5 mt-1">
            {bd.accountName && <p><span className="font-semibold">Account Name:</span> {bd.accountName}</p>}
            {bd.name && <p><span className="font-semibold">Bank:</span> {bd.name}{bd.branch ? ` (${bd.branch})` : ""}</p>}
            {bd.accountNumber && <p><span className="font-semibold">Account No:</span> {bd.accountNumber}</p>}
            {bd.ifscCode && <p><span className="font-semibold">IFSC:</span> {bd.ifscCode}</p>}
            {bd.swiftCode && <p><span className="font-semibold">Swift Code:</span> {bd.swiftCode}</p>}
          </div>
        ) : (
          <p className="text-[11px] italic text-slate-500">Bank details not available.</p>
        )}
      </div>
      <div className="mt-auto shrink-0 border-t border-green-600 pt-2 italic text-[10px] font-bold text-center text-green-800">
        This is an electronically generated invoice which does not require a physical signature or company stamp.
      </div>
    </>
  )

  return (
    <>
      {/* ── PAGE 1 ── */}
      <div ref={pageRef} className={`${PAGE_CLS} mx-auto my-10 flex flex-col overflow-hidden`}>

        <h1 className="text-center text-2xl font-bold uppercase mb-4 tracking-widest border-b-2 border-black pb-2 shrink-0">Tax Invoice</h1>

        {/* TOP HEADER BOX */}
        <div className="border border-black flex shrink-0">
          <div className="w-[55%] border-r border-black">
            <div className="p-3 border-b border-black min-h-25">
              <div className="font-bold text-base">{senderDetails.name}</div>
              <div>{senderDetails.address}</div>
              <div>{senderDetails.email}</div>
              <div className="font-bold mt-1">{senderDetails.trn}</div>
            </div>
            <div className="p-3 min-h-25">
              <div className="font-bold">{clientDetails.name}</div>
              {clientDetails.address && <div>{clientDetails.address}</div>}
              {clientDetails.trn && <div className="font-bold mt-1">{clientDetails.trn}</div>}
            </div>
          </div>

          <div className="w-[45%]">
            <div className="grid grid-cols-2 border-b border-black">
              <div className="p-2 border-r border-black text-right font-semibold">Invoice Date:</div>
              <div className="p-2 text-right">{invoiceMeta.date}</div>
              <div className="p-2 border-r border-black border-t text-right font-semibold">Due date:</div>
              <div className="p-2 border-t border-black text-right">{invoiceMeta.dueDate}</div>
              {invoiceMeta.period && <>
                <div className="p-2 border-r border-black border-t text-right font-semibold">Period:</div>
                <div className="p-2 border-t border-black text-right">{invoiceMeta.period}</div>
              </>}
            </div>
            <div className="p-2 border-b border-black flex justify-between bg-gray-50">
              <span className="font-bold">Invoice No:</span>
              <span className="font-bold">{invoiceMeta.invoiceNo}</span>
            </div>
            {invoiceMeta.refNumber && (
              <div className="p-2 text-center text-[10px]">
                <div className="font-bold uppercase">Ref Number</div>
                <div className="whitespace-pre-wrap">{invoiceMeta.refNumber}</div>
              </div>
            )}
          </div>
        </div>

        {/* ATTN & PROJECT ROW */}
        <div className="border border-black border-t-0 flex font-bold bg-gray-50 shrink-0">
          <div className="w-[55%] border-r border-black p-2 italic text-[11px]">{clientDetails.attn}</div>
          <div className="w-[45%] p-2 flex items-center">
            {invoiceMeta.projectName && <>
              <span className="whitespace-nowrap mr-1">Project name: </span>
              <span className="uppercase">{invoiceMeta.projectName}</span>
            </>}
          </div>
        </div>

        {/* ITEMS TABLE — flex-1 so it fills remaining space on page 1 */}
        <div className="border border-black border-t-0 flex flex-col flex-1 min-h-0">
          <div className="flex text-center font-bold border-b border-black bg-gray-100 min-h-10 items-center text-[11px] shrink-0">
            <div className="w-[5%] border-r border-black">Sl.</div>
            <div className="w-[30%] border-r border-black">Description</div>
            <div className="w-[8%] border-r border-black">Qty</div>
            <div className="w-[12%] border-r border-black">Unit Price</div>
            <div className="w-[8%] border-r border-black">Disc %</div>
            <div className="w-[8%] border-r border-black">VAT %</div>
            <div className="w-[14%] border-r border-black">Taxable ({currencyCode})</div>
            <div className="w-[15%]">Gross ({currencyCode})</div>
          </div>

          {/* Items body */}
          <div className="flex flex-1 min-h-0 overflow-hidden">
            <div className="w-[5%] border-r border-black text-center pt-2">
              {items.map((_, idx) => <div key={idx} className="mb-4">{idx + 1}</div>)}
            </div>
            <div className="w-[30%] border-r border-black p-2 whitespace-pre-wrap">
              {items.map((item) => <div key={item.id} className="mb-4">{item.description}</div>)}
            </div>
            <div className="w-[8%] border-r border-black text-center pt-2">
              {items.map((item) => <div key={item.id} className="mb-4">{item.quantity}</div>)}
            </div>
            <div className="w-[12%] border-r border-black text-right p-2">
              {items.map((item) => <div key={item.id} className="mb-4">{item.unitPrice.toFixed(2)}</div>)}
            </div>
            <div className="w-[8%] border-r border-black text-center pt-2">
              {items.map((item) => <div key={item.id} className="mb-4">{item.discount}%</div>)}
            </div>
            <div className="w-[8%] border-r border-black text-center pt-2">
              {items.map((item) => <div key={item.id} className="mb-4">{item.vatRate}%</div>)}
            </div>
            <div className="w-[14%] border-r border-black text-right p-2">
              {items.map((item) => <div key={item.id} className="mb-4">{calculateRow(item).taxableValue.toFixed(2)}</div>)}
            </div>
            <div className="w-[15%] text-right p-2 font-bold">
              {items.map((item) => <div key={item.id} className="mb-4">{calculateRow(item).grossAmount.toFixed(2)}</div>)}
            </div>
          </div>

          {/* Totals always stay on page 1, below the (possibly cropped) items */}
          <div className="flex border-t border-black font-semibold shrink-0">
            <div className="w-[85%] border-r border-black p-2 text-right">Taxable Amount</div>
            <div className="w-[15%] p-2 text-right">{currencyCode} {totals.taxable.toFixed(2)}</div>
          </div>
          <div className="flex border-t border-black font-semibold shrink-0">
            <div className="w-[85%] border-r border-black p-2 text-right">Total VAT (5%)</div>
            <div className="w-[15%] p-2 text-right">{currencyCode} {totals.vat.toFixed(2)}</div>
          </div>
          <div className="flex border-t border-black font-bold bg-gray-100 text-[14px] shrink-0">
            <div className="w-[85%] border-r border-black p-2 text-right uppercase">Total Amount Including VAT</div>
            <div className="w-[15%] p-2 text-right">{currencyCode} {totals.gross.toFixed(2)}</div>
          </div>
          <div className="flex border-t border-black font-bold italic shrink-0">
            <div className="w-[20%] border-r border-black p-2 text-[10px]">Amount in Words:</div>
            <div className="w-[80%] p-2 uppercase text-center">{currencyCode} {totals.gross.toFixed(2)} Only</div>
          </div>
        </div>

        {/* Footer block — shown on page 1 only when content fits */}
        {!needsPage2 && <div ref={footerRef}><FooterBlock compact /></div>}
      </div>

      {/* ── PAGE 2 (only when items overflow page 1) ── */}
      {needsPage2 && (
        <div className={`${PAGE_CLS} mx-auto my-6 flex flex-col`}>
          <FooterBlock />
        </div>
      )}

      <MonthlyInvoiceCalculation initialRows={buildCalcRows(data)} />
    </>
  );
};

export default UaeInvoicePreview;
