import { useState } from "react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
    Camera,
    Eye,
    EyeOff,
} from "lucide-react"
import { UserActivity } from "@/components/common/UserActivity"

export default function ProfilePage() {
    const [activeTab, setActiveTab] = useState<"about" | "activity">("about")
    const [showAadhaar, setShowAadhaar] = useState(false)
    const [showDOB, setShowDOB] = useState(false)
    const [showMarital, setShowMarital] = useState(false)
    const [showPersonalEmail, setShowPersonalEmail] = useState(false)

    const employee = {
        name: "ARJUN K V",
        role: "IT Manager",
        department: "Operations",
        employeeId: "#RDS 0120",
        avatar: "https://i.pravatar.cc/200?img=21",
        bio: "Experienced IT Manager specializing in cross-border infrastructure and design projects across India and the UAE region.",
        skills: ["Project Management", "Financial Analysis", "Client Relations", "Risk Mitigation", "Scope Planning"],

        // Employee Information
        title: "-",
        nickName: "-",
        gender: "Male",
        fullName: "ARJUN K V",
        loginUsername: "-",
        mobile: "-",
        email: "itengineer@rdsind.co",
        extension: "8921080769",

        // Personal Information
        dob: { masked: "XX XXX 1996", real: "15 Mar 1996" },
        birthday: "19 Mar",
        bloodGroup: "-",
        fatherName: "Madhusoodanan k v",
        maritalStatus: { masked: "XXXXXX", real: "Single" },
        marriageDate: "-",
        spouseName: "-",
        nationality: "Indian",
        residentialStatus: "-",
        placeOfBirth: "-",
        countryOfOrigin: "India",
        religion: "-",
        internationalEmployee: "No",
        physicallyChallenged: "No",
        isDirector: "No",
        personalEmail: { masked: "aXXXXXXXXX@gmail.com", real: "arjun113kv@gmail.com" },
        height: "-",
        weight: "-",
        identificationMark: "-",
        hobby: "-",
        caste: "-",

        // Current Position
        location: "Kannur",
        designation: "IT Manager",
        reportingTo: "PRASAD M G (RDS 0082)",
        shift: "General Shift",

        // Employee Identity
        aadhaar: { masked: "7***********", real: "712345678901" },
        pan: "DODPA2932D",
        bankAccount: "16500100080473",
        ifscCode: "FDRL0001650",

        // Address - Present
        presentAddress: {
            name: "-",
            address: "Chirammal House,,Kayaral PO,Mayyil",
            city: "Kannur",
            state: "Kerala",
            country: "India",
            pincode: "670502",
            phone1: "9744980849",
            phone2: "-",
            ext: "-",
            fax: "-",
            mobileNo: "-",
            email: "-",
        },

        // Address - Permanent
        permanentAddress: {
            name: "Arjun KV",
            address: "Chirammal House,,Kayaral PO,Mayyil",
            city: "Kannur",
            state: "Kerala",
            country: "India",
            pincode: "670602",
            phone1: "9744980849",
            phone2: "9744980849",
            ext: "-",
            fax: "-",
            mobileNo: "9744980849",
            email: "Arjun113kv@gmail.com",
        },

        // Address - Contact
        contactAddress: {
            name: "-",
            address: "-",
            city: "-",
            state: "-",
            country: "-",
            pincode: "-",
            phone1: "-",
            phone2: "-",
            ext: "-",
            fax: "-",
            mobileNo: "-",
            email: "-",
        },
    }

    // Reusable section header
    const SectionHeader = ({ title }: { title: string }) => (
        <div className="flex items-center gap-2 mb-4">
            <div className="w-0.5 h-4 bg-slate-800 rounded-full" />
            <h3 className="text-xs font-bold text-slate-800 tracking-wide">{title}</h3>
        </div>
    )

    // Reusable info item
    const InfoItem = ({ label, value, maskedValue, realValue, show, onToggle }: { label: string; value?: string; maskedValue?: string; realValue?: string; show?: boolean; onToggle?: () => void }) => (
        <div className="space-y-0.5">
            <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{label}</p>
            <div className="flex items-center gap-1.5">
                <p className="text-sm text-slate-700">{maskedValue ? (show ? realValue : maskedValue) : value}</p>
                {maskedValue && onToggle && (
                    <button onClick={onToggle} className="text-slate-400 hover:text-slate-600 transition-colors">
                        {show ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    </button>
                )}
            </div>
        </div>
    )

    // Reusable address section
    const AddressSection = ({ title, addr }: { title: string; addr: typeof employee.presentAddress }) => (
        <div className="mb-6">
            <SectionHeader title={title} />
            <div className="grid grid-cols-4 gap-x-6 gap-y-3">
                <InfoItem label="Name" value={addr.name} />
                <InfoItem label="Address" value={addr.address} />
                <InfoItem label="City" value={addr.city} />
                <InfoItem label="State" value={addr.state} />
                <InfoItem label="Country" value={addr.country} />
                <InfoItem label="Pincode" value={addr.pincode} />
                <InfoItem label="Phone1" value={addr.phone1} />
                <InfoItem label="Phone2" value={addr.phone2} />
                <InfoItem label="Ext" value={addr.ext} />
                <InfoItem label="Fax" value={addr.fax} />
                <InfoItem label="Mobile no" value={addr.mobileNo} />
                <InfoItem label="Email" value={addr.email} />
            </div>
        </div>
    )

    return (
        <SidebarInset>
            {/* Header */}
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <h1 className="text-base font-semibold">Account</h1>
                </div>
            </header>

            <main className="flex-1 bg-white">
                {/* Profile Banner */}
                <div className="h-32 bg-gradient-to-r from-slate-200/60 via-slate-100/60 to-slate-200/60 relative">
                </div>

                <div className="max-w-7xl mx-auto px-6 -mt-18 pb-12">
                    {/* Avatar + Name Row */}
                    <div className="flex items-end gap-6 mb-8">
                        <div className="relative group">
                            <img
                                src={employee.avatar}
                                alt={employee.name}
                                className="h-40 w-40 rounded-md border-4 border-white shadow-md object-cover bg-slate-100"
                            />
                            <button className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                <Camera className="h-5 w-5 text-white" />
                            </button>
                        </div>
                        <div className="pb-1 pt-18 flex-1">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{employee.name}</h2>
                                    <p className="text-sm text-slate-500 font-medium">{employee.role} · {employee.department}</p>
                                    <p className="text-xs text-slate-400 mt-0.5">{employee.employeeId}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex gap-6 border-b border-slate-100 mb-8">
                        <button
                            onClick={() => setActiveTab("about")}
                            className={`pb-2.5 text-xs font-bold tracking-wide transition-colors ${activeTab === "about"
                                ? "text-slate-900 border-b-2 border-slate-900"
                                : "text-slate-400 hover:text-slate-600"
                                }`}
                        >
                            ABOUT
                        </button>
                        <button
                            onClick={() => setActiveTab("activity")}
                            className={`pb-2.5 text-xs font-bold tracking-wide transition-colors ${activeTab === "activity"
                                ? "text-slate-900 border-b-2 border-slate-900"
                                : "text-slate-400 hover:text-slate-600"
                                }`}
                        >
                            ACTIVITY
                        </button>
                    </div>

                    {activeTab === "about" && (
                        <div className="space-y-8">

                            {/* Employee Information */}
                            <div>
                                <SectionHeader title="Employee Information" />
                                <div className="grid grid-cols-4 gap-x-6 gap-y-4">
                                    <InfoItem label="Title" value={employee.title} />
                                    <InfoItem label="Nick Name" value={employee.nickName} />
                                    <InfoItem label="Gender" value={employee.gender} />
                                    <InfoItem label="Name" value={employee.fullName} />
                                    <InfoItem label="Employee Login Username" value={employee.loginUsername} />
                                    <InfoItem label="Mobile" value={employee.mobile} />
                                    <InfoItem label="Email" value={employee.email} />
                                    <InfoItem label="Extension" value={employee.extension} />
                                </div>
                            </div>

                            <Separator />

                            {/* Personal Information */}
                            <div>
                                <SectionHeader title="Personal Information" />
                                <div className="grid grid-cols-4 gap-x-6 gap-y-4">
                                    <InfoItem label="DOB" maskedValue={employee.dob.masked} realValue={employee.dob.real} show={showDOB} onToggle={() => setShowDOB(!showDOB)} />
                                    <InfoItem label="Birthday" value={employee.birthday} />
                                    <InfoItem label="Blood Group" value={employee.bloodGroup} />
                                    <InfoItem label="Father's Name" value={employee.fatherName} />
                                    <InfoItem label="Marital Status" maskedValue={employee.maritalStatus.masked} realValue={employee.maritalStatus.real} show={showMarital} onToggle={() => setShowMarital(!showMarital)} />
                                    <InfoItem label="Marriage Date" value={employee.marriageDate} />
                                    <InfoItem label="Spouse Name" value={employee.spouseName} />
                                    <InfoItem label="Nationality" value={employee.nationality} />
                                    <InfoItem label="Residential Status" value={employee.residentialStatus} />
                                    <InfoItem label="Place Of Birth" value={employee.placeOfBirth} />
                                    <InfoItem label="Country Of Origin" value={employee.countryOfOrigin} />
                                    <InfoItem label="Religion" value={employee.religion} />
                                    <InfoItem label="International Employee" value={employee.internationalEmployee} />
                                    <InfoItem label="Physically Challenged" value={employee.physicallyChallenged} />
                                    <InfoItem label="Is Director" value={employee.isDirector} />
                                    <InfoItem label="Personal Email" maskedValue={employee.personalEmail.masked} realValue={employee.personalEmail.real} show={showPersonalEmail} onToggle={() => setShowPersonalEmail(!showPersonalEmail)} />
                                    <InfoItem label="Height" value={employee.height} />
                                    <InfoItem label="Weight" value={employee.weight} />
                                    <InfoItem label="Identification Mark" value={employee.identificationMark} />
                                    <InfoItem label="Hobby" value={employee.hobby} />
                                    <InfoItem label="Caste" value={employee.caste} />
                                </div>
                            </div>

                            <Separator />

                            {/* Current Position */}
                            <div>
                                <SectionHeader title="Current Position" />
                                <div className="grid grid-cols-4 gap-x-6 gap-y-4">
                                    <InfoItem label="Location" value={employee.location} />
                                    <InfoItem label="Designation" value={employee.designation} />
                                    <InfoItem label="Reporting To" value={employee.reportingTo} />
                                    <InfoItem label="Shift" value={employee.shift} />
                                </div>
                            </div>

                            <Separator />

                            {/* Employee Identity */}
                            <div>
                                <div className="flex items-center mb-4">
                                    <h3 className="text-xs font-bold text-slate-800 tracking-wide">Employee Identity</h3>
                                </div>

                                {/* AADHAAR */}
                                <div className="mb-4">
                                    <SectionHeader title="AADHAAR" />
                                    <div className="flex items-center gap-1.5">
                                        <p className="text-sm text-slate-700">{showAadhaar ? employee.aadhaar.real : employee.aadhaar.masked}</p>
                                        <button onClick={() => setShowAadhaar(!showAadhaar)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                            {showAadhaar ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                                        </button>
                                    </div>
                                </div>

                                <Separator className="my-4" />

                                {/* Permanent Account Number */}
                                <div className="mb-4">
                                    <SectionHeader title="Permanent Account Number" />
                                    <p className="text-sm text-slate-700">{employee.pan}</p>
                                </div>

                                <Separator className="my-4" />

                                {/* Bank Details */}
                                <div>
                                    <SectionHeader title="Bank Details for Identification" />
                                    <div className="grid grid-cols-3 gap-x-6 gap-y-3">
                                        <InfoItem label="Account Number" value={employee.bankAccount} />
                                        <InfoItem label="IFSC Code" value={employee.ifscCode} />
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            {/* Education */}
                            <div>
                                <h3 className="text-xs font-bold text-slate-800 tracking-wide">Education</h3>
                            </div>

                            <Separator />

                            {/* Course Details */}
                            <div>
                                <h3 className="text-xs font-bold text-slate-800 tracking-wide">Course Details</h3>
                            </div>

                            <Separator />

                            {/* Address */}
                            <div>
                                <h3 className="text-xs font-bold text-slate-800 tracking-wide mb-6">Address</h3>
                                <AddressSection title="Present" addr={employee.presentAddress} />
                                <Separator className="my-5" />
                                <AddressSection title="Permanent" addr={employee.permanentAddress} />
                                <Separator className="my-5" />
                                <AddressSection title="Contact" addr={employee.contactAddress} />
                            </div>

                            <Separator />

                            {/* Emergency Contact */}
                            <div>
                                <SectionHeader title="Emergency Contact" />
                            </div>

                            <Separator />

                            {/* Background Check */}
                            <div>
                                <SectionHeader title="Background Check" />
                                <div className="grid grid-cols-4 gap-x-6 gap-y-4">
                                    <InfoItem label="Verification Status" value="-" />
                                    <InfoItem label="Verification Completed on" value="-" />
                                    <InfoItem label="Agency Name" value="-" />
                                    <InfoItem label="Remarks" value="-" />
                                </div>
                            </div>

                            <Separator />

                            {/* Remarks */}
                            <div>
                                <SectionHeader title="Remarks" />
                                <p className="text-sm text-slate-500">-</p>
                            </div>
                        </div>
                    )}

                    {activeTab === "activity" && (
                        <div className="py-8 w-full">
                            <UserActivity variant="plain" paginate={true} itemsPerPage={2} />
                        </div>
                    )}
                </div>
            </main>
        </SidebarInset>
    )
}
