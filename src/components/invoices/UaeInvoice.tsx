import { useState } from 'react';
import { Save, X, Plus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface InvoiceItem {
  id: number;
  description: string;
  quantity: number;
  unitPrice: number;
  discount: number; // Percentage
  vatRate: number; // Percentage (e.g., 5)
}

const UaeInvoice = () => {

  const navigate = useNavigate()
  // --- STATE MANAGEMENT ---
  const [senderDetails, setSenderDetails] = useState({
    name: "Roberts Design Services LLC",
    address: "PO BOX 184886 VIALL 95 STREET 29C RASHIDIYA, DUBAI, UAE",
    email: "Email: contact@rdsind.co",
    trn: "TRN : 104033042800003"
  });

  const [clientDetails, setClientDetails] = useState({
    name: "ALEC Engineering and contracting LLC",
    address: "3601 Marina Plaza, Dubai Marina, Dubai, UAE, P.O Box - 27639",
    trn: "TRN : 100028349900003",
    attn: "Attn: Mr. Prinoo Philip - STOREMAN Snr | Wynn Al Marjan island Resort"
  });

  const [invoiceMeta, setInvoiceMeta] = useState({
    date: "2025-10-30",
    dueDate: "2025-11-13",
    period: "01-12-2025 to 31-12-2025",
    invoiceNo: "RDS-ALC-WYN-128",
    refNumber: "Purchase Order(s) #8-278652 & 1240917032 & 1250025004",
    projectName: "WYNN AL MARJAN ISLAND RESORT, UAE"
  });

  const [items, setItems] = useState<InvoiceItem[]>([
    {
      id: 1,
      description: "Progress Payment No : 26\nPreparation of shop drawings",
      quantity: 14,
      unitPrice: 650.00,
      discount: 0,
      vatRate: 5
    }
  ]);

  const [bankDetails, setBankDetails] = useState({
    accName: "ROBERTS DESIGN SERVICES LLC",
    accNo: "019100741522",
    iban: "AE733330000019100741522",
    bank: "Mashreq Bank",
    branch: "Mashreq NEO [099]",
    swift: "BOMLAEAD"
  });

  // --- LOGIC ---
  const handleItemChange = (id: number, field: keyof InvoiceItem, value: any) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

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

  const inputClass = "w-full bg-transparent outline-none p-1 focus:bg-gray-100 border-none transition-colors";

  return (
    <div className="min-h-screen bg-gray-100 py-10 flex flex-col items-center">

      {/* THE SHEET */}
      <div className="bg-white w-[250mm] min-h-[300mm] p-10 shadow-xl text-[13px] text-black border border-gray-300 font-sans leading-tight">

        <h1 className="text-center text-2xl font-bold uppercase mb-4 tracking-widest">Tax Invoice</h1>

        {/* TOP HEADER BOX */}
        <div className="border border-black flex">
          <div className="w-[55%] border-r border-black">
            <div className="p-3 border-b border-black">
              <input className={`${inputClass} font-bold text-lg`} value={senderDetails.name} onChange={e => setSenderDetails({ ...senderDetails, name: e.target.value })} />
              <input className={inputClass} value={senderDetails.address} onChange={e => setSenderDetails({ ...senderDetails, address: e.target.value })} />
              <input className={inputClass} value={senderDetails.email} onChange={e => setSenderDetails({ ...senderDetails, email: e.target.value })} />
              <input className={`${inputClass} font-bold`} value={senderDetails.trn} onChange={e => setSenderDetails({ ...senderDetails, trn: e.target.value })} />
            </div>
            <div className="p-3">
              <input className={`${inputClass} font-bold`} value={clientDetails.name} onChange={e => setClientDetails({ ...clientDetails, name: e.target.value })} />
              <input className={inputClass} value={clientDetails.address} onChange={e => setClientDetails({ ...clientDetails, address: e.target.value })} />
              <input className={`${inputClass} font-bold`} value={clientDetails.trn} onChange={e => setClientDetails({ ...clientDetails, trn: e.target.value })} />
            </div>
          </div>

          <div className="w-[45%]">
            <div className="grid grid-cols-2 border-b border-black">
              <div className="p-2 border-r border-black text-right">Invoice Date:</div>
              <div className="p-2"><input type='date' className={`${inputClass} text-right`} value={invoiceMeta.date} onChange={e => setInvoiceMeta({ ...invoiceMeta, date: e.target.value })} /></div>
              <div className="p-2 border-r border-black border-t text-right">Invoice Due date:</div>
              <div className="p-2 border-t border-black"><input type='date' className={`${inputClass} text-right`} value={invoiceMeta.dueDate} onChange={e => setInvoiceMeta({ ...invoiceMeta, dueDate: e.target.value })} /></div>
              <div className="p-2 border-r border-black border-t text-right">Ineriod period:</div>
              <div className="p-2 border-t border-black"><input className={`${inputClass} text-right`} value={invoiceMeta.period} onChange={e => setInvoiceMeta({ ...invoiceMeta, period: e.target.value })} /></div>
            </div>
            <div className="p-2 border-b border-black flex justify-between">
              <span className="font-bold">Invoice No:</span>
              <input className="bg-transparent font-bold text-right outline-none" value={invoiceMeta.invoiceNo} onChange={e => setInvoiceMeta({ ...invoiceMeta, invoiceNo: e.target.value })} />
            </div>
            <div className="p-2 text-center text-[11px]">
              <div className="font-bold">Ref Number:</div>
              <textarea className="w-full bg-transparent text-center resize-none outline-none" rows={2} value={invoiceMeta.refNumber} onChange={e => setInvoiceMeta({ ...invoiceMeta, refNumber: e.target.value })} />
            </div>
          </div>
        </div>

        {/* ATTN & PROJECT ROW */}
        <div className="border border-black border-t-0 flex font-bold">
          <div className="w-[55%] border-r border-black p-2">
            <input className={inputClass} value={clientDetails.attn} onChange={e => setClientDetails({ ...clientDetails, attn: e.target.value })} />
          </div>
          <div className="w-[45%] p-2 flex items-center">
            <span className="whitespace-nowrap mr-1">Project name :- </span>
            <input className={inputClass} value={invoiceMeta.projectName} onChange={e => setInvoiceMeta({ ...invoiceMeta, projectName: e.target.value })} />
          </div>
        </div>

        {/* ITEMS TABLE (COLUMN LOGIC) */}
        <div className="border border-black border-t-0">
          {/* Table Header */}
          <div className="flex text-center font-bold border-b border-black bg-gray-50 min-h-10 items-center">
            <div className="w-[4%] border-r border-black">Sl. No</div>
            <div className="w-[30%] border-r border-black">Description</div>
            <div className="w-[8%] border-r border-black">Quantity (Nos)</div>
            <div className="w-[10%] border-r border-black">Unit Price (AED)</div>
            <div className="w-[8%] border-r border-black">Discount</div>
            <div className="w-[8%] border-r border-black">VAT Rate</div>
            <div className="w-[10%] border-r border-black">Taxable value (AED)</div>
            <div className="w-[10%] border-r border-black">VAT Amount (AED)</div>
            <div className="w-[12%]">Gross Amount (AED)</div>
          </div>

          {/* MAIN CONTENT AREA - Using Column Logic for Full Borders */}
          <div className="flex min-h-112.5">
            {/* 1. Sl No Column */}
            <div className="w-[4%] border-r border-black flex flex-col pt-2">
              {items.map((_, index) => (
                <div key={index} className="h-25 text-center">{index + 1}</div>
              ))}
            </div>

            {/* 2. Description Column */}
            <div className="w-[30%] border-r border-black p-2 relative">
              {items.map((item) => (
                <div key={item.id} className="h-25 group relative">
                  <textarea
                    className={`${inputClass} resize-none h-full`}
                    value={item.description}
                    onChange={e => handleItemChange(item.id, 'description', e.target.value)}
                  />
                  <button onClick={() => setItems(items.filter(i => i.id !== item.id))} className="absolute -left-6 top-1 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14} /></button>
                </div>
              ))}
              <button onClick={() => setItems([...items, { id: Date.now(), description: "", quantity: 1, unitPrice: 0, discount: 0, vatRate: 5 }])} className="mt-2 text-gray-400 flex items-center hover:text-black">
                <Plus size={14} className="mr-1" /> Add Line
              </button>
            </div>

            {/* 3. Quantity Column */}
            <div className="w-[8%] border-r border-black pt-2">
              {items.map(item => (
                <div key={item.id} className="h-25 px-1">
                  <input type="number" className={`${inputClass} text-center`} value={item.quantity} onChange={e => handleItemChange(item.id, 'quantity', Number(e.target.value))} />
                </div>
              ))}
            </div>

            {/* 4. Unit Price Column */}
            <div className="w-[10%] border-r border-black pt-2">
              {items.map(item => (
                <div key={item.id} className="h-25 px-1">
                  <input type="number" className={`${inputClass} text-center`} value={item.unitPrice} onChange={e => handleItemChange(item.id, 'unitPrice', Number(e.target.value))} />
                </div>
              ))}
            </div>

            {/* 5. Discount Column */}
            <div className="w-[8%] border-r border-black pt-2">
              {items.map(item => (
                <div key={item.id} className="h-25 px-1 text-center">
                  <input type="number" className={`${inputClass} text-center`} value={item.discount} onChange={e => handleItemChange(item.id, 'discount', Number(e.target.value))} />
                </div>
              ))}
            </div>

            {/* 6. VAT Rate Column */}
            <div className="w-[8%] border-r border-black pt-2">
              {items.map(item => (
                <div key={item.id} className="h-25 px-1 text-center">
                  <input type="number" className={`${inputClass} text-center`} value={item.vatRate} onChange={e => handleItemChange(item.id, 'vatRate', Number(e.target.value))} />
                </div>
              ))}
            </div>

            {/* 7. Taxable Value Column */}
            <div className="w-[10%] border-r border-black pt-2">
              {items.map(item => (
                <div key={item.id} className="h-25 px-2 text-right">
                  {calculateRow(item).taxableValue.toFixed(2)}
                </div>
              ))}
            </div>

            {/* 8. VAT Amount Column */}
            <div className="w-[10%] border-r border-black pt-2">
              {items.map(item => (
                <div key={item.id} className="h-25 px-2 text-right">
                  {calculateRow(item).vatAmount.toFixed(2)}
                </div>
              ))}
            </div>

            {/* 9. Gross Amount Column */}
            <div className="w-[12%] pt-2">
              {items.map(item => (
                <div key={item.id} className="h-25 px-2 text-right font-bold">
                  {calculateRow(item).grossAmount.toFixed(2)}
                </div>
              ))}
            </div>
          </div>

          {/* Totals Section */}
          <div className="flex border-t border-black font-semibold">
            <div className="w-[88%] border-r border-black p-2 text-right">Taxable Amount</div>
            <div className="w-[12%] p-2 text-right">AED {totals.taxable.toFixed(2)}</div>
          </div>
          <div className="flex border-t border-black font-semibold">
            <div className="w-[88%] border-r border-black p-2 text-right">Total VAT</div>
            <div className="w-[12%] p-2 text-right">AED {totals.vat.toFixed(2)}</div>
          </div>
          <div className="flex border-t border-black font-bold bg-gray-50">
            <div className="w-[88%] border-r border-black p-2 text-right uppercase">Total Including VAT</div>
            <div className="w-[12%] p-2 text-right  font-bold">AED {totals.gross.toFixed(2)}</div>
          </div>
          <div className="flex border-t border-black font-bold italic text-center">
            <div className="w-[30%] border-r border-black p-2">In Words</div>
            <div className="w-[70%] p-2 uppercase">AED Nine Thousand Five Hundred Fifty Five Only</div>
          </div>
        </div>

        {/* BOTTOM SECTION */}
        <div className="mt-4 space-y-4">
          <p className="italic">Payment terms: Progress payment</p>
          <p>Please make all cheques payable to:</p>

          <div className="font-bold text-xs">
            <p>BANK DETAILS:</p>
            <div className="mt-4">
              <input className={`${inputClass} font-bold uppercase`} value={bankDetails.accName} onChange={e => setBankDetails({ ...bankDetails, accName: e.target.value })} />
              <div className="flex items-center w-full ">
                <span className=' text-nowrap' >Account No: </span>
                <input className={`${inputClass} font-bold ml-1 w-fit`} value={bankDetails.accNo} onChange={e => setBankDetails({ ...bankDetails, accNo: e.target.value })} />
              </div>
              <div className="flex">
                <span className=' text-nowrap'>IBAN : </span>
                <input className={inputClass} value={bankDetails.iban} onChange={e => setBankDetails({ ...bankDetails, iban: e.target.value })} />
              </div>
              <input className={inputClass} value={bankDetails.bank} onChange={e => setBankDetails({ ...bankDetails, bank: e.target.value })} />
              <div className="flex items-center ">
                <span className=' text-nowrap'>Branch: </span>
                <input className={inputClass} value={bankDetails.branch} onChange={e => setBankDetails({ ...bankDetails, branch: e.target.value })} />
              </div>
              <div className="flex items-center -mt-1">
                <span className=' text-nowrap'>SWIFT CODE: </span>
                <input className={inputClass} value={bankDetails.swift} onChange={e => setBankDetails({ ...bankDetails, swift: e.target.value })} />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-green-500 pt-2 italic text-[11px] font-bold">
          This is an electronically generated invoice which does not require a signature or company stamp
        </div>

      </div>

      {/* FLOATING ACTION BUTTONS */}
      <div className="fixed bottom-8 flex gap-4 z-50">
        <button onClick={() => navigate('/invoices')} className="flex items-center gap-2 px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-full shadow-lg hover:bg-gray-50 transition-all font-semibold">
          <X size={20} /> Cancel
        </button>
        <button onClick={() => navigate('/invoices')} className="flex items-center gap-2 px-8 py-3 bg-black text-white rounded-full shadow-xl hover:bg-gray-800 transition-all transform hover:-translate-y-1 font-semibold">
          <Save size={20} /> Generate Invoice
        </button>
      </div>

    </div>
  );
};

export default UaeInvoice;
