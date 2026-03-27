import {  useState } from 'react';
import { Save, Plus, Trash2, Edit3, Check,  Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface InvoiceItem {
  id: number;
  description: string;
  amount: number;
}

const AusInvoice = () => {
  const navigate = useNavigate();

  // --- EDIT MODES (Only for Party & Bank) ---
  const [editSender, setEditSender] = useState(false);
  const [editBank, setEditBank] = useState(false);

  // --- STATE WITH DEFAULTS ---
  const [sender, setSender] = useState({
    company: "Roberts Design Services Pty Ltd",
    abn: "12 664 415 749",
    acn: "664 415 749",
    phone: "+61 411 579 721",
    email: "accountsAUS@rdsind.co"
  });

  const client  = {
    company: "Kapitol Group",
    address: "697 Collins Street, Two Melbourne Quarter, Docklands VIC 3008",
    contactPerson: "Jonti Beder",
    email: "accounts@kapitolgroup.com.au"
  };

  

  const [meta, setMeta] = useState({
    invoiceNo: "RDS-KPT-MLC-477",
    date: "2026-01-23",
    dueDate: "2026-02-22",
    projectName: "MLC Sports Precinct Redevelopment",
    projectId: "KPT-MLC-477",
    progressPaymentNo: "12",
    referenceNote: "RDS-BIM-RSV-180_00 | Email ref: 19-12-2024",
    periodFrom: "2026-01-01",
    periodTo: "2026-01-22"
  });

  const [bank, setBank] = useState({
    accountName: "Roberts Design Services Pty Ltd",
    bsb: "062-123",
    accountNo: "1234 5678",
    bankName: "Commonwealth Bank of Australia",
    accountType: "Business Account"
  });

  const [items, setItems] = useState<InvoiceItem[]>([
    { id: 1, description: "20% Modelling WL01 wall lining in the reception area (AUD 660.00 x 20%)", amount: 132.00 },
    { id: 2, description: "20% WL01 wall linings on Level 2 (AUD 1,320.00 x 20%)", amount: 264.00 },
    { id: 3, description: "20% Elevation shop drawing for WL01 wall linings on Level 2 (AUD 1,000.00 x 20%)", amount: 200.00 }
  ]);

  // New state for multi-select deletion
  const [selectedItems, setSelectedItems] = useState<number[]>([]);

  // --- LOGIC ---
  const subtotal = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const gst = subtotal * 0.1;
  const total = subtotal + gst;

  const handleBulkDelete = () => {
    setItems(items.filter(item => !selectedItems.includes(item.id)));
    setSelectedItems([]);
  };

  const toggleSelect = (id: number) => {
    setSelectedItems(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // --- STYLES ---
  const inputClass = "w-full px-3 py-2 bg-white border border-slate-300 rounded text-sm focus:ring-1 focus:ring-slate-400 outline-none";
  const labelClass = "block text-sm font-semibold text-slate-700 mb-1";
  const detailLabel = "text-xs font-bold text-slate-400 uppercase tracking-tight";
  const detailValue = "text-sm font-medium text-slate-900 mt-1";
  const editBtn = "mt-4 flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors";

  return (
    <div className="min-h-screen w-full p-8  bg-white">
      <div className="max-w-6xl mx-auto">
        
        {/* TOP SECTION: NON-EDITABLE PROJECT IDENTITY */}
        <div className="mb-12 border-b-2 border-slate-100 pb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                <Briefcase size={14} /> Project Details
              </p>
              <h1 className="text-base font-bold text-slate-900 uppercase">{meta.projectName}</h1>
            </div>
            <div className="md:text-right">
              <p className="text-slate-400 text-xs font-bold uppercase">Project Identifier</p>
              <p className="text-base font-mono font-bold text-slate-700">{meta.projectId}</p>
            </div>
          </div>
        </div>

        <div className="space-y-16">
          
          {/* 01. PARTY INFORMATION */}
          <section>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="border border-slate-100 p-6 rounded-lg">
                <p className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-widest">From (Sender)</p>
                {!editSender ? (
                  <div className="space-y-4 relative">
                    <button className="absolute -top-8 right-0 p-2 bg-slate-900 text-white rounded-md text-xs font-bold hover:bg-slate-700 flex items-center gap-2" onClick={() => setEditSender(true)} ><Edit3 size={14}/> Edit Sender Info</button>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2"><p className={detailLabel}>Company</p><p className={detailValue}>{sender.company}</p></div>
                        <div><p className={detailLabel}>ABN</p><p className={detailValue}>{sender.abn}</p></div>
                        <div><p className={detailLabel}>ACN</p><p className={detailValue}>{sender.acn}</p></div>
                        <div><p className={detailLabel}>Phone</p><p className={detailValue}>{sender.phone}</p></div>
                        <div><p className={detailLabel}>Email</p><p className={detailValue}>{sender.email}</p></div>
                    </div>
                    
                  </div>
                ) : (
                  <div className="space-y-3 relative">
                     <button onClick={() => setEditSender(false)} className="absolute -top-8 right-0 p-2 bg-slate-900 text-white rounded-md text-xs font-bold hover:bg-slate-700 flex items-center gap-2" ><Check size={14}/> Save Changes</button>
                    <div><label className={labelClass}>Company</label><input className={inputClass} value={sender.company} onChange={e => setSender({...sender, company: e.target.value})} /></div>
                    <div className="grid grid-cols-2 gap-3">
                        <div><label className={labelClass}>ABN</label><input className={inputClass} value={sender.abn} onChange={e => setSender({...sender, abn: e.target.value})} /></div>
                        <div><label className={labelClass}>ACN</label><input className={inputClass} value={sender.acn} onChange={e => setSender({...sender, acn: e.target.value})} /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div><label className={labelClass}>Phone</label><input className={inputClass} value={sender.phone} onChange={e => setSender({...sender, phone: e.target.value})} /></div>
                        <div><label className={labelClass}>Email</label><input className={inputClass} value={sender.email} onChange={e => setSender({...sender, email: e.target.value})} /></div>
                    </div>
                   
                  </div>
                )}
              </div>

              <div className="border border-slate-100 p-6 rounded-lg">
                <p className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-widest">To (Client)</p>
                <div className="space-y-4">
                  <div><p className={detailLabel}>Company</p><p className={detailValue}>{client.company}</p></div>
                  <div><p className={detailLabel}>Address</p><p className={detailValue}>{client.address}</p></div>
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div><p className={detailLabel}>Contact Person</p><p className={detailValue}>{client.contactPerson}</p></div>
                    <div><p className={detailLabel}>Client Email</p><p className={detailValue}>{client.email}</p></div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 02. INVOICE DETAILS */}
          <section>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div><label className={labelClass}>Invoice No</label><input className={inputClass} value={meta.invoiceNo} onChange={e => setMeta({...meta, invoiceNo: e.target.value})} /></div>
                <div><label className={labelClass}>Issue Date</label><input type="date" className={inputClass} value={meta.date} onChange={e => setMeta({...meta, date: e.target.value})} /></div>
                <div><label className={labelClass}>Due Date</label><input type="date" className={inputClass} value={meta.dueDate} onChange={e => setMeta({...meta, dueDate: e.target.value})} /></div>
                <div><label className={labelClass}>Progress Payment #</label><input className={inputClass} value={meta.progressPaymentNo} onChange={e => setMeta({...meta, progressPaymentNo: e.target.value})} /></div>
                
                <div><label className={labelClass}>Period From</label><input type="date" className={inputClass} value={meta.periodFrom} onChange={e => setMeta({...meta, periodFrom: e.target.value})} /></div>
                <div><label className={labelClass}>Period To</label><input type="date" className={inputClass} value={meta.periodTo} onChange={e => setMeta({...meta, periodTo: e.target.value})} /></div>
                <div className="md:col-span-2"><label className={labelClass}>Reference Note</label><input className={inputClass} value={meta.referenceNote} onChange={e => setMeta({...meta, referenceNote: e.target.value})} placeholder="Email reference or PO number" /></div>
            </div>
          </section>

          {/* 03. SERVICE ITEMS (UPDATED WITH MULTI-LINE AND CHECKBOXES) */}
          <section>
            <div className="flex justify-between items-end mb-6">
              <div>
                {selectedItems.length > 0 && (
                  <button 
                    onClick={handleBulkDelete}
                    className="px-3 py-2 bg-red-50 text-red-600 rounded-md text-xs font-bold hover:bg-red-100 flex items-center gap-2 transition-colors"
                  >
                    <Trash2 size={14} /> Delete Selected ({selectedItems.length})
                  </button>
                )}
              </div>
              <button 
                onClick={() => setItems([...items, { id: Date.now(), description: "", amount: 0 }])}
                className="px-4 py-2 bg-slate-900 text-white rounded-md text-xs font-bold hover:bg-slate-700 flex items-center gap-2"
              >
                <Plus size={14} /> Add Line Item
              </button>
            </div>

            <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
                <div className="grid grid-cols-12 bg-slate-50 p-3 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                    <div className="col-span-1 flex justify-center items-center">
                        <input 
                          type="checkbox" 
                          className="rounded border-slate-300"
                          checked={items.length > 0 && selectedItems.length === items.length}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedItems(items.map(i => i.id));
                            else setSelectedItems([]);
                          }}
                        />
                    </div>
                    <div className="col-span-8 px-2">Description</div>
                    <div className="col-span-3 text-right px-4">Amount (AUD)</div>
                </div>
                
                <div className="divide-y divide-slate-100">
                    {items.map((item, index) => (
                        <div key={item.id} className={`grid grid-cols-12 gap-2 p-3 items-start transition-colors ${selectedItems.includes(item.id) ? 'bg-blue-50/50' : 'hover:bg-slate-50'}`}>
                            <div className="col-span-1 flex justify-center pt-2">
                                <input 
                                  type="checkbox" 
                                  className="rounded border-slate-300 accent-slate-900"
                                  checked={selectedItems.includes(item.id)}
                                  onChange={() => toggleSelect(item.id)}
                                />
                            </div>
                            <div className="col-span-8">
                                <textarea 
                                    rows={1}
                                    className="w-full px-2 py-1.5 bg-transparent border-transparent focus:bg-white focus:border-slate-300 rounded text-sm outline-none resize-none overflow-hidden" 
                                    value={item.description}
                                    placeholder="Service description..."
                                    onInput={(e) => {
                                      const target = e.target as HTMLTextAreaElement;
                                      target.style.height = 'auto';
                                      target.style.height = target.scrollHeight + 'px';
                                    }}
                                    onChange={(e) => {
                                        const newItems = [...items];
                                        newItems[index].description = e.target.value;
                                        setItems(newItems);
                                    }}
                                />
                            </div>
                            <div className="col-span-3">
                                <input 
                                    type="number"
                                    className="w-full px-2 py-1.5 bg-transparent border-transparent focus:bg-white focus:border-slate-300 rounded text-sm text-right font-mono outline-none pt-2"
                                    value={item.amount}
                                    onChange={(e) => {
                                        const newItems = [...items];
                                        newItems[index].amount = parseFloat(e.target.value) || 0;
                                        setItems(newItems);
                                    }}
                                />
                            </div>
                        </div>
                    ))}
                    {items.length === 0 && (
                      <div className="p-12 text-center text-slate-400 text-sm">
                        No items added. Click "Add Line Item" to start.
                      </div>
                    )}
                </div>

                <div className="bg-white border-t-2 border-slate-100 p-6">
                    <div className="flex flex-col items-end space-y-2">
                        <div className="flex justify-between w-full md:w-64 text-sm">
                            <span className="text-slate-500 font-medium">Subtotal</span>
                            <span className="font-bold font-mono">${subtotal.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                        </div>
                        <div className="flex justify-between w-full md:w-64 text-sm">
                            <span className="text-slate-500 font-medium">GST (10%)</span>
                            <span className="font-bold font-mono">${gst.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                        </div>
                        <div className="flex justify-between w-full md:w-64 font-semibold border-t border-slate-100 pt-3 mt-2">
                            <span>TOTAL DUE</span>
                            <span className="text-slate-900 font-mono">${total.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                        </div>
                    </div>
                </div>
            </div>
          </section>

          {/* 04. BANKING INFORMATION */}
          <section>
            <div className="p-6 border border-slate-200 rounded-lg bg-white">
                <p className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-widest">Payment Information</p>
              {!editBank ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div><p className={detailLabel}>Account Name</p><p className={detailValue}>{bank.accountName}</p></div>
                    <div><p className={detailLabel}>BSB / Account</p><p className={detailValue}>{bank.bsb} / {bank.accountNo}</p></div>
                    <div><p className={detailLabel}>Bank Name</p><p className={detailValue}>{bank.bankName}</p></div>
                    <div><p className={detailLabel}>Account Type</p><p className={detailValue}>{bank.accountType}</p></div>
                  </div>
                  <button onClick={() => setEditBank(true)} className={editBtn}><Edit3 size={14}/> Edit Bank Details</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2"><label className={labelClass}>Account Name</label><input className={inputClass} value={bank.accountName} onChange={e => setBank({...bank, accountName: e.target.value})} /></div>
                  <div><label className={labelClass}>Account Type</label><input className={inputClass} value={bank.accountType} onChange={e => setBank({...bank, accountType: e.target.value})} /></div>
                  <div><label className={labelClass}>BSB</label><input className={inputClass} value={bank.bsb} onChange={e => setBank({...bank, bsb: e.target.value})} /></div>
                  <div><label className={labelClass}>Account No</label><input className={inputClass} value={bank.accountNo} onChange={e => setBank({...bank, accountNo: e.target.value})} /></div>
                  <div><label className={labelClass}>Bank Name</label><input className={inputClass} value={bank.bankName} onChange={e => setBank({...bank, bankName: e.target.value})} /></div>
                  <button onClick={() => setEditBank(false)} className="col-span-full text-xs font-bold text-green-600 mt-2 flex items-center gap-1"><Check size={14}/> Save Bank Details</button>
                </div>
              )}
            </div>
          </section>

          {/* FINAL ACTIONS */}
          <div className="pt-12 mt-12 border-t border-slate-200 flex justify-end gap-4">
            <button 
              onClick={() => navigate('/invoices')} 
              className="px-6 py-3 rounded-md text-slate-500 font-bold text-sm hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all"
            >
              Discard Changes
            </button>
            <button 
              className="px-10 py-3 rounded-md bg-slate-900 text-white font-bold text-sm hover:bg-black flex items-center gap-3 shadow-md transition-all transform hover:-translate-y-1"
            >
              <Save size={18} /> Review & Generate Invoice
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AusInvoice;
