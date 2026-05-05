
// @ts-ignore
import Logo from "@/assets/images/RDSLogo.png";
import RdsToRdsCalculationTable from "./RdsToRdsCalculationTable";


interface RdsToRdsInvoicePreviewProps {
    data?: any;
    companyDetail?: any;
}

const RdsToRdsInvoicePreview = ({ data, companyDetail: cd }: RdsToRdsInvoicePreviewProps) => {
    // --- MAPPED DATA ---
    const sender = data?.company;
    const senderAddress = [
        sender?.addressline1,
        sender?.addressline2,
        `${sender?.city || ''}${sender?.city && sender?.state ? ', ' : ''}${sender?.state || ''}`,
        `${sender?.country || ''}${sender?.country && sender?.pincode ? ' ' : ''}${sender?.pincode || ''}`
    ].filter(Boolean).join('\n');

    const senderDetails = {
        companyName: sender?.name || "N/A",
        address: senderAddress || "N/A",
        phone: `Telephone: ${sender?.phone || "N/A"}`,
        email: `Email: ${sender?.email || "N/A"}`,
        taxInfo: `CIN: ${sender?.registrationNumber || "N/A"}  GSTIN: ${sender?.taxNumber || "N/A"}`
    };

    const firstIndianInv = data?.indianInvoices?.[0];
    const client = firstIndianInv?.customer || data?.client;
    const clientAddress = [
        client?.addressLine1,
        client?.addressLine2,
        `${client?.city || ''}${client?.city && client?.state ? ', ' : ''}${client?.state || ''}`,
        `${client?.pincode || ''}`
    ].filter(Boolean).join('\n');

    const clientDetails = {
        name: client?.orgName || client?.name || "N/A",
        address: clientAddress || "N/A",
        phone: client?.phone ? `Tel: ${client.phone}` : "",
        taxInfo: client?.taxInfo || ""
    };

    const invoiceMeta = {
        invoiceNo: data?.invoiceNo || data?.id || "N/A",
        date: data?.issuedDate?.split('T')[0] || "N/A",
        dueDate: data?.dueDate?.split('T')[0] || "N/A",
        period: data?.period || (firstIndianInv?.invoicePeriod || "N/A"),
        ref: data?.reference || "",
        projectName: data?.projectName || (firstIndianInv?.project?.projectTitle || "N/A")
    };

    // Bank Detail Logic: Prefer cd (companyDetail) primary bank
    const bd = cd ? (Array.isArray(cd.banks) ? (cd.banks.find((b: any) => b.isPrimary) ?? cd.banks[0]) : null) : null;
    const bank = bd || data?.bank;

    const bankDetails = {
        name: bank?.accountName || bank?.name || "N/A",
        account: bank?.accountNumber ? `A/c ${bank.accountNumber}` : "N/A",
        bank: bank?.bankName || bank?.bank || "N/A",
        location: bank?.branch || bank?.location || "N/A",
        ifsc: `IFSC: ${bank?.ifscCode || bank?.ifsc || "N/A"}${bank?.micrCode || bank?.micr ? `  MICR ${bank.micrCode || bank.micr}` : ""}`,
        swift: bank?.swiftCode || bank?.swift ? `Swift Code: ${bank.swiftCode || bank.swift}` : ""
    };

    const totalAmount = data?.totalAmount || data?.amount || 0;

    return (
        <>
            {/* A4 PAPER SHEET */}
            <div className="bg-white w-[210mm] min-h-[297mm] p-12 shadow-2xl print:shadow-none text-sm leading-snug text-black border border-gray-300 print:border-none mx-auto my-10">

                {/* HEADER */}
                <div className="flex justify-between items-start mb-6">
                    <div className="w-1/2 space-y-0.5">
                        <div className="font-bold text-base">{senderDetails.companyName}</div>
                        <div className="text-xs">
                            <div className="whitespace-pre-line">{senderDetails.address}</div>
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
                            <span className="block mb-1 text-xs text-gray-500">To:</span>
                            <div className="font-bold">{clientDetails.name}</div>
                            <div className="whitespace-pre-line text-xs mt-1">{clientDetails.address}</div>
                            {clientDetails.phone && <div className="text-xs">{clientDetails.phone}</div>}
                            {clientDetails.taxInfo && <div className="mt-1 text-xs">{clientDetails.taxInfo}</div>}
                        </div>

                        <div className="w-1/2 p-3 grid grid-cols-[110px_1fr] gap-x-2 gap-y-1.5 content-start text-xs">
                            <span className="text-gray-500">Invoice Date :</span><span className="text-right font-medium">{invoiceMeta.date}</span>
                            <span className="text-gray-500">Invoice Due date :</span><span className="text-right font-medium">{invoiceMeta.dueDate}</span>
                            <span className="text-gray-500">Invoice Period :</span><span className="text-right font-medium">{invoiceMeta.period}</span>
                            <div className="h-4 col-span-2"></div>
                            <span className="font-bold">Invoice No:</span><span className="text-right font-bold text-sm">{invoiceMeta.invoiceNo}</span>
                        </div>
                    </div>

                    {/* ROW 2: PROJECT */}
                    <div className="flex border-b border-black font-bold bg-gray-50/50">
                        <div className="w-full p-2 text-xs uppercase tracking-wider">Project Name: {invoiceMeta.projectName}</div>
                    </div>

                    {/* ROW 3: HEADERS */}
                    <div className="flex border-b border-black font-bold bg-gray-100">
                        <div className="w-[80%] border-r border-black p-2 text-center text-xs uppercase">Description</div>
                        <div className="w-[20%] p-2 text-right text-xs uppercase">Amount (RDS IND)</div>
                    </div>

                    {/* ROW 4: CONTENT */}
                    <div className="flex min-h-60">
                        <div className="w-[80%] border-r border-black p-3">
                            <div className="mb-4 text-xs whitespace-pre-line">
                                {data?.notes}
                            </div>
                            <div className="text-[10px] italic text-gray-400 font-medium">(Detailed break-up provided in attached calculation sheet)</div>
                        </div>
                        <div className="w-[20%] p-3 text-right font-bold text-sm">
                            {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                    </div>

                    {/* ROW 5: TOTAL */}
                    <div className="flex border-t border-black bg-gray-50 font-bold">
                        <div className="w-[80%] border-r border-black p-2 text-right text-xs uppercase">Total</div>
                        <div className="w-[20%] p-2 text-right text-sm">
                            {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                    </div>
                </div>

                {/* FOOTER */}
                <div className="mt-8">
                    <div className="flex justify-between items-end">
                        <div className="text-[10px] font-bold leading-relaxed w-1/2">
                            <p className="mb-1 underline text-gray-500">BANK DETAILS:</p>
                            <p className="text-xs">{bankDetails.name}</p>
                            <p>{bankDetails.account}</p>
                            <p>{bankDetails.bank}</p>
                            <p>{bankDetails.location}</p>
                            <p>{bankDetails.ifsc}</p>
                            {bankDetails.swift && <p>{bankDetails.swift}</p>}
                        </div>

                        <div className="text-[10px] italic font-bold border-t border-black pt-2 w-48 text-center text-gray-600">
                            Authorized Signatory
                            <p className="font-normal text-[9px] mt-1 text-gray-400">(Electronically Generated)</p>
                        </div>
                    </div>
                </div>
            </div>
            <RdsToRdsCalculationTable initialInvoices={data?.indianInvoices} />
        </>
    );
};

export default RdsToRdsInvoicePreview;
