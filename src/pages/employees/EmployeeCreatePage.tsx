"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PhoneInput } from "@/components/common/PhoneInput"
import { Upload, Loader2, Camera, Trash2 } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useAppDispatch } from "@/store/hooks"
import { createEmployee } from "@/store/slices/employeeslice"
import { fetchRoleList as fetchRolesList } from "@/store/slices/rolesSlice"
import { toast } from "sonner"
import { LogoCropperModal } from "@/components/companies/LogoCropperModal"
import { EmployeeSearchSelect } from "@/components/employees/EmployeeSearchSelect"
import { RoleSearchSelect } from "@/components/employees/RoleSearchSelect"
import { CreationSuccessDialog } from "@/components/common/CreationSuccessDialog"

export default function EmployeeCreatePage() {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()

    useEffect(() => {
        dispatch(fetchRolesList({}))
    }, [dispatch])

    const [form, setForm] = useState<any>({
        type: "",
        employeeNo: "",
        greathrId: "",
        name: "",
        roleId: "",
        reportingManager: "",
        dateOfBirth: "",
        gender: "",
        status: "",
        dateOfJoin: "",
        probationPeriod: "",
        confirmationDate: "",
        email: "",
        mobile: "",
        personalEmail: "",
        personalMobile: "",
        address1: "",
        address2: "",
        city: "",
        state: "",
        country: "",
        payScale: "",
    })

    const [profilePicFile, setProfilePicFile] = useState<File | null>(null)
    const [profilePicPreview, setProfilePicPreview] = useState<string | null>(null)
    const [isProfileCropperOpen, setIsProfileCropperOpen] = useState(false)
    const [tempProfilePicSrc, setTempProfilePicSrc] = useState<string | null>(null)

    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [showRemoveConfirm, setShowRemoveConfirm] = useState(false)
    const [showSuccessDialog, setShowSuccessDialog] = useState(false)
    const [createdEmployee, setCreatedEmployee] = useState<any>(null)

    const handleChange = (field: string, value: any) => {
        setForm((prev: any) => ({ ...prev, [field]: value }))
        if (errors[field]) {
            setErrors((prev) => {
                const newErrors = { ...prev }
                delete newErrors[field]
                return newErrors
            })
        }
    }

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

    const handleSave = async () => {
        const newErrors: Record<string, string> = {}

        if (!form.type) newErrors.type = "Type is mandatory"
        if (!form.roleId) newErrors.roleId = "Role is mandatory"
        if (!form.name) newErrors.name = "Employee Name is mandatory"
        if (form.type === "permanent" && !form.employeeNo) {
            newErrors.employeeNo = "Employee Number is mandatory for permanent employees"
        }

        if (form.dateOfBirth) {
            const dob = new Date(form.dateOfBirth)
            const today = new Date()
            if (dob > today) {
                newErrors.dateOfBirth = "Date of Birth cannot be a future date"
            }
            if (form.dateOfJoin) {
                const doj = new Date(form.dateOfJoin)
                if (dob >= doj) {
                    newErrors.dateOfBirth = "Date of Birth must be earlier than Date of Join"
                }
            }
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            toast.error("Please explicitly fix the highlighted form errors")
            return
        }

        const formatISOZeroTime = (dateStr: string) => {
            if (!dateStr) return undefined;
            return `${dateStr}T00:00:00Z`;
        };

        const payload: any = {
            ...form,
            greathrId: form.greathrId ? Number(form.greathrId) : undefined,
            roleId: form.roleId ? Number(form.roleId) : undefined,
            reportingManager: form.reportingManager ? Number(form.reportingManager) : undefined,
            probationPeriod: form.probationPeriod ? Number(form.probationPeriod) : undefined,
            country: form.country || "",
            dateOfBirth: formatISOZeroTime(form.dateOfBirth),
            dateOfJoin: formatISOZeroTime(form.dateOfJoin),
            confirmationDate: formatISOZeroTime(form.confirmationDate),
        }

        // Clean out undefined or empty string values from payload (except country)
        Object.keys(payload).forEach(key => {
            if (payload[key] === undefined || (payload[key] === "" && key !== "country")) {
                delete payload[key];
            }
        });

        const formData = new FormData()
        formData.append("data", JSON.stringify(payload))

        if (profilePicFile) formData.append("profile_picture", profilePicFile) // standard fallback

        setIsSubmitting(true)
        try {
            const resultAction = await dispatch(createEmployee(formData))
            console.log(resultAction)
            if (createEmployee.fulfilled.match(resultAction)) {
                console.log("resultAction", resultAction)
                setCreatedEmployee(resultAction.payload?.response?.data)
                setShowSuccessDialog(true)
            } else {
                toast.error(resultAction.payload as string || "Failed to create employee")
            }
        } catch (error) {
            console.error("Error creating employee:", error)
            toast.error("Internal Server Error")
        } finally {
            setIsSubmitting(false)
        }
    }

    const resetForm = () => {
        setForm({
            type: "",
            employeeNo: "",
            greathrId: "",
            name: "",
            roleId: "",
            reportingManager: "",
            dateOfBirth: "",
            gender: "",
            status: "",
            dateOfJoin: "",
            probationPeriod: "",
            confirmationDate: "",
            email: "",
            mobile: "",
            personalEmail: "",
            personalMobile: "",
            address1: "",
            address2: "",
            city: "",
            state: "",
            country: "",
            payScale: "",
        })
        setProfilePicPreview(null)
        setProfilePicFile(null)
        setCreatedEmployee(null)
        setErrors({})
        setShowSuccessDialog(false)
    }

    return (
        <SidebarInset className="bg-[#f6f8fb] max-h-[95vh] overflow-hidden flex flex-col">
            <header className="flex h-12 bg-white shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <h1 className="text-base font-semibold"> Add Employee</h1>
                </div>
            </header>

            <div className="flex justify-center bg-white  overflow-y-auto ">
                <main className="flex flex-1 flex-col gap-8 p-4 lg:p-10 max-w-350 w-full">
                    <div className="space-y-10 pb-20 w-full max-w-7xl mx-auto 2xl:pl-4">
                        
                        {/* SECTION 1: EMPLOYEE DETAILS */}
                        <section>
                            <div className="flex items-center gap-2 mb-6">
                                <h2 className="text-lg font-bold text-slate-800">Employee Information</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
                                <div className="flex flex-col items-center gap-3">
                                    <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Profile Picture</Label>
                                    <div className="relative group">
                                        <div className="h-40 w-40 rounded-md border-2 border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden transition-all cursor-pointer">
                                            {profilePicPreview ? (
                                                <img src={profilePicPreview} alt="Profile" className="h-full w-full object-cover" />
                                            ) : (
                                                <Upload className="text-slate-300" size={24} />
                                            )}
                                            {/* Hover overlay with Change + Remove */}
                                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 rounded-md opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                                {/* Change button (triggers file input) */}
                                                <label className="flex items-center gap-1.5 px-3 py-1.5 bg-white/90 hover:bg-white rounded-md cursor-pointer transition-colors shadow-sm">
                                                    <Camera className="h-3.5 w-3.5 text-slate-700" />
                                                    <span className="text-[11px] font-semibold text-slate-700">Change</span>
                                                    <input
                                                        type="file"
                                                        className="hidden"
                                                        onChange={handleProfilePicChange}
                                                        accept="image/*"
                                                    />
                                                </label>

                                                {/* Remove button (with confirmation popover) */}
                                                {profilePicPreview && (
                                                    <Popover open={showRemoveConfirm} onOpenChange={setShowRemoveConfirm}>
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
                                                                <Button 
                                                                    variant="ghost" 
                                                                    size="sm" 
                                                                    className="h-7 text-xs px-3" 
                                                                    onClick={() => setShowRemoveConfirm(false)}
                                                                >
                                                                    Cancel
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    className="h-7 text-xs px-3 bg-red-500 hover:bg-red-600 text-white"
                                                                    onClick={() => {
                                                                        setProfilePicPreview(null);
                                                                        setProfilePicFile(null);
                                                                        setShowRemoveConfirm(false);
                                                                    }}
                                                                >
                                                                    Remove
                                                                </Button>
                                                            </div>
                                                        </PopoverContent>
                                                    </Popover>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex gap-1">Employee Name <span className="text-red-500">*</span></Label>
                                        <Input value={form.name} onChange={(e) => handleChange("name", e.target.value)} placeholder="Full Name" className="rounded-md border-slate-200" />
                                        {errors.name && <span className="text-xs text-red-500">{errors.name}</span>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex gap-1">Employee Type <span className="text-red-500">*</span></Label>
                                        <Select value={form.type} onValueChange={(v) => handleChange("type", v)}>
                                            <SelectTrigger className="rounded-md border-slate-200"><SelectValue placeholder="Select type" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="permanent">Permanent</SelectItem>
                                                <SelectItem value="temporary">Temporary</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.type && <span className="text-xs text-red-500">{errors.type}</span>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Employee Number {form.type === "permanent" && <span className="text-red-500">*</span>}</Label>
                                        <Input value={form.employeeNo} onChange={(e) => handleChange("employeeNo", e.target.value)} placeholder="EMP-001" className="rounded-md border-slate-200" />
                                        {errors.employeeNo && <span className="text-xs text-red-500">{errors.employeeNo}</span>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">GreatHR ID</Label>
                                        <Input type="number" value={form.greathrId} onChange={(e) => handleChange("greathrId", e.target.value)} placeholder="12345" className="rounded-md border-slate-200" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex gap-1">Role <span className="text-red-500">*</span></Label>
                                        <RoleSearchSelect
                                            value={form.roleId}
                                            onChange={(v) => handleChange("roleId", v)}
                                            error={errors.roleId}
                                        />
                                        {errors.roleId && <span className="text-xs text-red-500">{errors.roleId}</span>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Reporting Manager</Label>
                                        <EmployeeSearchSelect
                                            value={form.reportingManager}
                                            onChange={(val) => handleChange("reportingManager", val)}
                                            placeholder="Select Reporting Manager"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Pay Scale</Label>
                                        <Input value={form.payScale} onChange={(e) => handleChange("payScale", e.target.value)} placeholder="e.g. Level-5" className="rounded-md border-slate-200" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Gender</Label>
                                        <Select value={form.gender} onValueChange={(v) => handleChange("gender", v)}>
                                            <SelectTrigger className="rounded-md border-slate-200"><SelectValue placeholder="Select gender" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="male">Male</SelectItem>
                                                <SelectItem value="female">Female</SelectItem>
                                                <SelectItem value="others">Others</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Status</Label>
                                        <Select value={form.status} onValueChange={(v) => handleChange("status", v)}>
                                            <SelectTrigger className="rounded-md border-slate-200"><SelectValue placeholder="Select status" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                                <SelectItem value="consultant">Consultant</SelectItem>
                                                <SelectItem value="probation">Probation</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                     <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Date of Birth</Label>
                                        <Input type="date" value={form.dateOfBirth?.split("T")[0] || ""} onChange={(e) => handleChange("dateOfBirth", e.target.value)} className="rounded-md border-slate-200" />
                                        {errors.dateOfBirth && <span className="text-xs text-red-500">{errors.dateOfBirth}</span>}
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* SECTION 2: TIMELINES & CONTACT */}
                        <section>
                            <div className="mb-6">
                                <h2 className="text-lg font-bold text-slate-800">Employment Details & Contact</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Date of Join</Label>
                                    <Input type="date" value={form.dateOfJoin?.split("T")[0] || ""} onChange={(e) => handleChange("dateOfJoin", e.target.value)} className="rounded-md border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Probation Period (Months)</Label>
                                    <Input type="number" value={form.probationPeriod} onChange={(e) => handleChange("probationPeriod", e.target.value)} placeholder="e.g. 6" className="rounded-md border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Confirmation Date</Label>
                                    <Input type="date" value={form.confirmationDate?.split("T")[0] || ""} onChange={(e) => handleChange("confirmationDate", e.target.value)} className="rounded-md border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Email (Work)</Label>
                                    <Input value={form.email} onChange={(e) => handleChange("email", e.target.value)} placeholder="work@company.com" className="rounded-md border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Mobile (Work)</Label>
                                    <PhoneInput value={form.mobile} onChange={(val) => handleChange("mobile", val)} className="w-full" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Email (Personal)</Label>
                                    <Input value={form.personalEmail} onChange={(e) => handleChange("personalEmail", e.target.value)} placeholder="personal@email.com" className="rounded-md border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Mobile (Personal)</Label>
                                    <PhoneInput value={form.personalMobile} onChange={(val) => handleChange("personalMobile", val)} className="w-full" />
                                </div>
                            </div>
                        </section>

                        {/* SECTION 3: LOCATION & ADDRESS */}
                        <section>
                            <div className="mb-6">
                                <h2 className="text-lg font-bold text-slate-800">Location Details</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Address Line 1</Label>
                                    <Input value={form.address1} onChange={(e) => handleChange("address1", e.target.value)} placeholder="House / Flat No." className="rounded-md border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Address Line 2</Label>
                                    <Input value={form.address2} onChange={(e) => handleChange("address2", e.target.value)} placeholder="Area / Street" className="rounded-md border-slate-200" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-8">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">City</Label>
                                    <Input value={form.city} onChange={(e) => handleChange("city", e.target.value)} placeholder="City" className="rounded-md border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">State / Province</Label>
                                    <Input value={form.state} onChange={(e) => handleChange("state", e.target.value)} placeholder="State" className="rounded-md border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Country</Label>
                                    <Input value={form.country} onChange={(e) => handleChange("country", e.target.value)} placeholder="e.g. India" className="rounded-md border-slate-200" />
                                </div>
                            </div>
                        </section>

                        {/* ACTIONS */}
                        <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
                            <Button type="button" onClick={() => navigate('/employees')} size="sm" variant="outline" className="rounded-md px-8 h-11 text-slate-600">Cancel</Button>
                            <Button type="button" onClick={handleSave} size="sm" className="rounded-md px-10 h-11 bg-slate-900 hover:bg-slate-800" disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <div className="flex items-center gap-2">
                                        <span>Saving...</span>
                                        <Loader2 className="animate-spin" size={16} />
                                    </div>
                                ) : "Create Employee"}
                            </Button>
                        </div>

                    </div>
                </main>
            </div>
            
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
                description="Select the area to use as the employee profile picture."
            />

            {createdEmployee && (
                <CreationSuccessDialog
                    open={showSuccessDialog}
                    onOpenChange={setShowSuccessDialog}
                    title="Employee Created!"
                    message={`"${createdEmployee.name}" has been successfully added to the team.`}
                    details={[
                        { label: "Name", value: createdEmployee.name },
                        { label: "Emp No", value: createdEmployee.employeeNo || "N/A", isMono: true },
                        { label: "Role", value: createdEmployee.role || "N/A" },
                        { label: "Email", value: createdEmployee.email || "N/A" }
                    ]}
                    onViewDetails={() => {
                        setShowSuccessDialog(false)
                        navigate(`/employees/${createdEmployee.id}`)
                    }}
                    onBackToList={() => {
                        setShowSuccessDialog(false)
                        navigate("/employees")
                    }}
                    onClose={resetForm}
                />
            )}
        </SidebarInset>
    )
}
