
interface InvoiceItem {
  id: number;
  description: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  vatRate: number;
}

import MonthlyInvoiceCalculation from "./MonthlyInvoiceCalculation";

const UaeInvoicePreview = () => {
  // --- STATIC DATA ---
  const senderDetails = {
    name: "Roberts Design Services LLC",
    address: "PO BOX 184886 VIALL 95 STREET 29C RASHIDIYA, DUBAI, UAE",
    email: "Email: contact@rdsind.co",
    trn: "TRN : 104033042800003"
  };

  const clientDetails = {
    name: "ALEC Engineering and contracting LLC",
    address: "3601 Marina Plaza, Dubai Marina, Dubai, UAE, P.O Box - 27639",
    trn: "TRN : 100028349900003",
    attn: "Attn: Mr. Prinoo Philip - STOREMAN Snr | Wynn Al Marjan island Resort"
  };

  const invoiceMeta = {
    date: "2025-10-30",
    dueDate: "2025-11-13",
    period: "01-12-2025 to 31-12-2025",
    invoiceNo: "RDS-ALC-WYN-128",
    refNumber: "Purchase Order(s) #8-278652 & 1240917032 & 1250025004",
    projectName: "WYNN AL MARJAN ISLAND RESORT, UAE"
  };

  const items: InvoiceItem[] = [
    {
      id: 1,
      description: "Progress Payment No : 26\nPreparation of shop drawings",
      quantity: 14,
      unitPrice: 650.00,
      discount: 0,
      vatRate: 5
    }
  ];

  const bankDetails = {
    accName: "ROBERTS DESIGN SERVICES LLC",
    accNo: "019100741522",
    iban: "AE733330000019100741522",
    bank: "Mashreq Bank",
    branch: "Mashreq NEO [099]",
    swift: "BOMLAEAD"
  };

  // --- LOGIC ---
  const calculateRow = (item: InvoiceItem) => {
    const taxableValue = item.quantity * item.unitPrice * (1 - item.discount / 100);
    const vatAmount = taxableValue * (item.vatRate / 100);
    const grossAmount = taxableValue + vatAmount;
    return { taxableValue, vatAmount, grossAmount };
  };

  const totals = items.reduce((acc, item) => {
    const row = calculateRow(item);
    return {
      taxable: acc.taxable + row.taxableValue,
      vat: acc.vat + row.vatAmount,
      gross: acc.gross + row.grossAmount
    };
  }, { taxable: 0, vat: 0, gross: 0 });

  return (
    <>
      <div className="bg-white w-[210mm] min-h-[297mm] p-[15mm] shadow-2xl print:shadow-none text-[12px] text-black font-sans leading-snug border border-gray-300 print:border-none mx-auto my-10">

        <h1 className="text-center text-2xl font-bold uppercase mb-6 tracking-widest border-b-2 border-black pb-2">Tax Invoice</h1>

        {/* TOP HEADER BOX */}
        <div className="border border-black flex">
          <div className="w-[55%] border-r border-black">
            <div className="p-3 border-b border-black min-h-25">
              <div className="font-bold text-base">{senderDetails.name}</div>
              <div>{senderDetails.address}</div>
              <div>{senderDetails.email}</div>
              <div className="font-bold mt-1">{senderDetails.trn}</div>
            </div>
            <div className="p-3 min-h-25">
              <div className="font-bold">{clientDetails.name}</div>
              <div>{clientDetails.address}</div>
              <div className="font-bold mt-1">{clientDetails.trn}</div>
            </div>
          </div>

          <div className="w-[45%]">
            <div className="grid grid-cols-2 border-b border-black">
              <div className="p-2 border-r border-black text-right font-semibold">Invoice Date:</div>
              <div className="p-2 text-right">{invoiceMeta.date}</div>
              <div className="p-2 border-r border-black border-t text-right font-semibold">Due date:</div>
              <div className="p-2 border-t border-black text-right">{invoiceMeta.dueDate}</div>
              <div className="p-2 border-r border-black border-t text-right font-semibold">Period:</div>
              <div className="p-2 border-t border-black text-right">{invoiceMeta.period}</div>
            </div>
            <div className="p-2 border-b border-black flex justify-between bg-gray-50">
              <span className="font-bold">Invoice No:</span>
              <span className="font-bold">{invoiceMeta.invoiceNo}</span>
            </div>
            <div className="p-2 text-center text-[10px]">
              <div className="font-bold uppercase">Ref Number</div>
              <div className="whitespace-pre-wrap">{invoiceMeta.refNumber}</div>
            </div>
          </div>
        </div>

        {/* ATTN & PROJECT ROW */}
        <div className="border border-black border-t-0 flex font-bold bg-gray-50">
          <div className="w-[55%] border-r border-black p-2 italic text-[11px]">
            {clientDetails.attn}
          </div>
          <div className="w-[45%] p-2 flex items-center">
            <span className="whitespace-nowrap mr-1">Project name: </span>
            <span className="uppercase">{invoiceMeta.projectName}</span>
          </div>
        </div>

        {/* ITEMS TABLE */}
        <div className="border border-black border-t-0 flex flex-col">
          {/* Table Header */}
          <div className="flex text-center font-bold border-b border-black bg-gray-100 min-h-10 items-center text-[11px]">
            <div className="w-[5%] border-r border-black">Sl.</div>
            <div className="w-[30%] border-r border-black">Description</div>
            <div className="w-[8%] border-r border-black">Qty</div>
            <div className="w-[12%] border-r border-black">Unit Price</div>
            <div className="w-[8%] border-r border-black">Disc %</div>
            <div className="w-[8%] border-r border-black">VAT %</div>
            <div className="w-[14%] border-r border-black">Taxable (AED)</div>
            <div className="w-[15%]">Gross (AED)</div>
          </div>

          {/* Column-Based Table Body to ensure full-height lines */}
          <div className="flex min-h-80">
            {/* Sl Column */}
            <div className="w-[5%] border-r border-black text-center pt-2">
              {items.map((_, idx) => <div key={idx} className="mb-4">{idx + 1}</div>)}
            </div>
            {/* Description Column */}
            <div className="w-[30%] border-r border-black p-2 whitespace-pre-wrap">
              {items.map((item) => <div key={item.id} className="mb-4">{item.description}</div>)}
            </div>
            {/* Qty Column */}
            <div className="w-[8%] border-r border-black text-center pt-2">
              {items.map((item) => <div key={item.id} className="mb-4">{item.quantity}</div>)}
            </div>
            {/* Unit Price Column */}
            <div className="w-[12%] border-r border-black text-right p-2">
              {items.map((item) => <div key={item.id} className="mb-4">{item.unitPrice.toFixed(2)}</div>)}
            </div>
            {/* Disc Column */}
            <div className="w-[8%] border-r border-black text-center pt-2">
              {items.map((item) => <div key={item.id} className="mb-4">{item.discount}%</div>)}
            </div>
            {/* VAT Column */}
            <div className="w-[8%] border-r border-black text-center pt-2">
              {items.map((item) => <div key={item.id} className="mb-4">{item.vatRate}%</div>)}
            </div>
            {/* Taxable Column */}
            <div className="w-[14%] border-r border-black text-right p-2">
              {items.map((item) => <div key={item.id} className="mb-4">{calculateRow(item).taxableValue.toFixed(2)}</div>)}
            </div>
            {/* Gross Column */}
            <div className="w-[15%] text-right p-2 font-bold">
              {items.map((item) => <div key={item.id} className="mb-4">{calculateRow(item).grossAmount.toFixed(2)}</div>)}
            </div>
          </div>

          {/* Totals Section */}
          <div className="flex border-t border-black font-semibold">
            <div className="w-[85%] border-r border-black p-2 text-right">Taxable Amount</div>
            <div className="w-[15%] p-2 text-right">AED {totals.taxable.toFixed(2)}</div>
          </div>
          <div className="flex border-t border-black font-semibold">
            <div className="w-[85%] border-r border-black p-2 text-right">Total VAT (5%)</div>
            <div className="w-[15%] p-2 text-right">AED {totals.vat.toFixed(2)}</div>
          </div>
          <div className="flex border-t border-black font-bold bg-gray-100 text-[14px]">
            <div className="w-[85%] border-r border-black p-2 text-right uppercase">Total Amount Including VAT</div>
            <div className="w-[15%] p-2 text-right">AED {totals.gross.toFixed(2)}</div>
          </div>
          <div className="flex border-t border-black font-bold italic">
            <div className="w-[20%] border-r border-black p-2 text-[10px]">Amount in Words:</div>
            <div className="w-[80%] p-2 uppercase text-center">AED Nine Thousand Five Hundred Fifty Five Only</div>
          </div>
        </div>

        {/* BOTTOM SECTION */}
        <div className="mt-8 grid grid-cols-2 gap-8">
          <div>
            <p className="font-bold underline mb-2">Payment Terms:</p>
            <p className="italic mb-4">Progress payment as per contract.</p>

            <div className="text-[11px] space-y-1">
              <p className="font-bold uppercase">Bank Account Details:</p>
              <p><span className="font-semibold">Account Name:</span> {bankDetails.accName}</p>
              <p><span className="font-semibold">Bank:</span> {bankDetails.bank} ({bankDetails.branch})</p>
              <p><span className="font-semibold">Account No:</span> {bankDetails.accNo}</p>
              <p><span className="font-semibold">IBAN:</span> {bankDetails.iban}</p>
              <p><span className="font-semibold">Swift Code:</span> {bankDetails.swift}</p>
            </div>
          </div>


        </div>

        <div className="mt-12 border-t border-green-600 pt-2 italic text-[10px] font-bold text-center text-green-800">
          This is an electronically generated invoice which does not require a physical signature or company stamp.
        </div>
      </div>
      <MonthlyInvoiceCalculation />
    </>
  );
};

export default UaeInvoicePreview;
