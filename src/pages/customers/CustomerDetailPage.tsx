"use client"

import React, { useEffect, useState } from "react"
import { useNavigate, useParams, useLocation } from "react-router-dom"
import { Download, FileText, Globe, Mail, Phone, UserPlus, Trash2, Star, Loader2 } from "lucide-react"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { TableBody, TableCell, TableHead, TableHeader, TableRow, Table } from "@/components/ui/table"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { toast } from "sonner"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCustomerById, deleteCustomerContact, setPrimaryCustomerContact, fetchCustomerContacts } from "@/store/slices/customerSlice"
import { Card, CardContent } from "@/components/ui/card"
import CustomerEditMain from "@/components/customer/CustomerEditMain"
import CustomerAddContact from "@/components/customer/CustomerAddContact"
import CustomerEditBank from "@/components/customer/CustomerEditBank"
import CustomerContactEdit from "@/components/customer/CustomerContactEdit"
import { IconPencil } from "@tabler/icons-react"


export default function CustomerDetailPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const dispatch = useAppDispatch();
  const [editOpen, setEditOpen] = useState(!!location.state?.openEdit)

  useEffect(() => {
    if (location.state?.openEdit) {
      navigate(location.pathname, { replace: true, state: {} })
    }
  }, [])
  const { selectedCustomer, isInitialLoading, isContactsLoading, isActionLoading } = useAppSelector((state) => state.customer)

  const { id } = useParams()
  const customerId = Number(id)

  const fetchCustomerDetails = async () => {
    await dispatch(fetchCustomerById(customerId))
  }

  useEffect(() => {
    fetchCustomerDetails()
  }, [])

  const [invoices] = useState([
    {
      id: "1",
      invoiceNo: "INV-2024-001",
      projectName: "High Street Preston",
      claimPeriod: "May 2024",
      status: "Paid",
      claimedFund: 125000,
      receivedFund: 125000,
      outstandingFund: 0
    },
    {
      id: "2",
      invoiceNo: "INV-2024-002",
      projectName: "High Street Preston",
      claimPeriod: "Jun 2024",
      status: "Approved",
      claimedFund: 85000,
      receivedFund: 80000,
      outstandingFund: 5000
    },
    {
      id: "3",
      invoiceNo: "INV-2024-003",
      projectName: "City Center Substation",
      claimPeriod: "Jul 2024",
      status: "Overdue",
      claimedFund: 45000,
      receivedFund: 0,
      outstandingFund: 45000
    },
  ])

  const [isContactModalOpen, setIsContactModalOpen] = useState(false)
  const [isContactEditModalOpen, setIsContactEditModalOpen] = useState(false)
  const [selectedContact, setSelectedContact] = useState<any>(null)

  const [deleteOpenId, setDeleteOpenId] = useState<number | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const contacts = selectedCustomer?.contacts ?? []

  const primaryContact = contacts.find(c => c.isPrimary) || contacts[0]

  const fmt = (val: number) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(val)


  const handleSetPrimary = async (contactId: number) => {
    try {
      await dispatch(setPrimaryCustomerContact({ customerId, contactId })).unwrap()
      toast.success("Primary contact updated successfully")
    } catch (error) {
      toast.error(error as string)
    }
  }

  const handleDeleteContact = async (contactId: number) => {
    try {
      setDeleteLoading(true)
      await dispatch(deleteCustomerContact({ customerId, contactId })).unwrap()
      await dispatch(fetchCustomerContacts(customerId)).unwrap()
      toast.success("Contact deleted successfully")
      setDeleteOpenId(null)
    } catch (error) {
      toast.error(error as string)
    } finally {
      setDeleteLoading(false)
    }
  }


  const addressLine = [selectedCustomer?.addressLine1, selectedCustomer?.addressLine2].filter(Boolean).join(", ")
  const cityState = [selectedCustomer?.city, selectedCustomer?.state].filter(Boolean).join(", ")

  if (isInitialLoading && !selectedCustomer) {
    return (
      <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
        <AppSidebar variant="inset" />
        <SidebarInset className="bg-white">
          <div className="flex h-screen w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">

        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <div className="flex w-full items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
            <nav className="flex items-center gap-2 text-sm">
              <span className="text-slate-400 hover:text-slate-600 cursor-pointer" onClick={() => navigate('/customers')}>
                Customers
              </span>
              <span className="text-300">/</span>
              <span className="font-medium text-slate-900">{selectedCustomer?.orgName}</span>
            </nav>
          </div>
        </header>

        <div className="overflow-y-auto">
          <main className="flex flex-1 flex-col p-8 lg:p-12 max-w-350 w-full mx-auto pb-16">

            {/* --- Identity Section --- */}
            <div className="flex items-start gap-10">
              {/* Logo */}
              <div className="h-36 w-36 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm flex items-center justify-center shrink-0 overflow-hidden group">
                {selectedCustomer?.logo ? (
                  <img
                    src={selectedCustomer.logo}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    alt={selectedCustomer?.orgName}
                  />
                ) : (
                  <span className="text-3xl font-bold text-slate-400">
                    {selectedCustomer?.orgName?.charAt(0)}
                  </span>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2.5 min-w-0">
                    {/* Name + badges */}
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        {selectedCustomer?.orgName}
                      </h1>
                      {selectedCustomer?.type && (
                        <Badge variant="outline" className="shadow-none text-[10px] uppercase tracking-widest font-semibold text-slate-500 border-slate-200">
                          {selectedCustomer.type}
                        </Badge>
                      )}
                      {selectedCustomer?.shortWord && (
                        <Badge className="shadow-none border-none bg-slate-100 text-slate-600 text-[10px] px-2 font-mono">
                          {selectedCustomer.shortWord}
                        </Badge>
                      )}
                    </div>

                    

                    {/* Meta row: website + address */}
                    <div className="flex items-center gap-4 flex-wrap">
                      {selectedCustomer?.website && (
                        <a
                          href={selectedCustomer.website}
                          target="_blank"
                          className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:underline"
                        >
                          <Globe size={13} />
                          {selectedCustomer.website.replace("https://", "")}
                        </a>
                      )}
                      {(addressLine || cityState) && (
                        <span className="text-xs text-slate-400 font-medium">
                          {[addressLine, cityState, selectedCustomer?.pincode].filter(Boolean).join(", ")}
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    {selectedCustomer?.description && (
                      <p className="text-sm text-slate-500 leading-relaxed max-w-xl">
                        {selectedCustomer.description}
                      </p>
                    )}
                  </div>

                  {/* Edit action */}
                  <div className="shrink-0">
                    {selectedCustomer && (
                      <CustomerEditMain data={selectedCustomer} isOpen={editOpen} onOpenChange={setEditOpen} />
                    )}
                  </div>
                </div>
              </div>
            </div>

            <Separator className="my-5 bg-slate-100" />

            {/* --- PROJECTS LIST SECTION --- */}
            <section className="space-y-4 mb-16">
              <div className="flex items-center gap-3 border-b pb-3">
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Client Projects</h3>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Active and completed project engagements</p>
                </div>
              </div>
              <div className="w-full flex flex-col border-none overflow-hidden">
                <Table className="border-0">
                  <TableHeader className="bg-slate-50/80">
                    <TableRow className="border-b border-slate-200 hover:bg-slate-50/80">
                      <TableHead className="w-[30%] pl-6 h-10 text-xs font-bold text-slate-500 uppercase tracking-wider">Project Name</TableHead>
                      <TableHead className="w-[25%] h-10 text-xs font-bold text-slate-500 uppercase tracking-wider">Project Manager</TableHead>
                      <TableHead className="w-[15%] h-10 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Status</TableHead>
                      <TableHead className="w-[30%] pr-6 h-10 text-xs font-bold text-slate-500 uppercase tracking-wider">Work Progress</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      { id: "PRJ-001", name: "High Street Preston", progress: 68, status: "Active", pm: "Alex Rivera", pmEmail: "alex@skyline.com" },
                      { id: "PRJ-002", name: "City Center Substation", progress: 100, status: "Completed", pm: "Sarah Chen", pmEmail: "sarah@skyline.com" },
                    ].map((project) => (
                      <TableRow key={project.id} className="group cursor-pointer hover:bg-slate-50/40 border-b border-slate-100 last:border-0" onClick={() => navigate(`/project/p1`)}>
                        <TableCell className="pl-6 py-4 align-top">
                          <div className="flex flex-col pt-0.5">
                            <span className="font-semibold text-sm text-slate-900 group-hover:text-teal-700 transition-colors">{project.name}</span>
                            <span className="text-[11px] text-slate-400 font-mono mt-0.5 uppercase tracking-tighter">ID: {project.id}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-4 align-top">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 border border-slate-200">
                              <AvatarFallback className="bg-slate-100 text-slate-500 text-[10px] font-bold uppercase">{project.pm[0]}</AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col">
                              <span className="text-sm font-semibold text-slate-900">{project.pm}</span>
                              <span className="text-[11px] text-slate-400">{project.pmEmail}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="align-top py-4 text-center">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wider ${project.status === "Active" ? "bg-teal-50 text-teal-700 border-teal-100" : "bg-slate-100 text-slate-500 border-slate-200"}`}>
                            {project.status}
                          </span>
                        </TableCell>
                        <TableCell className="pr-6 py-4 align-top">
                          <div className="flex flex-col gap-2 pt-1">
                            <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                              <span>Completion</span>
                              <span className="text-slate-700 font-bold">{project.progress}%</span>
                            </div>
                            <Progress value={project.progress} className={`h-1.5 ${project.status === "Completed" ? "[&>div]:bg-slate-400" : "[&>div]:bg-teal-500"}`} />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </section>

            {/* --- CONTACT PERSONS SECTION --- */}
            <section className="space-y-6 mb-16">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-3">
                  <div>
                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Contact Persons</h3>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Primary stakeholders and representatives</p>
                  </div>
                  {isContactsLoading && <Loader2 size={16} className="animate-spin text-slate-400" />}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsContactModalOpen(true)}
                  className="h-9 text-xs font-bold rounded-lg px-4 gap-2 border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100 transition-all"
                >
                  <UserPlus className="h-3.5 w-3.5" /> Add Contact
                </Button>
              </div>

              {contacts.length === 0 ? (
                <div className="p-8 border-2 border-dashed border-slate-100 rounded-2xl flex flex-col items-center justify-center gap-3 text-center">
                  <p className="text-xs text-slate-400 font-medium italic flex justify-center items-center">No contacts registered for this customer.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {contacts.map((contact) => (
                    <div key={contact.id} className={`group relative p-6 rounded-2xl border transition-all ${contact.isPrimary ? "border-slate-200 bg-slate-50/50" : "border-slate-200 bg-slate-50/50 hover:border-slate-300"}`}>
                      <div className="flex items-start justify-between mb-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-slate-900">{contact.name || "—"}</p>
                            {contact.isPrimary && <Badge className="bg-teal-100 text-teal-700 border-none text-[9px] font-black uppercase h-4 px-1.5">Primary</Badge>}
                          </div>
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none">{contact.role}</p>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {!contact.isPrimary && <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-teal-600 hover:bg-white" onClick={() => handleSetPrimary(contact.id)}><Star size={14} /></Button>}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-slate-400 hover:text-teal-600 hover:bg-white"
                            onClick={() => {
                              setSelectedContact(contact)
                              setIsContactEditModalOpen(true)
                            }}
                          >
                            <IconPencil size={14} />
                          </Button>
                          <Popover
                            open={deleteOpenId === contact.id}
                            onOpenChange={(open) => setDeleteOpenId(open ? contact.id : null)}
                          >
                            <PopoverTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-white">
                                <Trash2 size={14} />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-56 p-4 shadow-xl border-muted-foreground/10" align="end">
                              <div className="space-y-3">
                                <div className="space-y-1">
                                  <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Delete Contact</h4>
                                  <p className="text-[11px] text-muted-foreground leading-normal font-medium">Are you sure you want to delete this person? This action cannot be undone.</p>
                                </div>
                                <div className="flex items-center gap-2 pt-1">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                                    onClick={() => setDeleteOpenId(null)}
                                  >
                                    Cancel
                                  </Button>
                                  <Button
                                    variant="destructive"
                                    disabled={deleteLoading}
                                    size="sm"
                                    className="h-7 text-[10px] bg-[#EA9697]! font-bold px-3 shadow-sm"
                                    onClick={() => handleDeleteContact(contact.id)}
                                  >
                                    Delete
                                  </Button>
                                </div>
                              </div>
                            </PopoverContent>
                          </Popover>
                        </div>
                      </div>
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2.5 text-[13px] text-slate-600"><Mail size={14} className="text-slate-300" /><span className="truncate">{contact.email || "—"}</span></div>
                        <div className="flex items-center gap-2.5 text-[13px] text-slate-600"><Phone size={14} className="text-slate-300" />{contact.phone || "—"}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
            <section className="space-y-6 mb-16 relative">
              <div className="flex items-center gap-3 border-b pb-3">
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Bank Details</h3>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Financial and remittance information</p>
                </div>
                {isActionLoading && <Loader2 size={16} className="animate-spin text-slate-400" />}
                <div className="ml-auto">
                  {selectedCustomer && <CustomerEditBank data={selectedCustomer} />}
                </div>
              </div>

              {selectedCustomer?.bankDetails ? (
                <Card className="rounded-2xl border border-slate-200 bg-slate-50/50">
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-6">
                      <div>
                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Bank Name</Label>
                        <p className="text-sm font-bold text-slate-900">{selectedCustomer?.bankDetails?.bankName || "—"}</p>
                      </div>
                      <div>
                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Account Name</Label>
                        <p className="text-sm font-bold text-slate-900">{selectedCustomer?.bankDetails?.accountName || "—"}</p>
                      </div>
                      <div>
                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Account Number</Label>
                        <p className="text-sm font-mono font-bold text-slate-900 tracking-wider bg-slate-100/50 w-fit px-2 py-0.5 rounded leading-relaxed">
                          {selectedCustomer?.bankDetails?.accountNumber || "—"}
                        </p>
                      </div>
                      <div>
                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">IBS / Routing Code</Label>
                        <p className="text-sm font-mono font-bold text-slate-900 uppercase">
                          {selectedCustomer?.bankDetails?.ibsRoutingCode || "—"}
                        </p>
                      </div>
                      <div>
                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">IFSC Code</Label>
                        <p className="text-sm font-mono font-bold text-slate-900 uppercase">
                          {selectedCustomer?.bankDetails?.swiftOrIfscCode || "—"}
                        </p>
                      </div>
                      <div>
                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">SWIFT Code</Label>
                        <p className="text-sm font-mono font-bold text-slate-900 uppercase">
                          {selectedCustomer?.bankDetails?.swiftCode || "—"}
                        </p>
                      </div>
                      {/* <div>
                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Tax ID</Label>
                        <p className="text-sm font-mono font-bold text-slate-900 uppercase">
                          {selectedCustomer?.bankDetails?.taxId || "—"}
                        </p>
                      </div> */}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="p-8 border-2 border-dashed border-slate-100 rounded-2xl flex flex-col items-center justify-center gap-3 text-center">
                  <p className="text-xs text-slate-400 font-medium italic flex justify-center items-center">No bank details registered for this customer.</p>
                </div>
              )}
            </section>
            {/* --- INVOICE HISTORY SECTION --- */}
            <section className="space-y-6">
              <div className="flex items-end justify-between border-b pb-3">
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Invoice History</h3>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Billing and payment records</p>
                </div>
                <div className="flex gap-6 border-l border-slate-100 pl-6">
                  <div className="text-right">
                    <p className="text-[9px] font-black uppercase text-red-400 tracking-widest">Overdue</p>
                    <p className="text-sm font-bold text-red-600">{invoices.filter(i => i.status === "Overdue").length} Pending</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Total Outstanding</p>
                    <p className="text-sm font-bold text-slate-900">{fmt(invoices.reduce((acc, curr) => acc + curr.outstandingFund, 0))}</p>
                  </div>
                </div>
              </div>

              <div className="w-full flex flex-col border-none overflow-hidden">
                <Table className="border-0">
                  <TableHeader className="bg-slate-50/80">
                    <TableRow className="border-b border-slate-200">
                      <TableHead className="pl-6 h-10 text-xs font-bold text-slate-500 uppercase tracking-wider">Invoice & Project</TableHead>
                      <TableHead className="h-10 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Status</TableHead>
                      <TableHead className="h-10 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Claimed Fund</TableHead>
                      <TableHead className="h-10 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Received Fund</TableHead>
                      <TableHead className="h-10 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Outstanding Fund</TableHead>
                      <TableHead className="pr-6 h-10 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoices.map((invoice) => (
                      <TableRow key={invoice.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/40">
                        <TableCell className="pl-6 py-4">
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-2">
                              <FileText size={14} className="text-slate-400" />
                              <span className="font-bold text-sm text-slate-900">{invoice.invoiceNo}</span>
                            </div>
                            <span className="text-[11px] text-slate-500 font-medium ml-5">{invoice.projectName}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge className={`text-[10px] font-bold uppercase border-none rounded px-2 py-0.5 ${invoice.status === 'Paid' ? 'bg-teal-50 text-teal-700' :
                            invoice.status === 'Overdue' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-500'
                            }`}>
                            {invoice.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="text-xs font-bold text-slate-400">{fmt(invoice.claimedFund)}</span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="text-xs font-bold text-slate-600">{fmt(invoice.receivedFund)}</span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="text-sm font-black text-slate-900">{fmt(invoice.outstandingFund)}</span>
                        </TableCell>
                        <TableCell className="pr-6 text-center">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-900 hover:bg-slate-100">
                            <Download size={14} />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </section>

            {/* --- ADD CONTACT MODAL --- */}
            <CustomerAddContact
              isOpen={isContactModalOpen}
              onOpenChange={setIsContactModalOpen}
              customer_id={customerId}
            />
            <CustomerContactEdit
              isOpen={isContactEditModalOpen}
              onOpenChange={setIsContactEditModalOpen}
              customer_id={customerId}
              data={selectedContact}
            />

          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}