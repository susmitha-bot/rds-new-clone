
import { useState, useEffect, useRef } from 'react';
// @ts-ignore
import Logo from "@/assets/images/RDSLogo.png";
import MonthlyInvoiceCalculation from "./MonthlyInvoiceCalculation";
import type { InvoiceCalculationRow } from "./MonthlyInvoiceCalculation";

interface Props {
  data?: any;
  companyDetail?: any;
}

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

const fmtDate = (v: any) => {
  if (!v) return ""
  const d = new Date(v)
  if (isNaN(d.getTime())) return String(v)
  return d.toISOString().split("T")[0]
}

const PAGE_CLS = "bg-white w-[210mm] h-[297mm] p-12 shadow-2xl print:shadow-none text-sm leading-snug text-black border border-gray-300 print:border-none"

const IndiaInvoicePreview = ({ data, companyDetail: cd }: Props) => {
  const bd = cd ? (Array.isArray(cd.banks) ? (cd.banks.find((b: any) => b.isPrimary) ?? cd.banks[0]) : null) : null
  const co = data?.company ?? {}
  const cu = data?.customer ?? {}
  const proj = data?.project ?? {}
  const currencyCode = data?.currency?.currencyCode ?? "EUR"

  const senderDetails = {
    companyName: co.name || "Roberts Design Services Private Ltd",
    addressLine1: co.addressline1 || "Office 12, Level -4",
    addressLine2: co.addressline2 || "Wing B, Indeevaram",
    addressLine3: co.pincode ? `${co.city || ""} ${co.pincode}`.trim() : (co.city || "Infopark Koratty 680 308"),
    location: co.state ? `${co.state}${co.country ? ", " + co.country : ""}` : "Kerala, India.",
    phone: co.phone ? `Telephone: ${co.phone}` : "Telephone: +91 8139898388",
    email: co.email ? `Email: ${co.email}` : "Email: contact@rdsind.co",
    taxInfo: (() => {
      const cin = co.registrationNumber ? `CIN: ${co.registrationNumber}` : ""
      const tax = co.taxType && co.taxNumber ? `${co.taxType}: ${co.taxNumber}` : ""
      return [cin, tax].filter(Boolean).join("  ") || "CIN: U72900KL2019PTC060624  GSTIN: 32AAJCR9465Q1ZH"
    })(),
  }

  const invoiceMeta = {
    invoiceNo: data?.id || "",
    date: fmtDate(data?.issueDate),
    dueDate: fmtDate(data?.dueDate),
    period: data?.invoicePeriod || "",
    ref: data?.referenceNumber || "",
    projectName: proj.projectTitle || proj.name || "",
  }

  const clientDetails = {
    name: cu.orgName || cu.name || "",
    address: [cu.addressLine1, cu.addressLine2, cu.city, cu.state, cu.pincode].filter(Boolean).join(", "),
    phone: cu.phone ? `Phone: ${cu.phone}` : "",
    attn: data?.attention || data?.attn || "",
  }

  const rawItems: any[] = Array.isArray(data?.items) ? data.items : []
  const items = rawItems.length > 0
    ? rawItems.map((item: any, idx: number) => ({
        id: item.id ?? idx + 1,
        description: item.description || "",
        sac: item.sac || "",
        amount: Number(item.amount) || 0,
      }))
    : [
        { id: 1, description: "Modelling and generating exterior and interior images of Car showroom as per client reference drawings using Autodesk Revit (LOD 300)", sac: "998391", amount: 2000 },
        { id: 2, description: "Urban Design Pack\n(01 Nos x EUR 2,000.00 = EUR 2,000.00)", sac: "", amount: 2000 },
      ]

  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0)

  // ── Overflow detection ────────────────────────────────────────────────────
  // scrollHeight vs clientHeight is unreliable inside flex+overflow:hidden.
  // getBoundingClientRect gives the true rendered position regardless of clipping.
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

  // ── Footer block (bank + signature) — shown on page 1 or page 2 ──────────
  const FooterBlock = () => (
    <div className="mt-auto shrink-0 space-y-3">
      <div className="font-bold text-[10px] uppercase text-left border-b border-gray-200 pb-1">
        SUPPLY MEANT FOR EXPORT UNDER LETTER OF UNDERTAKING WITHOUT PAYMENT OF IGST
      </div>
      <p className="text-xs italic">Payment terms: Monthly payment</p>
      <div className="flex justify-between items-end">
        <div className="text-[11px] font-bold leading-relaxed w-1/2">
          <p className="mb-1 underline">BANK DETAILS:</p>
          <p>Please make all cheques payable to:</p>
          {bd?.accountName && <p>{bd.accountName}</p>}
          {bd?.accountNumber && <p>A/c {bd.accountNumber}</p>}
          {bd?.name && <p>{bd.name}</p>}
          {bd?.branch && <p>{bd.branch}</p>}
          {bd?.ifscCode && <p>IFSC: {bd.ifscCode}{bd?.ibsRoutingCode ? ` / MICR ${bd.ibsRoutingCode}` : ""}</p>}
          {bd?.swiftCode && <p>Swift Code: {bd.swiftCode}</p>}
          {!bd && <p>{senderDetails.companyName}</p>}
        </div>
        <div className="text-xs italic font-bold">
          This is an electronically generated invoice and needs no signature
        </div>
      </div>
    </div>
  )

  return (
    <>
      <div className="min-h-screen bg-gray-100 py-10 flex flex-col items-center font-sans">

        {/* ── PAGE 1 ── */}
        <div ref={pageRef} className={`${PAGE_CLS} flex flex-col overflow-hidden`}>

          {/* HEADER */}
          <div className="flex justify-between items-start mb-4 shrink-0">
            <div className="w-1/2 space-y-0.5">
              <div className="font-bold text-base">{senderDetails.companyName}</div>
              <div className="text-xs">
                <div>{senderDetails.addressLine1}</div>
                <div>{senderDetails.addressLine2}</div>
                <div>{senderDetails.addressLine3}</div>
                <div>{senderDetails.location}</div>
                <div className="mt-2">{senderDetails.phone}</div>
                <div>{senderDetails.email}</div>
                <div className="font-bold italic mt-1">{senderDetails.taxInfo}</div>
              </div>
            </div>
            <div className="w-1/2 flex justify-end">
              <img src={Logo} alt="RDS Logo" className="w-32 object-contain" />
            </div>
          </div>

          {/* INVOICE TITLE */}
          <div className="text-center mb-3 shrink-0">
            <h1 className="text-2xl font-normal">Invoice</h1>
          </div>

          {/* MAIN TABLE CONTAINER — flex-1 so it fills remaining height */}
          <div className="border border-black flex-1 min-h-0 flex flex-col">
            {/* ROW 1: CLIENT & META */}
            <div className="flex border-b border-black shrink-0">
              <div className="w-1/2 border-r border-black p-3">
                <span className="block mb-1">To:</span>
                <div className="font-bold">{clientDetails.name}</div>
                {clientDetails.address && <div className="whitespace-pre-wrap">{clientDetails.address}</div>}
                {clientDetails.phone && <div>{clientDetails.phone}</div>}
              </div>
              <div className="w-1/2 p-3 grid grid-cols-[110px_1fr] gap-x-2 gap-y-1 content-start">
                <span>Invoice Date :</span><span className="text-right">{invoiceMeta.date}</span>
                <span className="whitespace-nowrap">Invoice Due date :</span><span className="text-right">{invoiceMeta.dueDate}</span>
                {invoiceMeta.period && <><span>Invoice Period :</span><span className="text-right">{invoiceMeta.period}</span></>}
                <div className="h-4 col-span-2"></div>
                <span className="font-bold">Invoice No:</span><span className="text-right font-bold">{invoiceMeta.invoiceNo}</span>
                {invoiceMeta.ref && <><span>Reference :</span><span className="text-right">{invoiceMeta.ref}</span></>}
              </div>
            </div>

            {/* ROW 2: ATTN & PROJECT */}
            <div className="flex border-b border-black font-bold bg-gray-50 shrink-0">
              <div className="w-1/2 border-r border-black p-2">{clientDetails.attn}</div>
              <div className="w-1/2 p-2">{invoiceMeta.projectName && `Project Name: ${invoiceMeta.projectName}`}</div>
            </div>

            {/* ROW 3: HEADERS */}
            <div className="flex border-b border-black font-bold bg-gray-100 shrink-0">
              <div className="w-[60%] border-r border-black p-2 text-center">Description</div>
              <div className="w-[20%] border-r border-black p-2 text-center">SAC</div>
              <div className="w-[20%] p-2 text-right">Amount ({currencyCode})</div>
            </div>

            {/* ROW 4: ITEMS */}
            <div className="flex flex-1 min-h-0 overflow-hidden">
              <div className="w-[60%] border-r border-black p-3 whitespace-pre-wrap">
                {items.map((item) => <div key={item.id} className="mb-6">{item.description}</div>)}
              </div>
              <div className="w-[20%] border-r border-black p-3 text-center">
                {items.map((item) => <div key={item.id} className="mb-6">{item.sac || "-"}</div>)}
              </div>
              <div className="w-[20%] p-3 text-right">
                {items.map((item) => <div key={item.id} className="mb-6">{item.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>)}
              </div>
            </div>

            {/* ROW 5: TOTAL — always on page 1 */}
            <div className="flex border-t border-black bg-gray-50 font-bold shrink-0">
              <div className="w-[60%] border-r border-black p-2 text-right">Total</div>
              <div className="w-[20%] border-r border-black p-2"></div>
              <div className="w-[20%] p-2 text-right">
                {currencyCode} {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          {/* TOTAL IN WORDS BOX — always on page 1 */}
          <div className="border border-black border-t-0 flex shrink-0">
            <div className="w-[60%] border-r border-black p-3 font-bold">
              Total invoice amount<br />
              <span className="uppercase text-xs italic">({currencyCode} {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })})</span>
            </div>
            <div className="w-[20%] border-r border-black bg-gray-50"></div>
            <div className="w-[20%] p-3 text-right font-bold flex items-center justify-end">
              {currencyCode} {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {/* Footer block — page 1 only when content fits */}
          {!needsPage2 && <div ref={footerRef}><FooterBlock /></div>}

        </div>

        {/* ── PAGE 2 (only when items overflow page 1) ── */}
        {needsPage2 && (
          <div className={`${PAGE_CLS} flex flex-col mt-8`}>
            <FooterBlock />
          </div>
        )}

      </div>
      <MonthlyInvoiceCalculation initialRows={buildCalcRows(data)} />
    </>
  );
};

export default IndiaInvoicePreview;
