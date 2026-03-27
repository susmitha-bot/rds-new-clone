
// @ts-ignore
import Logo from "@/assets/images/RDSLogo.png";

import MonthlyInvoiceCalculation from "./MonthlyInvoiceCalculation";

interface InvoiceItem {
  id: number;
  description: string;
  sac: string;
  amount: number;
}

const IndiaInvoicePreview = () => {
  // --- STATIC DATA (Matches IndiaInvoice.tsx) ---
  const senderDetails = {
    companyName: "Roberts Design Services Private Ltd",
    addressLine1: "Office 12, Level -4",
    addressLine2: "Wing B, Indeevaram",
    addressLine3: "Infopark Koratty 680 308",
    location: "Kerala, India.",
    phone: "Telephone: +91 8139898388",
    email: "Email: contact@rdsind.co",
    taxInfo: "CIN: U72900KL2019PTC060624  GSTIN: 32AAJCR9465Q1ZH"
  };

  const invoiceMeta = {
    invoiceNo: "RDS-BYD-BYD-0573",
    date: "2025-10-30",
    dueDate: "2025-11-13",
    period: "01-10-2025 to 29-10-2025",
    ref: "DE-RM-20251016-001",
    projectName: "BYD CAR Showroom"
  };

  const clientDetails = {
    name: "BYD Automotive GmbH",
    address: "Albert-Dulk-Str. 9, 70327 Stuttgart,\nGermany",
    phone: "Phone: +49 -160 93824338",
    attn: "Attn: Mr. Erkan Sonmez | Project Manager"
  };

  const items: InvoiceItem[] = [
    {
      id: 1,
      description: "Modelling and generating exterior and interior images of Car showroom as per client reference drawings using Autodesk Revit (LOD 300)",
      sac: "998391",
      amount: 2000.00
    },
    {
      id: 2,
      description: "Urban Design Pack\n(01 Nos x EUR 2,000.00 = EUR 2,000.00)",
      sac: "",
      amount: 2000.00
    }
  ];

  const bankDetails = {
    name: "Roberts Design Services Private Ltd",
    account: "A/c 16500200001858",
    bank: "Federal Bank Koratty Branch",
    location: "Thrissur District Kerala",
    ifsc: "IFSC: FDRL0001650",
    micr: "MICR 680049022",
    swift: "Swift Code: FDRLINBBIBD"
  };

  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

  return (
    <>
      <div className="min-h-screen bg-gray-100 py-10 flex flex-col items-center font-sans">

        {/* A4 PAPER SHEET */}
        <div className="bg-white w-[210mm] min-h-[297mm] p-12 shadow-2xl print:shadow-none text-sm leading-snug text-black border border-gray-300 print:border-none">

          {/* HEADER */}
          <div className="flex justify-between items-start mb-6">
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
          <div className="text-center mb-4">
            <h1 className="text-2xl font-normal">Invoice</h1>
          </div>

          {/* MAIN TABLE CONTAINER */}
          <div className="border border-black">
            {/* ROW 1: CLIENT & META */}
            <div className="flex border-b border-black">
              <div className="w-1/2 border-r border-black p-3">
                <span className="block mb-1">To:</span>
                <div className="font-bold">{clientDetails.name}</div>
                <div className="whitespace-pre-wrap">{clientDetails.address}</div>
                <div>{clientDetails.phone}</div>
              </div>

              <div className="w-1/2 p-3 grid grid-cols-[110px_1fr] gap-x-2 gap-y-1 content-start">
                <span>Invoice Date :</span><span className="text-right">{invoiceMeta.date}</span>
                <span>Invoice Due date :</span><span className="text-right">{invoiceMeta.dueDate}</span>
                <span>Invoice Period :</span><span className="text-right">{invoiceMeta.period}</span>
                <div className="h-4 col-span-2"></div>
                <span className="font-bold">Invoice No:</span><span className="text-right font-bold">{invoiceMeta.invoiceNo}</span>
                <span>Reference :</span><span className="text-right">{invoiceMeta.ref}</span>
              </div>
            </div>

            {/* ROW 2: ATTN & PROJECT */}
            <div className="flex border-b border-black font-bold bg-gray-50">
              <div className="w-1/2 border-r border-black p-2">{clientDetails.attn}</div>
              <div className="w-1/2 p-2">Project Name: {invoiceMeta.projectName}</div>
            </div>

            {/* ROW 3: HEADERS */}
            <div className="flex border-b border-black font-bold bg-gray-100">
              <div className="w-[60%] border-r border-black p-2 text-center">Description</div>
              <div className="w-[20%] border-r border-black p-2 text-center">SAC</div>
              <div className="w-[20%] p-2 text-right">Amount (EUR)</div>
            </div>

            {/* ROW 4: FULL HEIGHT CONTENT (Column Logic) */}
            <div className="flex min-h-80">
              {/* Description Column */}
              <div className="w-[60%] border-r border-black p-3 whitespace-pre-wrap">
                {items.map((item) => (
                  <div key={item.id} className="mb-6">{item.description}</div>
                ))}
              </div>
              {/* SAC Column */}
              <div className="w-[20%] border-r border-black p-3 text-center">
                {items.map((item) => (
                  <div key={item.id} className="mb-6">{item.sac || "-"}</div>
                ))}
              </div>
              {/* Amount Column */}
              <div className="w-[20%] p-3 text-right">
                {items.map((item) => (
                  <div key={item.id} className="mb-6">{item.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                ))}
              </div>
            </div>

            {/* ROW 5: TOTAL */}
            <div className="flex border-t border-black bg-gray-50 font-bold">
              <div className="w-[60%] border-r border-black p-2 text-right">Total</div>
              <div className="w-[20%] border-r border-black p-2"></div>
              <div className="w-[20%] p-2 text-right">
                € {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          {/* TOTAL IN WORDS BOX */}
          <div className="border border-black border-t-0 flex">
            <div className="w-[60%] border-r border-black p-3 font-bold">
              Total invoice amount<br />
              <span className="uppercase text-xs italic">(EUR Four Thousand Only)</span>
            </div>
            <div className="w-[20%] border-r border-black bg-gray-50"></div>
            <div className="w-[20%] p-3 text-right font-bold flex items-center justify-end">
              € {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {/* FOOTER */}
          <div className="mt-8 space-y-6">
            <div className="font-bold text-[10px] uppercase text-left border-b border-gray-200 pb-1">
              SUPPLY MEANT FOR EXPORT UNDER LETTER OF UNDERTAKING WITHOUT PAYMENT OF IGST
            </div>

            <p className="text-xs italic">Payment terms: Monthly payment</p>

            <div className="flex justify-between items-end">
              <div className="text-[11px] font-bold leading-relaxed w-1/2">
                <p className="mb-1 underline">BANK DETAILS:</p>
                <p>Please make all cheques payable to:</p>
                <p>{bankDetails.account}</p>
                <p>{senderDetails.companyName}</p>
                <p>{bankDetails.bank}</p>
                <p>{bankDetails.location}</p>
                <p>{bankDetails.ifsc} / {bankDetails.micr}</p>
                <p>{bankDetails.swift}</p>
              </div>

              <div className="text-xs italic font-bold border-t border-black pt-2 w-48 text-center">
                Authorized Signatory
                <p className="font-normal text-[10px] mt-1">(Electronically Generated)</p>
              </div>
            </div>
          </div>

        </div>
      </div>
      <MonthlyInvoiceCalculation />
    </>
  );
};

export default IndiaInvoicePreview;
