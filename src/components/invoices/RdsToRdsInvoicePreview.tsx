
// @ts-ignore
import Logo from "@/assets/images/RDSLogo.png";
import RdsToRdsCalculationTable from "./RdsToRdsCalculationTable";

const RdsToRdsInvoicePreview = () => {
    // --- STATIC DATA ---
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
        invoiceNo: "RDS-RDS-INT-0588",
        date: "2026-01-10",
        dueDate: "2026-02-09",
        period: "21-11-2025 to 31-12-2025",
        ref: "",
        projectName: "Inter-company Transfer"
    };

    const clientDetails = {
        name: "Roberts Design Services Pty Ltd",
        address: "1 Quist Pde, Cranbourne West. Vic 3977, Australia",
        phone: "Tel: +61411 579 721",
        taxInfo: "ABN : 12 664 415 749, ACN : 664 415 749"
    };

    const bankDetails = {
        name: "Roberts Design Services Private Ltd",
        account: "A/c 16500200001858",
        bank: "Federal Bank Koratty Branch",
        location: "Thrissur District Kerala",
        ifsc: "IFSC: FDRL0001650  MICR 680049022",
        swift: "Swift Code: FDRLINBBIBD"
    };

    // Mock total based on the attached image data (approx 95,644.00)
    const totalAmount = 95644.00;

    return (
        <>
            {/* A4 PAPER SHEET */}
            <div className="bg-white w-[210mm] min-h-[297mm] p-12 shadow-2xl print:shadow-none text-sm leading-snug text-black border border-gray-300 print:border-none mx-auto my-10">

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
                            <div className="mt-1 text-xs">{clientDetails.taxInfo}</div>
                        </div>

                        <div className="w-1/2 p-3 grid grid-cols-[110px_1fr] gap-x-2 gap-y-1 content-start">
                            <span>Invoice Date :</span><span className="text-right">{invoiceMeta.date}</span>
                            <span>Invoice Due date :</span><span className="text-right">{invoiceMeta.dueDate}</span>
                            <span>Invoice Period :</span><span className="text-right">{invoiceMeta.period}</span>
                            <div className="h-4 col-span-2"></div>
                            <span className="font-bold">Invoice No:</span><span className="text-right font-bold">{invoiceMeta.invoiceNo}</span>
                        </div>
                    </div>

                    {/* ROW 2: PROJECT */}
                    <div className="flex border-b border-black font-bold bg-gray-50">
                        <div className="w-full p-2">Project Name: {invoiceMeta.projectName}</div>
                    </div>

                    {/* ROW 3: HEADERS */}
                    <div className="flex border-b border-black font-bold bg-gray-100">
                        <div className="w-[80%] border-r border-black p-2 text-center">Description</div>
                        <div className="w-[20%] p-2 text-right">Amount (RDS IND)</div>
                    </div>

                    {/* ROW 4: CONTENT */}
                    <div className="flex min-h-60">
                        <div className="w-[80%] border-r border-black p-3">
                            <div className="mb-4">Inter-company transfer for claims received from Kapitol not received from RDS AUS.</div>
                            <div className="text-xs italic text-gray-500">(Detailed break-up provided in attached calculation sheet)</div>
                        </div>
                        <div className="w-[20%] p-3 text-right">
                            {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                    </div>

                    {/* ROW 5: TOTAL */}
                    <div className="flex border-t border-black bg-gray-50 font-bold">
                        <div className="w-[80%] border-r border-black p-2 text-right">Total</div>
                        <div className="w-[20%] p-2 text-right">
                            {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                    </div>
                </div>

                {/* FOOTER */}
                <div className="mt-8">
                    <div className="flex justify-between items-end">
                        <div className="text-[11px] font-bold leading-relaxed w-1/2">
                            <p className="mb-1 underline">BANK DETAILS:</p>
                            <p>{bankDetails.name}</p>
                            <p>{bankDetails.account}</p>
                            <p>{bankDetails.bank}</p>
                            <p>{bankDetails.location}</p>
                            <p>{bankDetails.ifsc}</p>
                            <p>{bankDetails.swift}</p>
                        </div>

                        <div className="text-xs italic font-bold border-t border-black pt-2 w-48 text-center">
                            Authorized Signatory
                            <p className="font-normal text-[10px] mt-1">(Electronically Generated)</p>
                        </div>
                    </div>
                </div>

                {/* <div className="mt-12 text-center">
                    <p className="text-xl font-bold tracking-wider opacity-20">SYSTEM GENERATED INVOICE</p>
                </div> */}
            </div>
            <RdsToRdsCalculationTable />
        </>
    );
};

export default RdsToRdsInvoicePreview;
