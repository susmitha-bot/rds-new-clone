"use client"

import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import {
    MapPin,
    Maximize2,
    ZoomIn,
    ZoomOut,
    Maximize,
    X,
    User
} from "lucide-react"
import { IconPhone, IconMail, IconBriefcase } from "@tabler/icons-react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchEmployeeDetail, fetchManagerList } from "@/store/slices/employeeslice"

export default function EmployeeDetailPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const dispatch = useAppDispatch()

    const { employeeDetail: employee, loading, managerList, error } = useAppSelector((state) => state.employee)
    
    const [isImagePreviewOpen, setIsImagePreviewOpen] = useState(false)
    const [previewImageSrc, setPreviewImageSrc] = useState<string>("")
    const [previewImageTitle, setPreviewImageTitle] = useState<string>("")
    
    const [zoomLevel, setZoomLevel] = useState(1)
    const [imagePos, setImagePos] = useState({ x: 0, y: 0 })
    const [isDragging, setIsDragging] = useState(false)
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

    const handleMouseDown = (e: React.MouseEvent) => {
        e.preventDefault()
        setIsDragging(true)
        setDragStart({ x: e.clientX - imagePos.x, y: e.clientY - imagePos.y })
    }

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return
        e.preventDefault()
        setImagePos({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y })
    }

    const handleMouseUp = () => {
        setIsDragging(false)
    }

    const openPreview = (src: string, title: string) => {
        setPreviewImageSrc(src)
        setPreviewImageTitle(title)
        setIsImagePreviewOpen(true);
        setZoomLevel(1);
        setImagePos({ x: 0, y: 0 });
    }

    useEffect(() => {
        if (id) {
            dispatch(fetchEmployeeDetail(id))
            dispatch(fetchManagerList())
        }
    }, [id, dispatch])

    const getStatusStyles = (status: string = "Active") => {
        const s = status.toLowerCase()
        if (s === "confirmed" || s === "active") {
            return {
                bg: "bg-[#8FD2CC]/10",
                dot: "bg-[#8FD2CC]",
                text: "text-[#8FD2CC]"
            }
        }
        if (s === "probation") {
            return {
                bg: "bg-orange-50",
                dot: "bg-orange-400/60",
                text: "text-orange-500/80"
            }
        }
        if (s === "consultant") {
            return {
                bg: "bg-blue-50",
                dot: "bg-blue-400/60",
                text: "text-blue-500/80"
            }
        }
        return {
            bg: "bg-slate-50",
            dot: "bg-slate-300",
            text: "text-slate-500"
        }
    }

    const statusStyles = getStatusStyles(employee?.status)
    const managerName = employee?.reportingManager ? managerList.find(m => m.id.toString() === employee.reportingManager.toString())?.name : null
    const isActive = employee?.status?.toLowerCase() === "confirmed" || employee?.status?.toLowerCase() === "active"
    
    const place = employee 
        ? [employee.address1, employee.address2, employee.city, employee.state, employee.country]
            .filter(Boolean)
            .join(', ')
        : ""

    return (
        <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/employees")}>Employees</span>
                        <Separator orientation="vertical" className="h-3">/</Separator>
                        <span className="font-semibold text-foreground">{employee?.name || "Loading..."}</span>
                    </div>
                </div>
            </header>

            {loading ? (
                <div className="flex min-h-[calc(100vh-48px)] items-center justify-center">
                    <div className="flex flex-col items-center gap-3">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800" />
                        <p className="text-sm text-slate-500 font-medium">Fetching details...</p>
                    </div>
                </div>
            ) : error || !employee ? (
                <div className="flex flex-1 items-center justify-center">
                    <div className="text-center">
                        <h2 className="text-lg font-semibold text-slate-800">Employee not found</h2>
                        <p className="text-sm text-slate-500 mt-1">The employee record you're looking for doesn't exist.</p>
                        <Button variant="outline" className="mt-4" onClick={() => navigate("/employees")}>
                            ← Back to Directory
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="overflow-y-auto">
                    <div className="flex flex-1 flex-col p-8 lg:p-12 max-w-350 w-full mx-auto">
                        <div className="@container/main flex flex-1 flex-col gap-2">
                            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 lg:px-6 px-4 max-w-400 mx-auto w-full">
                                
                                <div className="flex flex-col gap-5 items-start">
                                    <div className="flex-1 space-y-4 w-full">
                                        <div className="flex flex-col sm:flex-row items-start gap-6 w-full mb-2">
                                            
                                            {/* AVATAR */}
                                            <div
                                                className="h-32 w-32 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center shrink-0 overflow-hidden cursor-pointer group relative"
                                                onClick={() => employee.profilePic ? openPreview(employee.profilePic, "Profile Picture") : null}
                                            >
                                                {employee.profilePic ? (
                                                    <>
                                                        <img src={employee.profilePic} alt={employee.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                                                            <Maximize2 className="text-white opacity-0 group-hover:opacity-100 w-6 h-6 drop-shadow-md transition-all duration-300 transform scale-75 group-hover:scale-100" />
                                                        </div>
                                                    </>
                                                ) : (
                                                    <User className="h-12 w-12 text-slate-300" />
                                                )}
                                            </div>

                                            {/* HEADER IDENTIFIER & BADGES */}
                                            <div className="flex flex-col flex-1 pt-1">
                                                <div className="flex items-center gap-4 flex-wrap mb-1">
                                                    <h1 className="text-3xl font-bold capitalize tracking-tight text-slate-900">{employee.name}</h1>
                                                    <div className="flex gap-2">
                                                        <Badge className={`shadow-none border-none py-0.5 px-2.5 ${statusStyles.bg} ${statusStyles.text}`}>
                                                            <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${statusStyles.dot}`} />
                                                            {employee.status || "Active"}
                                                        </Badge>
                                                        <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-slate-100 bg-slate-50/50 shadow-none">
                                                            {employee.type || "Permanent"}
                                                        </Badge>
                                                    </div>
                                                </div>
                                                <p className="text-sm text-slate-500 font-medium mb-4">{employee.role || "Employee"} • <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">{employee.employeeNo || `EMP-${employee.id}`}</span></p>
                                                
                                                <div className="flex flex-col gap-2 -m-3 p-3 pt-0">
                                                    <div className="flex items-center gap-2.5 text-sm text-slate-600 font-medium bg-slate-50 border border-slate-100 py-1.5 px-3 rounded-lg w-fit">
                                                        <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                                                        <span>{place || "Location not specified"}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* QUICK STATS ALIGNED UNDER HEADER */}
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-2">
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Work Number</p>
                                                <div className="flex items-center gap-2">
                                                    <IconPhone className="h-3.5 w-3.5 text-slate-400" />
                                                    <span className="font-bold text-foreground text-sm">{employee.mobile || "N/A"}</span>
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Work Email</p>
                                                <div className="flex items-center gap-2">
                                                    <IconMail className="h-3.5 w-3.5 text-slate-400" />
                                                    <span className="font-bold text-foreground text-sm truncate">{employee.email || "N/A"}</span>
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Department</p>
                                                <div className="flex items-center gap-2">
                                                    <IconBriefcase className="h-3.5 w-3.5 text-slate-400" />
                                                    <span className="font-bold text-foreground text-sm capitalize">{employee.role || "N/A"}</span>
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Pay Scale</p>
                                                <span className="font-bold text-foreground text-sm">{employee.payScale || "N/A"}</span>
                                            </div>
                                        </div>

                                    </div>
                                </div>
                                
                                {/* SECTIONS WRAPPER */}
                                <div className="flex flex-col gap-8 mt-4">
                                    
                                    {/* WORK INFO SECTION */}
                                    <section className="space-y-6 my-6">
                                        <div className="flex items-center justify-between border-b pb-3">
                                            <div className="flex items-center gap-3">
                                                <div>
                                                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Work Details</h3>
                                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Employment timeline and structure</p>
                                                </div>
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => navigate(`/employees/${employee.id}/edit`)}
                                                className="h-9 text-xs font-bold rounded-lg px-4 gap-2 border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100 transition-all"
                                            >
                                                Edit Employee
                                            </Button>
                                        </div>
                                        <Card className="border-slate-100 shadow-md bg-slate-50/10">
                                            <CardContent className="p-6">
                                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-6">
                                                    <div>
                                                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">GreatHR ID</Label>
                                                        <p className="text-sm font-bold text-slate-900">{employee.greathrId || "N/A"}</p>
                                                    </div>
                                                    <div>
                                                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Reporting Manager</Label>
                                                        <p className="text-sm font-bold text-slate-900">{managerName || employee.reportingManager || "N/A"}</p>
                                                    </div>
                                                    <div>
                                                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Date of Join</Label>
                                                        <p className="text-sm font-bold text-slate-900">{employee.dateOfJoin ? new Date(employee.dateOfJoin).toLocaleDateString('en-GB') : "N/A"}</p>
                                                    </div>
                                                    <div>
                                                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Probation Period</Label>
                                                        <p className="text-sm font-bold text-slate-900">{employee.probationPeriod ? `${employee.probationPeriod} Months` : "N/A"}</p>
                                                    </div>
                                                    <div>
                                                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Confirmation Date</Label>
                                                        <p className="text-sm font-bold text-slate-900">{employee.confirmationDate ? new Date(employee.confirmationDate).toLocaleDateString('en-GB') : "N/A"}</p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </section>

                                    {/* PERSONAL INFO SECTION */}
                                    <section className="space-y-6 my-6">
                                        <div className="flex items-center gap-3 border-b pb-3">
                                            <div>
                                                <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Personal Details</h3>
                                                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Confidential private information</p>
                                            </div>
                                        </div>
                                        <Card className="border-slate-100 shadow-md bg-slate-50/10">
                                            <CardContent className="p-6">
                                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-6">
                                                    <div>
                                                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Gender</Label>
                                                        <p className="text-sm capitalize font-bold text-slate-900">{employee.gender || "N/A"}</p>
                                                    </div>
                                                    <div>
                                                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Date of Birth</Label>
                                                        <p className="text-sm font-bold text-slate-900">{employee.dateOfBirth ? new Date(employee.dateOfBirth).toLocaleDateString('en-GB') : "N/A"}</p>
                                                    </div>
                                                    <div>
                                                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Personal Email</Label>
                                                        <p className="text-sm font-bold text-slate-900">{employee.personalEmail || "N/A"}</p>
                                                    </div>
                                                    <div>
                                                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Personal Mobile</Label>
                                                        <p className="text-sm font-bold text-slate-900">{employee.personalMobile || "N/A"}</p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </section>


                                </div>
                            </div>
                        </div>
                    </div> 
                </div>
            )}

            {/* FULLSCREEN IMAGE PREVIEW MODAL */}
            {isImagePreviewOpen && employee && (
                <div className="fixed inset-0 z-100 flex flex-col bg-slate-900/10 backdrop-blur-sm animate-in fade-in duration-200 overflow-hidden">
                    {/* MODAL HEADER */}
                    <nav className="flex h-16 items-center justify-between px-6 bg-white border-b shadow-sm shrink-0">
                        <div className="flex items-center gap-4">
                            <div>
                                <h2 className="text-sm font-bold text-slate-900 leading-none">{employee.name}</h2>
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">{previewImageTitle} Preview</p>
                            </div>
                        </div>

                        {/* VIEW CONTROLS */}
                        <div className="flex items-center bg-slate-100 rounded-full px-2 py-1 border">
                            <button
                                onClick={() => setZoomLevel(prev => Math.max(0.4, prev - 0.1))}
                                className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-white transition-colors"
                                title="Zoom Out"
                            >
                                <ZoomOut className="h-4 w-4 text-slate-600" />
                            </button>
                            <span className="text-[11px] font-mono font-bold w-12 text-center text-slate-600">
                                {Math.round(zoomLevel * 100)}%
                            </span>
                            <button
                                onClick={() => setZoomLevel(prev => Math.min(3, prev + 0.1))}
                                className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-white transition-colors"
                                title="Zoom In"
                            >
                                <ZoomIn className="h-4 w-4 text-slate-600" />
                            </button>
                            <Separator orientation="vertical" className="mx-2 h-4" />
                            <button
                                onClick={() => { setZoomLevel(1); setImagePos({ x: 0, y: 0 }); }}
                                className="text-[10px] font-bold uppercase h-8 px-2 flex items-center hover:bg-white rounded transition-colors text-slate-600"
                                title="Reset Zoom"
                            >
                                <Maximize className="h-3 w-3 mr-1" /> Fit
                            </button>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setIsImagePreviewOpen(false)}
                                className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 transition-colors bg-white shadow-sm"
                                title="Close"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </nav>

                    {/* VIEWPORT AREA */}
                    <div
                        className={`flex-1 flex overflow-hidden justify-center items-center bg-transparent p-8 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                        onWheel={(e) => {
                            const zoomSensitivity = 0.002;
                            setZoomLevel(prev => Math.min(Math.max(0.4, prev - e.deltaY * zoomSensitivity), 3));
                        }}
                        onClick={(e) => {
                            if (e.target === e.currentTarget) {
                                setIsImagePreviewOpen(false);
                                setImagePos({ x: 0, y: 0 });
                            }
                        }}
                    >
                        <div
                            className="relative transition-transform duration-75 ease-out shadow-2xl bg-white p-4 inline-block select-none rounded-xl"
                            style={{
                                transform: `translate(${imagePos.x}px, ${imagePos.y}px) scale(${zoomLevel})`,
                            }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img
                                src={previewImageSrc}
                                alt={previewImageTitle}
                                className="max-h-[calc(100vh-12rem)] max-w-[calc(100vw-8rem)] object-contain block pointer-events-none rounded"
                            />
                        </div>
                    </div>
                </div>
            )}
        </SidebarInset>
    )
}
