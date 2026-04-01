"use client"

import React, { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import {
  Globe,
  Mail,
  Phone,
  Plus,
  Trash2,
  Star,
  FileText,
  Download
} from "lucide-react"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { TableBody, TableCell, TableHead, TableHeader, TableRow, Table } from "@/components/ui/table"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCustomerById } from "@/store/slices/customerSlice"


export default function CustomerDetailPage() {
  const navigate = useNavigate()

  const dispatch = useAppDispatch();
  const { selectedCustomer } = useAppSelector((state) => state.customer)

  const { id } = useParams()
  const customerId = Number(id)

  const fetchCustomerDetails = async () => {
    await dispatch(fetchCustomerById(customerId))
  }

  useEffect(() => {
    fetchCustomerDetails()
  }, [])

  // Contacts state initialized from selectedCustomer, falls back to empty array
  const [contacts, setContacts] = useState<typeof selectedCustomer.contacts>([])

  // Sync contacts state when selectedCustomer loads/changes
  useEffect(() => {
    if (selectedCustomer?.contacts) {
      setContacts(selectedCustomer.contacts)
    }
  }, [selectedCustomer])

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
  const [newContact, setNewContact] = useState({ name: "", role: "", email: "", phone: "" })

  const primaryContact = contacts.find(c => c.isPrimary) || contacts[0]

  const fmt = (val: number) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(val)

  // --- HANDLERS ---
  const handleSetPrimary = (id: number) => {
    setContacts(contacts.map(c => ({ ...c, isPrimary: c.id === id })))
  }

  const handleAddContact = () => {
    if (!newContact.name || !newContact.email) return
    const contactToAdd = { ...newContact, id: Date.now(), isPrimary: false, customerId: customerId, image: "" }
    setContacts([...contacts, contactToAdd])
    setNewContact({ name: "", role: "", email: "", phone: "" })
    setIsContactModalOpen(false)
  }

  const handleDeleteContact = (id: number) => {
    if (contacts.length <= 1) return
    setContacts(contacts.filter(c => c.id !== id))
  }

  // Derive address display from selectedCustomer fields
  const addressLine = [selectedCustomer?.addressLine1, selectedCustomer?.addressLine2].filter(Boolean).join(", ")
  const cityState = [selectedCustomer?.city, selectedCustomer?.state].filter(Boolean).join(", ")

  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset className="bg-white">

        <header className="flex h-12 shrink-0 items-center gap-2 px-6 border-b border-slate-50">
          <div className="flex w-full items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 h-4" />
            <nav className="flex items-center gap-2 text-sm">
              <span className="text-slate-400 hover:text-slate-600 cursor-pointer" onClick={() => navigate('/customers')}>
                Customers
              </span>
              <span className="text-300">/</span>
              <span className="font-medium text-slate-900">{selectedCustomer?.orgName}</span>
            </nav>
          </div>
        </header>

        <main className="flex flex-1 flex-col p-8 lg:p-12  max-w-350 w-full mx-auto pb-40">

          {/* --- Identity Section --- */}
          <div className="grid grid-cols-1 lg:grid-cols-[160px_1fr_320px] gap-10 items-start">
            <div className="flex justify-start">
              <Avatar className="h-36 w-36 rounded-2xl border border-slate-100 shadow-sm">
                <AvatarImage src={selectedCustomer?.logo} />
                <AvatarFallback className="bg-slate-50 text-slate-400 text-3xl font-semibold">
                  {selectedCustomer?.orgName?.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{selectedCustomer?.orgName}</h1>
                  <Badge variant="outline" className="text-[10px] uppercase tracking-widest font-semibold text-slate-500 border-slate-200">
                    {selectedCustomer?.type}
                  </Badge>
                  <Badge className="bg-slate-100 text-slate-600 border-slate-200 text-[10px] px-2 font-mono">
                    {selectedCustomer?.shortWord}
                  </Badge>
                </div>
                {selectedCustomer?.website && (
                  <a href={selectedCustomer.website} target="_blank" className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:underline">
                    <Globe size={14} /> {selectedCustomer.website.replace("https://", "")}
                  </a>
                )}
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                {addressLine && <p className="font-medium text-slate-900">{addressLine}</p>}
                {cityState && <p>{cityState}</p>}
                {selectedCustomer?.pincode && <p className="text-slate-400 text-xs">{selectedCustomer.pincode}</p>}
              </div>
            </div>

            <div className="space-y-5 border-l border-slate-100 pl-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-3">Primary Contact</p>
                <p className="font-medium text-slate-900">{primaryContact?.name || "—"}</p>
                <p className="text-xs text-slate-500">{primaryContact?.role}</p>
              </div>
              {primaryContact?.email && (
                <a href={`mailto:${primaryContact.email}`} className="flex items-center gap-2 text-sm text-slate-600 hover:text-indigo-600 transition-colors">
                  <Mail size={14} className="text-slate-400" /> {primaryContact.email}
                </a>
              )}
            </div>
          </div>

          <Separator className="my-10 bg-slate-100" />

          {/* --- PROJECTS LIST SECTION --- */}
          <section className="space-y-4 mb-16">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight px-2">Client Projects</h3>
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
            <div className="flex items-center justify-between px-2">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">Contact Persons</h3>
              <Button onClick={() => setIsContactModalOpen(true)} variant="outline" className="h-9 text-xs font-bold uppercase tracking-wider border-slate-200">
                <Plus size={14} className="mr-2" /> Add Contact
              </Button>
            </div>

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
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-white" onClick={() => handleDeleteContact(contact.id)}><Trash2 size={14} /></Button>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5 text-[13px] text-slate-600"><Mail size={14} className="text-slate-300" /><span className="truncate">{contact.email || "—"}</span></div>
                    <div className="flex items-center gap-2.5 text-[13px] text-slate-600"><Phone size={14} className="text-slate-300" />{contact.phone || "—"}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* --- INVOICE HISTORY SECTION --- */}
          <section className="space-y-6">
            <div className="flex items-end justify-between px-2">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">Invoice History</h3>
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
          <Dialog open={isContactModalOpen} onOpenChange={setIsContactModalOpen}>
            <DialogContent className="sm:max-w-md border-none shadow-2xl rounded-3xl">
              <DialogHeader><DialogTitle className="text-xl font-bold">Add Representative</DialogTitle></DialogHeader>
              <div className="grid gap-5 py-4">
                <div className="grid gap-2"><Label className="text-[10px] font-black uppercase text-slate-400">Full Name</Label>
                  <Input placeholder="Enter name" className="h-11 rounded-xl" value={newContact.name} onChange={(e) => setNewContact({ ...newContact, name: e.target.value })} /></div>
                <div className="grid gap-2"><Label className="text-[10px] font-black uppercase text-slate-400">Role</Label>
                  <Input placeholder="e.g. CEO" className="h-11 rounded-xl" value={newContact.role} onChange={(e) => setNewContact({ ...newContact, role: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2"><Label className="text-[10px] font-black uppercase text-slate-400">Email</Label>
                    <Input placeholder="email@company.com" className="h-11 rounded-xl" value={newContact.email} onChange={(e) => setNewContact({ ...newContact, email: e.target.value })} /></div>
                  <div className="grid gap-2"><Label className="text-[10px] font-black uppercase text-slate-400">Phone</Label>
                    <Input placeholder="+91" className="h-11 rounded-xl" value={newContact.phone} onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })} /></div>
                </div>
              </div>
              <DialogFooter><Button variant="ghost" onClick={() => setIsContactModalOpen(false)}>Cancel</Button>
                <Button className="bg-slate-900 rounded-xl px-8" onClick={handleAddContact}>Save Contact</Button></DialogFooter>
            </DialogContent>
          </Dialog>

        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}