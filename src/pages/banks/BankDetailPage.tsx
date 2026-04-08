"use client"

import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import {
    Building2,
} from "lucide-react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchBankDetail, updateBank } from "@/store/slices/bankslice"
import type { Bank } from "@/components/banks/bank-types"
import { initialCompanies } from "@/pages/companies/data"
import { BankDialog } from "@/components/banks/BankDialog"
import { toast } from "sonner"

export default function BankDetailPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const { companies } = useAppSelector((state) => state.company)

    const [bank, setBank] = useState<Bank | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        if (!id) {
            setIsLoading(false)
            return
        }

        setIsLoading(true)
        dispatch(fetchBankDetail(id))
            .unwrap()
            .then((data) => {
                setBank(data)
            })
            .catch((err) => {
                console.error("Failed to fetch bank details:", err)
                navigate("/banks")
            })
            .finally(() => setIsLoading(false))
    }, [id, dispatch, navigate])

    const handleSaveBank = async (updatedBank: Bank) => {
        if (!id) return;
        setIsSubmitting(true);
        try {
            await dispatch(updateBank({ id, payload: updatedBank })).unwrap();
            setBank(updatedBank);
            toast.success("Bank details updated successfully");
            setIsDialogOpen(false);
        } catch (error) {
            console.error("Failed to update bank:", error);
            toast.error("Failed to update bank details");
        } finally {
            setIsSubmitting(false);
        }
    }

    const company = initialCompanies.find(c => c.id === bank?.companyId) || companies.find(c => c.id === bank?.companyId)

    return (
        <SidebarInset className="bg-white h-[95vh] overflow-hidden">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/banks")}>Banks</span>
                        <Separator orientation="vertical" className="h-3">/</Separator>
                        <span className="font-semibold text-foreground">{bank?.name || "Loading..."}</span>
                    </div>
                </div>
            </header>

            {isLoading ? (
                <div className="flex min-h-[calc(100vh-48px)] items-center justify-center">
                    <div className="flex flex-col items-center gap-3">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800" />
                        <p className="text-sm text-slate-500 font-medium">Fetching details...</p>
                    </div>
                </div>
            ) : !bank ? (
                <div className="flex flex-1 items-center justify-center">
                    <div className="text-center">
                        <h2 className="text-lg font-semibold text-slate-800">Bank record not found</h2>
                        <p className="text-sm text-slate-500 mt-1">The bank account you're looking for doesn't exist.</p>
                        <Button variant="outline" className="mt-4" onClick={() => navigate("/banks")}>
                            ← Back to Banks
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="w-full overflow-y-auto flex justify-center">
                     <div className="flex flex-1 flex-col px-8 py-6 lg:px-12 max-w-350 w-full  ">
                    <div className="@container/main flex flex-1 flex-col gap-2">
                        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 lg:px-6 px-4 max-w-400 mx-auto w-full">
                            <div className="flex flex-col gap-5 items-start">
                                <div className="flex-1 space-y-4 w-full">
                                    <div className="flex flex-col sm:flex-row items-start gap-6 w-full mb-2">
                                        {/* <div className="h-32 w-32 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center shrink-0 overflow-hidden">
                                            <IconBuildingBank className="h-12 w-12 text-slate-300" />
                                        </div> */}

                                        <div className="flex flex-col flex-1 pt-1">
                                            <div className="flex items-center gap-4 flex-wrap mb-1">
                                                <h1 className="text-3xl capitalize font-bold tracking-tight text-slate-900">{bank.name}</h1>
                                                <div className="flex gap-2">
                                                    <Badge className="shadow-none border-none py-0.5 px-2.5 bg-emerald-50 text-emerald-600">
                                                        <div className="w-1.5 h-1.5 rounded-full mr-1.5 bg-emerald-400" />
                                                        Active
                                                    </Badge>
                                                    {/* <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-slate-100 bg-slate-50/50 shadow-none">
                                                        Bank Record
                                                    </Badge> */}
                                                </div>
                                            </div>
                                            <p className="text-sm text-slate-500 font-medium">{bank.branch} Branch</p>

                                            {/* <div className="flex flex-col gap-2 -m-3 p-3 pt-0">
                                                <div className="flex items-center gap-2.5 text-sm text-slate-600 font-medium bg-slate-50 border border-slate-100 py-1.5 px-3 rounded-lg w-fit">
                                                    <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                                                    <span>{bank.branch} Branch</span>
                                                </div>
                                            </div> */}
                                        </div>
                                    </div>

                                    {/* <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-2">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Account Name</p>
                                            <div className="flex items-center gap-2">
                                                <IconUser className="h-3.5 w-3.5 text-slate-400" />
                                                <span className="font-bold text-foreground text-sm">{bank.accountName}</span>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Account Number</p>
                                            <div className="flex items-center gap-2">
                                                <IconNumber className="h-3.5 w-3.5 text-slate-400" />
                                                <span className="font-mono font-bold text-foreground text-sm">{bank.accountNumber}</span>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">IFSC Code</p>
                                            <div className="flex items-center gap-2">
                                                <Hash className="h-3.5 w-3.5 text-slate-400" />
                                                <span className="font-mono font-bold text-foreground uppercase text-sm">{bank.ifscCode || "N/A"}</span>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">SWIFT Code</p>
                                            <div className="flex items-center gap-2">
                                                <Hash className="h-3.5 w-3.5 text-slate-400" />
                                                <span className="font-mono font-bold text-foreground uppercase text-sm">{bank.swiftCode || "N/A"}</span>
                                            </div>
                                        </div>
                                    </div> */}
                                </div>
                            </div>

                            <div className="flex flex-col gap-8">
                                <section className="space-y-6 ">
                                    <div className="flex items-center justify-between border-b pb-3">
                                        <div className="flex items-center gap-3">
                                            <div>
                                                <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Account Details</h3>
                                                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Bank account and routing information</p>
                                            </div>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-9 text-xs font-bold rounded-lg px-4 gap-2 border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100 transition-all"
                                            onClick={() => setIsDialogOpen(true)}
                                        >
                                            Edit Bank
                                        </Button>
                                    </div>
                                    <Card className="border-slate-100 shadow-md bg-slate-50/10">
                                        <CardContent className="p-6">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-6">
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Bank Name</Label>
                                                    <p className="text-sm font-bold capitalize text-slate-900">{bank.name}</p>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Branch</Label>
                                                    <p className="text-sm font-bold text-slate-900">{bank.branch}</p>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Account Name</Label>
                                                    <p className="text-sm font-bold text-slate-900">{bank.accountName}</p>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Account Number</Label>
                                                    <p className="text-sm font-mono font-bold text-slate-900 tracking-wider bg-slate-100/50 w-fit px-2 py-0.5 rounded leading-relaxed">{bank.accountNumber}</p>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">IFSC Code</Label>
                                                    <p className="text-sm font-mono font-bold text-slate-900 uppercase">{bank.ifscCode || "N/A"}</p>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">SWIFT Code</Label>
                                                    <p className="text-sm font-mono font-bold text-slate-900 uppercase">{bank.swiftCode || "N/A"}</p>
                                                </div>
                                                {bank.ibsRoutingCode && (
                                                    <div>
                                                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Routing Code</Label>
                                                        <p className="text-sm font-mono font-bold text-slate-900 uppercase">{bank.ibsRoutingCode}</p>
                                                    </div>
                                                )}
                                                {bank.customFields && bank.customFields.map((field, idx) => (
                                                    <div key={idx}>
                                                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">{field.name}</Label>
                                                        <p className="text-sm font-bold text-slate-900">{field.value}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </section>

                                <section className="space-y-6 my-12">
                                    <div className="flex items-center gap-3 border-b pb-3">
                                        <div>
                                            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Linked Entity</h3>
                                            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Organization associated with this account</p>
                                        </div>
                                    </div>
                                    <div
                                        className="cursor-pointer group"
                                        onClick={() => company && navigate(`/companies/${company.id}`)}
                                    >
                                        <Card className="border-slate-100 shadow-none bg-slate-50/10 group-hover:bg-slate-50 transition-colors">
                                            <CardContent className="p-6">
                                                {company ? (
                                                    <div className="flex items-center gap-6">
                                                        <div className="h-16 w-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden p-2">
                                                            {company.logo ? (
                                                                <img src={company.logo} alt={company.name} className="h-full w-full object-contain" />
                                                            ) : (
                                                                <Building2 className="h-8 w-8 text-slate-300" />
                                                            )}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <h4 className="font-bold text-slate-900 group-hover:text-primary transition-colors">{company.name}</h4>
                                                                <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-widest text-slate-400 border-slate-100 shadow-none">Primary Owner</Badge>
                                                            </div>
                                                            <p className="text-xs text-slate-500 font-medium">Click to view organization details</p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center justify-center p-4">
                                                        <p className="text-sm text-slate-400 italic">No linked company identified.</p>
                                                    </div>
                                                )}
                                            </CardContent>
                                        </Card>
                                    </div>
                                </section>
                            </div>
                        </div>
                    </div>
                </div>
                </div>
               
            )}
            <BankDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                onSave={handleSaveBank}
                editingBank={bank}
                isSubmitting={isSubmitting}
            />
        </SidebarInset>
    )
}
