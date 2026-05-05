import { useEffect, useState } from "react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
    Camera,
    PenTool,
    MoreHorizontal,
    Upload,
    Loader2,
    Trash2,
    Eye,
    EyeOff,
    Check,
} from "lucide-react"
import { UserActivity } from "@/components/common/UserActivity"
import { LogoCropperModal } from "@/components/companies/LogoCropperModal"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchEmployeeDetail, editEmployee, removeEmployeeFile } from "@/store/slices/employeeslice"
import { fetchCurrentUser, updateAuthUser } from "@/store/slices/authSlice"
import profileMan from "@/assets/placeholderProfiles/profileMan.jpg"
import profileWomen from "@/assets/placeholderProfiles/profileWomen.jpg"
import profileOther from "@/assets/placeholderProfiles/profileOther.jpg"
import { PhoneInput } from "@/components/common/PhoneInput"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { toast } from "sonner"
import { api } from "@/services/EventService"

const passwordRules = [
    { label: 'Minimum 6 characters', test: (v: string) => v.length >= 6 },
    { label: 'At least one uppercase letter (A-Z)', test: (v: string) => /[A-Z]/.test(v) },
    { label: 'At least one lowercase letter (a-z)', test: (v: string) => /[a-z]/.test(v) },
    { label: 'At least one number (0-9)', test: (v: string) => /[0-9]/.test(v) },
    { label: 'At least one special character (!@#...)', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
]

export default function ProfilePage() {
    const dispatch = useAppDispatch()
    const { employeeDetail, loading } = useAppSelector((state) => state.employee)
    const [activeTab, setActiveTab] = useState<"about" | "activity" | "password">("about")

    // Change password states
    const [passwordForm, setPasswordForm] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" })
    const [showOld, setShowOld] = useState(false)
    const [showNew, setShowNew] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false)

    // Profile pic states
    const [isProfileCropperOpen, setIsProfileCropperOpen] = useState(false)
    const [tempProfilePicSrc, setTempProfilePicSrc] = useState<string | null>(null)
    const [profilePicFile, setProfilePicFile] = useState<File | null>(null)
    const [profilePicPreview, setProfilePicPreview] = useState<string | null>(null)
    const [isSavingProfilePic, setIsSavingProfilePic] = useState(false)

    // Signature states
    const [signatureFile, setSignatureFile] = useState<File | null>(null)
    const [signaturePreview, setSignaturePreview] = useState<string | null>(null)
    const [isSavingSignature, setIsSavingSignature] = useState(false)

    // Remove file states
    const [showRemoveProfilePic, setShowRemoveProfilePic] = useState(false)
    const [showRemoveSignature, setShowRemoveSignature] = useState(false)
    const [isRemovingFile, setIsRemovingFile] = useState(false)

    // Edit Contact Info States
    const [isEditContactOpen, setIsEditContactOpen] = useState(false)
    const [contactForm, setContactForm] = useState({
        personalMobile: "",
        personalEmail: ""
    })
    const userId = localStorage.getItem("userId") || ""

    // Fetch employee data on mount
    useEffect(() => {
        const userId = localStorage.getItem("userId");
        if (userId) {
            dispatch(fetchEmployeeDetail(userId.toString()));
        }
    }, [dispatch])

    // Sync previews when employee data loads
    useEffect(() => {
        if (employeeDetail) {
            setProfilePicPreview(employeeDetail.profilePic || null)
            setSignaturePreview(employeeDetail.digitalSignature || null)
            setContactForm({
                personalMobile: employeeDetail.personalMobile || "",
                personalEmail: employeeDetail.personalEmail || ""
            })
        }
    }, [employeeDetail])

    const handleProfilePicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setTempProfilePicSrc(URL.createObjectURL(file))
            setIsProfileCropperOpen(true)
        }
        if (e.target) e.target.value = ""
    }

    const handleProfileCropComplete = (croppedBlob: Blob) => {
        const croppedFile = new File([croppedBlob], "profile_picture.png", { type: "image/png" })
        setProfilePicFile(croppedFile)
        setProfilePicPreview(URL.createObjectURL(croppedBlob))
        setIsProfileCropperOpen(false)
        setTempProfilePicSrc(null)
    }

    const handleSignatureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setSignatureFile(file)
            setSignaturePreview(URL.createObjectURL(file))
        }
        if (e.target) e.target.value = ""
    }

    const handleDiscardProfilePic = () => {
        setProfilePicFile(null)
        setProfilePicPreview(emp?.profilePic || null)
    }

    const handleDiscardSignature = () => {
        setSignatureFile(null)
        setSignaturePreview(emp?.digitalSignature || null)
    }

    const handleRemoveProfilePic = async () => {
        if (!employeeDetail) return
        setIsRemovingFile(true)
        try {
            await dispatch(removeEmployeeFile({ id: userId, type: "profile_picture" })).unwrap()
            setProfilePicPreview(null)
            setProfilePicFile(null)
            setShowRemoveProfilePic(false)
            toast.success("Profile picture removed")
            dispatch(updateAuthUser({ profilePic: "" }))
            dispatch(fetchCurrentUser(userId))
            dispatch(fetchEmployeeDetail(userId))
        } catch (error) {
            toast.error("Failed to remove profile picture")
        } finally {
            setIsRemovingFile(false)
        }
    }

    const handleRemoveSignature = async () => {
        if (!employeeDetail) return
        setIsRemovingFile(true)
        try {
            await dispatch(removeEmployeeFile({ id: userId, type: "signature" })).unwrap()
            setSignaturePreview(null)
            setSignatureFile(null)
            setShowRemoveSignature(false)
            toast.success("Signature removed")
            dispatch(fetchEmployeeDetail(userId))
        } catch (error) {
            toast.error("Failed to remove signature")
        } finally {
            setIsRemovingFile(false)
        }
    }

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault()
        const allValid = passwordRules.every(r => r.test(passwordForm.newPassword))
        if (!allValid) {
            toast.error("New password does not meet the requirements")
            return
        }
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            toast.error("Passwords do not match")
            return
        }
        setIsUpdatingPassword(true)
        try {
            await api.postEvents(`/api/v1/users/${userId}/update-password`, {
                old_password: passwordForm.oldPassword,
                new_password: passwordForm.newPassword,
                confirm_password: passwordForm.confirmPassword,
            })
            toast.success("Password updated successfully")
            setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" })
        } catch (err: any) {
            toast.error(err?.response?.data?.response?.message || "Failed to update password")
        } finally {
            setIsUpdatingPassword(false)
        }
    }

    const handleSaveContact = () => {
        handleUnifiedSave({
            personalMobile: contactForm.personalMobile,
            personalEmail: contactForm.personalEmail
        })
        setIsEditContactOpen(false)
    }

    const handleUnifiedSave = async (overrides?: any) => {
        if (!employeeDetail) return

        setIsSavingProfilePic(true)
        setIsSavingSignature(true)

        const formatISOZeroTime = (dateStr?: string) => {
            if (!dateStr) return undefined;
            if (dateStr.includes('T')) return dateStr;
            return `${dateStr}T00:00:00Z`;
        };

        const fullData = {
            ...employeeDetail,
            ...overrides,
            greathrId: employeeDetail.greathrId ? Number(employeeDetail.greathrId) : undefined,
            roleId: employeeDetail.roleId ? Number(employeeDetail.roleId) : undefined,
            reportingManager: employeeDetail.reportingManager ? Number(employeeDetail.reportingManager) : undefined,
            probationPeriod: employeeDetail.probationPeriod ? Number(employeeDetail.probationPeriod) : undefined,
            country: employeeDetail.country ? Number(employeeDetail.country) : undefined,
            dateOfBirth: formatISOZeroTime(employeeDetail.dateOfBirth),
            dateOfJoin: formatISOZeroTime(employeeDetail.dateOfJoin),
            confirmationDate: formatISOZeroTime(employeeDetail.confirmationDate),
        }

        // Clean out undefined or empty string values from payload
        Object.keys(fullData).forEach(key => {
            if (fullData[key] === undefined || fullData[key] === "") {
                delete fullData[key];
            }
        });

        const formData = new FormData()
        formData.append("data", JSON.stringify(fullData))

        // Attach files if they exist locally
        if (profilePicFile) formData.append("profile_picture", profilePicFile)
        if (signatureFile) formData.append("signature", signatureFile)

        try {
            const resultAction = await dispatch(editEmployee({ id: userId, payload: formData }))
            if (editEmployee.fulfilled.match(resultAction)) {
                toast.success("Profile updated successfully!")
                setProfilePicFile(null)
                setSignatureFile(null)
                const saved = (resultAction.payload as any)?.response?.data
                console.log("[ProfilePage] editEmployee response data:", saved)
                if (saved?.profilePic) dispatch(updateAuthUser({ profilePic: saved.profilePic }))
                dispatch(fetchCurrentUser(userId))
                dispatch(fetchEmployeeDetail(userId))
            } else {
                toast.error(resultAction.payload as string || "Failed to update profile")
            }
        } catch (error) {
            console.error("Error updating profile:", error)
            toast.error("Internal Server Error")
        } finally {
            setIsSavingProfilePic(false)
            setIsSavingSignature(false)
        }
    }

    const handleSaveProfilePic = async () => {
        handleUnifiedSave()
    }

    const handleSaveSignature = async () => {
        handleUnifiedSave()
    }

    // Reusable section header
    const SectionHeader = ({ title, action }: { title: string; action?: React.ReactNode }) => (
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
                <div className="w-0.5 h-4 bg-slate-800 rounded-full" />
                <h3 className="text-xs font-bold text-slate-800 tracking-wide">{title}</h3>
            </div>
            {action && <div>{action}</div>}
        </div>
    )

    // Reusable info item
    const InfoItem = ({ label, value }: { label: string; value?: string | number | null }) => (
        <div className="space-y-0.5">
            <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{label}</p>
            <div className="flex items-center gap-1.5">
                <p className="text-sm text-slate-700">{value || "NA"}</p>
            </div>
        </div>
    )

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return "-"
        return new Date(dateStr).toLocaleDateString("en-GB")
    }

    if (loading && !employeeDetail) {
        return (
            <SidebarInset>
                <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                    <div className="flex w-full items-center gap-2">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                        <h1 className="text-base font-semibold">Account</h1>
                    </div>
                </header>
                <main className="flex-1 bg-white flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
                </main>
            </SidebarInset>
        )
    }

    const emp = employeeDetail

    const genderPlaceholder =
        emp?.gender === "female" ? profileWomen :
        emp?.gender === "male"   ? profileMan :
        profileOther

    return (
        <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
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
                        <div className="relative inline-block">
                            {/* Profile image with hover overlay */}
                            <div className="relative group">
                                <img
                                    src={profilePicPreview || genderPlaceholder}
                                    alt={emp?.name || "Profile"}
                                    className="h-40 w-40 rounded-md border-4 border-white shadow-md object-cover bg-slate-100 transition-all"
                                />
                                {/* Hover overlay with Change + Remove */}
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 rounded-md opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                    {/* Change button (triggers file input) */}
                                    <label className="flex items-center gap-1.5 px-3 py-1.5 bg-white/90 hover:bg-white rounded-md cursor-pointer transition-colors shadow-sm">
                                        <Camera className="h-3.5 w-3.5 text-slate-700" />
                                        <span className="text-[11px] font-semibold text-slate-700">Change</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleProfilePicChange}
                                            className="hidden"
                                        />
                                    </label>
                                    {/* Remove button (with confirmation popover) */}
                                    {profilePicPreview && !profilePicFile && (
                                        <Popover open={showRemoveProfilePic} onOpenChange={setShowRemoveProfilePic}>
                                            <PopoverTrigger asChild>
                                                <button
                                                    type="button"
                                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white/90 hover:bg-white rounded-md cursor-pointer transition-colors shadow-sm"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                                                    <span className="text-[11px] font-semibold text-red-500">Remove</span>
                                                </button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-56 p-3 rounded-lg" side="right" align="start">
                                                <p className="text-xs font-semibold text-slate-700 mb-3">Remove profile picture?</p>
                                                <div className="flex items-center gap-2 justify-end">
                                                    <Button variant="ghost" size="sm" className="h-7 text-xs px-3" onClick={() => setShowRemoveProfilePic(false)}>Cancel</Button>
                                                    <Button
                                                        size="sm"
                                                        className="h-7 text-xs px-3 bg-red-500 hover:bg-red-600 text-white"
                                                        onClick={handleRemoveProfilePic}
                                                        disabled={isRemovingFile}
                                                    >
                                                        {isRemovingFile ? <Loader2 className="h-3 w-3 animate-spin" /> : "Remove"}
                                                    </Button>
                                                </div>
                                            </PopoverContent>
                                        </Popover>
                                    )}
                                </div>
                            </div>
                            {/* Minimal Professional Action Row */}
                            {profilePicFile && (
                                <div className="mt-4 flex items-center justify-center gap-3 animate-in fade-in duration-300">
                                    <Button
                                        onClick={handleDiscardProfilePic}
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 px-2 text-slate-400 hover:text-red-500 hover:bg-transparent text-[10px] font-bold transition-all"
                                        disabled={isSavingProfilePic}
                                    >
                                        Discard
                                    </Button>
                                    <Button
                                        onClick={handleSaveProfilePic}
                                        disabled={isSavingProfilePic}
                                        size="sm"
                                        className="h-7 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-[10px] font-bold shadow-sm transition-all"
                                    >
                                        {isSavingProfilePic ? (
                                            <Loader2 className="h-3 w-3 animate-spin" />
                                        ) : (
                                            "Save Photo"
                                        )}
                                    </Button>
                                </div>
                            )}
                        </div>
                        <div className="pb-1 pt-18 flex-1">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{emp?.name || "-"}</h2>
                                    <p className="text-sm text-slate-500 font-medium">{emp?.role || "-"}</p>
                                    <p className="text-xs text-slate-400 mt-0.5">{emp?.employeeNo || "-"}</p>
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
                        <button
                            onClick={() => setActiveTab("password")}
                            className={`pb-2.5 text-xs font-bold tracking-wide transition-colors ${activeTab === "password"
                                ? "text-slate-900 border-b-2 border-slate-900"
                                : "text-slate-400 hover:text-slate-600"
                                }`}
                        >
                            PASSWORD
                        </button>
                    </div>

                    {activeTab === "about" && (
                        <div className="space-y-8">

                            {/* Employee Information */}
                            <div>
                                <SectionHeader title="Employee Information" />
                                <div className="grid grid-cols-4 gap-x-6 gap-y-4">
                                    <InfoItem label="GreatHR ID" value={emp?.greathrId} />
                                    <InfoItem label="Name" value={emp?.name} />
                                    <InfoItem label="Employee No" value={emp?.employeeNo} />
                                    <InfoItem label="Type" value={emp?.type} />
                                    <InfoItem label="Status" value={emp?.status} />
                                    <InfoItem label="Pay Scale" value={emp?.payScale} />
                                    <InfoItem label="Role" value={emp?.role} />
                                    <InfoItem label="Reporting Manager" value={emp?.reportingManager} />
                                    <InfoItem label="Date of Join" value={formatDate(emp?.dateOfJoin)} />
                                    <InfoItem label="Probation Period" value={emp?.probationPeriod ? `${emp.probationPeriod} Months` : undefined} />
                                    <InfoItem label="Confirmation Date" value={formatDate(emp?.confirmationDate)} />
                                </div>
                            </div>

                            <Separator />

                            {/* Personal Information */}
                            <div>
                                <SectionHeader 
                                    title="Personal Information" 
                                    action={
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-600 rounded-full">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-lg border-slate-100">
                                                <DropdownMenuItem 
                                                    className="text-xs font-semibold rounded-lg cursor-pointer text-slate-600"
                                                    onClick={() => {
                                                        setContactForm({
                                                            personalMobile: emp?.personalMobile || "",
                                                            personalEmail: emp?.personalEmail || ""
                                                        })
                                                        setIsEditContactOpen(true)
                                                    }}
                                                >
                                                    Edit Contact Information
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    }
                                />
                                <div className="grid grid-cols-4 gap-x-6 gap-y-4">
                                    <InfoItem label="Gender" value={emp?.gender} />
                                    <InfoItem label="Date of Birth" value={formatDate(emp?.dateOfBirth)} />
                                    <InfoItem label="Work Email" value={emp?.email} />
                                    <InfoItem label="Work Mobile" value={emp?.mobile} />
                                    <InfoItem label="Personal Email" value={emp?.personalEmail} />
                                    <InfoItem label="Personal Mobile" value={emp?.personalMobile} />
                                </div>
                            </div>
                            
                            <Separator />

                            {/* Address Information */}
                            <div>
                                <SectionHeader title="Address Information" />
                                <div className="grid grid-cols-4 gap-x-6 gap-y-4">
                                    <InfoItem label="Address 1" value={emp?.address1} />
                                    <InfoItem label="Address 2" value={emp?.address2} />
                                    <InfoItem label="City" value={emp?.city} />
                                    <InfoItem label="State" value={emp?.state} />
                                    <InfoItem label="Country Code" value={emp?.country} />
                                </div>
                            </div>
                            
                            <Separator />

                            {/* Digital Signature */}
                            <div>
                                <SectionHeader title="Digital Signature" />
                                <div className="flex flex-col items-start gap-3">
                                    <div className="relative group w-full max-w-sm h-32 md:h-40 rounded-xl border-2 border-dashed border-slate-300 bg-white flex flex-col items-center justify-center overflow-hidden transition-all cursor-pointer">
                                        {signaturePreview ? (
                                            <div className="relative w-full h-full">
                                                <img src={signaturePreview} className="h-full w-full object-contain p-4 bg-white" />
                                                {/* Hover overlay with Change + Remove */}
                                                <div className="absolute inset-0 flex flex-row items-center justify-center gap-3 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                                    {/* Change button */}
                                                    <label className="flex items-center gap-1.5 px-3 py-1.5 bg-white/90 hover:bg-white rounded-md cursor-pointer transition-colors shadow-sm">
                                                        <Upload className="h-3.5 w-3.5 text-slate-700" />
                                                        <span className="text-[11px] font-semibold text-slate-700">Change</span>
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            onChange={handleSignatureChange}
                                                            className="hidden"
                                                        />
                                                    </label>
                                                    {/* Remove button */}
                                                    {!signatureFile && (
                                                        <Popover open={showRemoveSignature} onOpenChange={setShowRemoveSignature}>
                                                            <PopoverTrigger asChild>
                                                                <button
                                                                    type="button"
                                                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white/90 hover:bg-white rounded-md cursor-pointer transition-colors shadow-sm"
                                                                >
                                                                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                                                                    <span className="text-[11px] font-semibold text-red-500">Remove</span>
                                                                </button>
                                                            </PopoverTrigger>
                                                            <PopoverContent className="w-56 p-3 rounded-lg" side="right" align="start">
                                                                <p className="text-xs font-semibold text-slate-700 mb-3">Remove digital signature?</p>
                                                                <div className="flex items-center gap-2 justify-end">
                                                                    <Button variant="ghost" size="sm" className="h-7 text-xs px-3" onClick={() => setShowRemoveSignature(false)}>Cancel</Button>
                                                                    <Button
                                                                        size="sm"
                                                                        className="h-7 text-xs px-3 bg-red-500 hover:bg-red-600 text-white"
                                                                        onClick={handleRemoveSignature}
                                                                        disabled={isRemovingFile}
                                                                    >
                                                                        {isRemovingFile ? <Loader2 className="h-3 w-3 animate-spin" /> : "Remove"}
                                                                    </Button>
                                                                </div>
                                                            </PopoverContent>
                                                        </Popover>
                                                    )}
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex flex-col items-center justify-center p-8 bg-slate-50 border border-transparent rounded-xl max-w-sm group-hover:bg-transparent">
                                                    <PenTool className="h-8 w-8 text-slate-300 mb-2 group-hover:text-[#90D3CD] transition-colors" />
                                                    <p className="text-sm font-medium text-slate-500 group-hover:text-[#90D3CD]">Upload signature image</p>
                                                </div>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleSignatureChange}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                />
                                            </>
                                        )}
                                    </div>
                                    {/* Minimal Professional Actions Row at Bottom */}
                                    {signatureFile && (
                                        <div className="flex items-center gap-3 animate-in fade-in duration-300">
                                            <Button
                                                onClick={handleDiscardSignature}
                                                variant="ghost"
                                                size="sm"
                                                disabled={isSavingSignature}
                                                className="text-slate-400 hover:text-red-500 hover:bg-transparent h-8 px-2 text-xs font-bold transition-all"
                                            >
                                                Discard
                                            </Button>
                                            <Button
                                                onClick={handleSaveSignature}
                                                disabled={isSavingSignature}
                                                size="sm"
                                                className="bg-slate-900 hover:bg-slate-800 text-white rounded-md h-8 px-5 text-xs font-bold shadow-sm transition-all"
                                            >
                                                {isSavingSignature ? (
                                                    <Loader2 className="h-3 w-3 animate-spin" />
                                                ) : (
                                                    "Save Signature"
                                                )}
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>

                        </div>
                    )}

                    {activeTab === "activity" && (
                        <div className="py-8 w-full">
                            <UserActivity variant="plain" paginate={true} itemsPerPage={2} className="min-h-[520px]" />
                        </div>
                    )}

                    {activeTab === "password" && (
                        <div className="max-w-lg">
                            <div className="mb-6">
                                <h3 className="text-base font-bold text-slate-900">Password</h3>
                                <p className="text-sm text-slate-500 mt-0.5">Please enter your current password to change your password.</p>
                            </div>
                            <form onSubmit={handleUpdatePassword} className="space-y-5">
                                {/* Current Password */}
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Current password</Label>
                                    <div className="relative">
                                        <Input
                                            type={showOld ? "text" : "password"}
                                            value={passwordForm.oldPassword}
                                            onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                                            className="h-11 rounded-lg border-slate-200 pr-10"
                                            placeholder="Enter current password"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowOld(!showOld)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                        >
                                            {showOld ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                                        </button>
                                    </div>
                                </div>

                                {/* New Password */}
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-bold text-slate-600 uppercase tracking-wide">New password</Label>
                                    <div className="relative">
                                        <Input
                                            type={showNew ? "text" : "password"}
                                            value={passwordForm.newPassword}
                                            onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                            className="h-11 rounded-lg border-slate-200 pr-10"
                                            placeholder="Enter new password"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowNew(!showNew)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                        >
                                            {showNew ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                                        </button>
                                    </div>
                                    {passwordForm.newPassword.length > 0 && (
                                        <div className="space-y-1.5 pt-1">
                                            <p className="text-xs font-medium text-slate-400">Password must:</p>
                                            {passwordRules.map((rule) => {
                                                const passed = rule.test(passwordForm.newPassword)
                                                return (
                                                    <div key={rule.label} className="flex items-center gap-2">
                                                        <div className={`h-4 w-4 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${passed ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                                                            {passed && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />}
                                                        </div>
                                                        <span className={`text-xs transition-colors ${passed ? 'text-emerald-600 font-medium' : 'text-slate-400'}`}>
                                                            {rule.label}
                                                        </span>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    )}
                                </div>

                                {/* Confirm New Password */}
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Confirm new password</Label>
                                    <div className="relative">
                                        <Input
                                            type={showConfirm ? "text" : "password"}
                                            value={passwordForm.confirmPassword}
                                            onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                            className="h-11 rounded-lg border-slate-200 pr-10"
                                            placeholder="Confirm new password"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirm(!showConfirm)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                        >
                                            {showConfirm ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                                        </button>
                                    </div>
                                    {passwordForm.confirmPassword.length > 0 && passwordForm.newPassword !== passwordForm.confirmPassword && (
                                        <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="flex items-center justify-end gap-3 pt-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" })}
                                        className="rounded-lg h-10 px-6 text-sm"
                                        disabled={isUpdatingPassword}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        disabled={
                                            isUpdatingPassword ||
                                            !passwordRules.every(r => r.test(passwordForm.newPassword)) ||
                                            passwordForm.newPassword !== passwordForm.confirmPassword ||
                                            !passwordForm.oldPassword
                                        }
                                        className="bg-slate-900 hover:bg-slate-800 text-white rounded-lg h-10 px-6 text-sm font-semibold disabled:opacity-50"
                                    >
                                        {isUpdatingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : "Update password"}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </main>

            <LogoCropperModal
                isOpen={isProfileCropperOpen}
                onClose={() => {
                    setIsProfileCropperOpen(false)
                    setTempProfilePicSrc(null)
                }}
                imageSrc={tempProfilePicSrc}
                onCrop={handleProfileCropComplete}
                shape="square"
                title="Crop Profile Picture"
                description="Select the area to use as your profile picture."
            />

            {/* Edit Contact Info Modal */}
            <Dialog open={isEditContactOpen} onOpenChange={setIsEditContactOpen}>
                <DialogContent className="sm:max-w-md bg-white">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-slate-900">Edit Contact Information</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Personal Mobile</Label>
                            <PhoneInput 
                                value={contactForm.personalMobile}
                                onChange={(val) => setContactForm({ ...contactForm, personalMobile: val })}
                                className="w-full"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Personal Email</Label>
                            <Input 
                                value={contactForm.personalEmail}
                                onChange={(e) => setContactForm({ ...contactForm, personalEmail: e.target.value })}
                                className="h-11 rounded-lg border-slate-200"
                                placeholder="email@example.com"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditContactOpen(false)} className="rounded-lg h-10 px-6">Cancel</Button>
                        <Button onClick={handleSaveContact} className="bg-slate-900 hover:bg-slate-800 text-white rounded-lg h-10 px-6">Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </SidebarInset>
    )
}
