import { useEffect, useRef, useState } from "react"
import { api } from "@/services/EventService"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
    IconPlus,
    IconTrash,
    IconEdit,
    IconLoader2,
    IconInfoSquareRounded,
    IconSearch,
    IconGripVertical,
} from "@tabler/icons-react"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    DndContext,
    PointerSensor,
    useSensor,
    useSensors,
    closestCenter,
    type DragEndEvent,
} from "@dnd-kit/core"
import {
    SortableContext,
    useSortable,
    verticalListSortingStrategy,
    arrayMove,
} from "@dnd-kit/sortable"
import { toast } from "sonner"

interface Employee {
    id: number
    name: string
    role: string
    profilePic?: string
}

interface ApprovalPhase {
    id: number
    phase: number
    employee_id: number
    role: string
    employee: Employee
}

// ── Searchable employee select ────────────────────────────────────────────────
function EmployeeSelect({
    value,
    onChange,
    employees,
}: {
    value: string
    onChange: (val: string) => void
    employees: Employee[]
}) {
    const [search, setSearch] = useState("")
    const [open, setOpen] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    const filtered = employees.filter(
        (e) =>
            e.name.toLowerCase().includes(search.toLowerCase()) ||
            (e.role || "").toLowerCase().includes(search.toLowerCase())
    )

    const selected = employees.find((e) => e.id.toString() === value)

    return (
        <Select
            open={open}
            onOpenChange={(o) => { setOpen(o); if (!o) setSearch("") }}
            value={value}
            onValueChange={() => {}}
        >
            <SelectTrigger className="h-11 rounded" onClick={() => setOpen(true)}>
                {selected ? (
                    <div className="flex items-center gap-2.5">
                        <div className="h-6 w-6 rounded-md bg-primary/5 flex items-center justify-center text-[9px] font-black text-primary shrink-0">
                            {selected.name.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="text-sm font-semibold">{selected.name}</span>
                    </div>
                ) : (
                    <SelectValue placeholder="Search and select an employee..." />
                )}
            </SelectTrigger>
            <SelectContent className="p-0 rounded shadow-2xl" onCloseAutoFocus={(e) => e.preventDefault()}>
                <div className="p-2 border-b border-slate-100 sticky top-0 bg-white z-10" onClick={(e) => e.stopPropagation()}>
                    <div className="relative">
                        <IconSearch className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                        <Input
                            ref={inputRef}
                            placeholder="Search employee..."
                            className="h-8 pl-8 text-xs focus-visible:ring-1"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            autoFocus
                        />
                    </div>
                </div>
                <div className="py-1 max-h-52 overflow-y-auto">
                    {filtered.length > 0 ? (
                        filtered.map((emp) => (
                            <div
                                key={emp.id}
                                className="flex items-center gap-3 px-3 py-2 hover:bg-slate-50 cursor-pointer"
                                onClick={() => { onChange(emp.id.toString()); setOpen(false); setSearch("") }}
                            >
                                <div className="h-7 w-7 rounded-lg bg-primary/5 flex items-center justify-content-center flex items-center justify-center text-[10px] font-black text-primary shrink-0">
                                    {emp.name.slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <p className={`text-sm font-semibold ${value === emp.id.toString() ? "text-primary" : "text-slate-900"}`}>
                                        {emp.name}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">
                                        {emp.role || "Employee"}
                                    </p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="px-3 py-4 text-center text-[11px] text-slate-400 italic">No employees found</p>
                    )}
                </div>
            </SelectContent>
        </Select>
    )
}

// ── Sortable stage row ────────────────────────────────────────────────────────
function SortableStageRow({
    phase,
    isLast,
    deleting,
    deletePopoverOpenId,
    onEdit,
    onDelete,
    onInsertAfter,
    onSetDeletePopover,
}: {
    phase: ApprovalPhase
    isLast: boolean
    deleting: number | null
    deletePopoverOpenId: number | null
    onEdit: (phase: ApprovalPhase) => void
    onDelete: (phase: ApprovalPhase) => void
    onInsertAfter: (afterPhase: number) => void
    onSetDeletePopover: (id: number | null) => void
}) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: phase.id })

    const initials = phase.employee?.name
        ? phase.employee.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
        : "?"

    // Only translate Y — no scale, so card never stretches
    const cardStyle = {
        transform: transform ? `translate3d(0, ${transform.y}px, 0)` : undefined,
        transition,
        opacity: isDragging ? 0.4 : 1,
    }

    return (
        <div>
            {/* Badge + Card row — 60px tall */}
            <div className="grid" style={{ gridTemplateColumns: "60px 1fr", height: 60 }}>
                {/* Badge cell — always static, never moves during drag */}
                <div className="flex items-center justify-center">
                    <div
                        className="w-[34px] h-[34px] rounded-full bg-slate-900 text-white flex items-center justify-center text-[13px] font-black z-10 shrink-0"
                        style={{ boxShadow: "0 0 0 4px #f8fafc" }}
                    >
                        {phase.phase}
                    </div>
                </div>

                {/* Card cell — only this part moves during drag */}
                <div
                    ref={setNodeRef}
                    style={cardStyle}
                    className="flex items-center"
                >
                    <div
                        className="group flex flex-1 items-center gap-3 px-3.5 py-2.5 bg-white border border-slate-100/80 rounded-xl shadow-sm hover:shadow-md hover:border-slate-200 transition-shadow"
                        style={{ cursor: isDragging ? "grabbing" : "grab" }}
                        {...attributes}
                        {...listeners}
                    >
                        {/* Drag handle (visual only — whole card is draggable) */}
                        <span className="text-slate-300 group-hover:text-slate-400 shrink-0">
                            <IconGripVertical className="h-4 w-4" />
                        </span>

                        {/* Avatar */}
                        <div className="h-[34px] w-[34px] rounded-lg bg-slate-100 text-slate-700 text-[11px] font-black flex items-center justify-center shrink-0 border border-slate-200">
                            {initials}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-bold text-slate-900 leading-tight truncate">
                                {phase.employee?.name || "Unknown"}
                            </p>
                            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 mt-0.5">
                                {phase.role || phase.employee?.role || "—"}
                            </p>
                        </div>

                        {/* Hover actions — stop drag propagation on button clicks */}
                        <div
                            className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            onPointerDown={(e) => e.stopPropagation()}
                        >
                            <button
                                className="w-7 h-7 rounded-[7px] flex items-center justify-center cursor-pointer text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                                onClick={(e) => { e.stopPropagation(); onEdit(phase) }}
                            >
                                <IconEdit className="h-[13px] w-[13px]" />
                            </button>
                            <Popover
                                open={deletePopoverOpenId === phase.id}
                                onOpenChange={(open) => onSetDeletePopover(open ? phase.id : null)}
                            >
                                <PopoverTrigger asChild>
                                    <button
                                        className="w-7 h-7 rounded-[7px] flex items-center justify-center cursor-pointer text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                                        disabled={deleting === phase.id}
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        {deleting === phase.id
                                            ? <IconLoader2 className="h-[13px] w-[13px] animate-spin" />
                                            : <IconTrash className="h-[13px] w-[13px]" />
                                        }
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent
                                    side="left"
                                    align="start"
                                    className="w-64 p-4 shadow-xl border-muted-foreground/10"
                                    onInteractOutside={(e) => e.preventDefault()}
                                >
                                    <div className="space-y-3">
                                        <div className="space-y-1">
                                            <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Remove Stage</h4>
                                            <p className="text-[11px] text-muted-foreground leading-normal font-medium">
                                                Are you sure you want to remove <strong>{phase.employee?.name}</strong> from the approval sequence?
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 pt-1 justify-end">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                                                onClick={() => onSetDeletePopover(null)}
                                                disabled={deleting === phase.id}
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                className="h-7 text-[10px] bg-[#EA9697]! hover:bg-[#e05555]/90! font-bold px-3 shadow-sm"
                                                onClick={() => onDelete(phase)}
                                                disabled={deleting === phase.id}
                                            >
                                                {deleting === phase.id && <IconLoader2 className="mr-1.5 h-3 w-3 animate-spin" />}
                                                Remove
                                            </Button>
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        </div>
                    </div>
                </div>
            </div>

            {/* Connector row with insert button — 44px tall, only between stages */}
            {!isLast && (
                <div className="grid" style={{ gridTemplateColumns: "60px 1fr", height: 44 }}>
                    <div className="flex flex-col items-center">
                        {/* Line top */}
                        <div className="w-0.5 bg-slate-200 flex-1" />
                        {/* Insert button */}
                        <button
                            className="w-[22px] h-[22px] rounded-full border border-slate-300 bg-white text-slate-500 flex items-center justify-center text-base font-medium leading-none hover:border-slate-900 hover:text-slate-900 transition-colors shrink-0 z-10"
                            onClick={() => onInsertAfter(phase.phase + 1)}
                            title="Insert stage here"
                        >
                            +
                        </button>
                        {/* Line bottom */}
                        <div className="w-0.5 bg-slate-200 flex-1" />
                    </div>
                    <div />
                </div>
            )}
        </div>
    )
}

// ── Main component ────────────────────────────────────────────────────────────
export function POApprovalSettings() {
    const [phases, setPhases] = useState<ApprovalPhase[]>([])
    const [employees, setEmployees] = useState<Employee[]>([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [deleting, setDeleting] = useState<number | null>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingPhase, setEditingPhase] = useState<ApprovalPhase | null>(null)
    const [insertAtPhase, setInsertAtPhase] = useState<number | null>(null)
    const [selectedEmployeeId, setSelectedEmployeeId] = useState("")
    const [deletePopoverOpenId, setDeletePopoverOpenId] = useState<number | null>(null)

    const userId = localStorage.getItem("userId")

    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

    useEffect(() => { fetchInitialData() }, [])

    const fetchInitialData = async () => {
        setLoading(true)
        try {
            const [phasesRes, employeesRes] = await Promise.all([
                api.getEvents(`/api/v1/users/${userId}/purchase/approval`),
                api.getEvents(`/api/v1/users/${userId}/employee`)
            ])
            if (phasesRes.data.success) {
                setPhases(phasesRes.data.data.sort((a: ApprovalPhase, b: ApprovalPhase) => a.phase - b.phase))
            }
            if (employeesRes.data.success) {
                setEmployees(employeesRes.data.response.employees || [])
            }
        } catch (error) {
            console.error("Error fetching approval settings:", error)
            toast.error("Failed to load approval settings")
        } finally {
            setLoading(false)
        }
    }

    const handleOpenDialog = (phase?: ApprovalPhase, insertAt?: number) => {
        setInsertAtPhase(insertAt ?? null)
        if (phase) {
            setEditingPhase(phase)
            setSelectedEmployeeId(phase.employee_id.toString())
        } else {
            setEditingPhase(null)
            setSelectedEmployeeId("")
        }
        setIsDialogOpen(true)
    }

    const handleCloseDialog = () => {
        setIsDialogOpen(false)
        setEditingPhase(null)
        setInsertAtPhase(null)
        setSelectedEmployeeId("")
    }

    const handleSubmit = async () => {
        if (!selectedEmployeeId) {
            toast.error("Please select an approver")
            return
        }
        setSubmitting(true)
        try {
            if (editingPhase) {
                const res = await api.patchEvent(
                    `/api/v1/users/${userId}/purchase/approval/${editingPhase.id}/update`,
                    { employee_id: parseInt(selectedEmployeeId), phase: editingPhase.phase }
                )
                if (!res.data.success) throw new Error(res.data.message)
                toast.success("Stage updated")
            } else if (insertAtPhase !== null) {
                // Backend shifts subsequent phases automatically when phase is provided
                const res = await api.postEvents(
                    `/api/v1/users/${userId}/purchase/approval`,
                    { employee_id: parseInt(selectedEmployeeId), phase: insertAtPhase }
                )
                if (!res.data.success) throw new Error(res.data.message)
                toast.success("Stage inserted")
            } else {
                // No phase = backend appends at end
                const res = await api.postEvents(
                    `/api/v1/users/${userId}/purchase/approval`,
                    { employee_id: parseInt(selectedEmployeeId) }
                )
                if (!res.data.success) throw new Error(res.data.message)
                toast.success("Stage added")
            }
            handleCloseDialog()
            fetchInitialData()
        } catch (error: any) {
            toast.error(error?.message || "Failed to save changes")
        } finally {
            setSubmitting(false)
        }
    }

    const handleDelete = async (phaseToDelete: ApprovalPhase) => {
        setDeleting(phaseToDelete.id)
        try {
            const res = await api.deleteEvents(
                `/api/v1/users/${userId}/purchase/approval/${phaseToDelete.id}/delete`
            )
            if (!res.data.success) { toast.error("Failed to delete stage"); return }
            toast.success("Stage removed")
            setDeletePopoverOpenId(null)
            fetchInitialData()
        } catch {
            toast.error("Failed to delete stage")
        } finally {
            setDeleting(null)
        }
    }

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event
        if (!over || active.id === over.id) return
        const oldIndex = phases.findIndex(p => p.id === active.id)
        const newIndex = phases.findIndex(p => p.id === over.id)
        // Optimistic local reorder for smooth UI
        const reordered = arrayMove(phases, oldIndex, newIndex).map((p, i) => ({ ...p, phase: i + 1 }))
        setPhases(reordered)
        const movedPhase = reordered[newIndex]
        try {
            // Only PATCH the moved item with its new phase — backend cascades the rest
            const res = await api.patchEvent(
                `/api/v1/users/${userId}/purchase/approval/${movedPhase.id}/update`,
                { employee_id: movedPhase.employee_id, phase: movedPhase.phase }
            )
            if (!res.data.success) throw new Error()
            fetchInitialData()
        } catch {
            toast.error("Failed to save new order")
            fetchInitialData()
        }
    }

    const dialogPhaseNumber = editingPhase?.phase ?? (insertAtPhase ?? phases.length + 1)

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20 gap-3">
                <IconLoader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                <span className="text-sm text-muted-foreground font-medium">Loading approval workflow...</span>
            </div>
        )
    }

    return (
        <div className="space-y-6 pb-8">
            {/* Add Stage button */}
            <div className="flex justify-end">
                <Button size="sm" onClick={() => handleOpenDialog()} className="gap-2 font-bold shadow-sm">
                    <IconPlus className="h-4 w-4" />
                    Add Stage
                </Button>
            </div>

            {phases.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-slate-100 rounded-xl text-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-slate-50 flex items-center justify-center">
                        <IconPlus className="h-5 w-5 text-slate-400" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-slate-700">No approval stages configured</p>
                        <p className="text-xs text-muted-foreground mt-1">Add stages to activate the purchase order approval workflow.</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => handleOpenDialog()} className="font-bold">
                        Add First Stage
                    </Button>
                </div>
            ) : (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={phases.map(p => p.id)} strategy={verticalListSortingStrategy}>
                        <div>
                            {phases.map((phase, idx) => (
                                <SortableStageRow
                                    key={phase.id}
                                    phase={phase}
                                    isLast={idx === phases.length - 1}
                                    deleting={deleting}
                                    deletePopoverOpenId={deletePopoverOpenId}
                                    onEdit={(p) => handleOpenDialog(p)}
                                    onDelete={handleDelete}
                                    onInsertAfter={(at) => handleOpenDialog(undefined, at)}
                                    onSetDeletePopover={setDeletePopoverOpenId}
                                />
                            ))}

                            {/* Append row — matches mockup exactly */}
                            <div className="grid" style={{ gridTemplateColumns: "60px 1fr", height: 52 }}>
                                <div className="flex flex-col items-center">
                                    {/* Line from last stage down to circle */}
                                    <div className="w-0.5 bg-slate-200 flex-1" />
                                    <button
                                        className="w-[34px] h-[34px] cursor-pointer rounded-full border border-dashed border-slate-300 bg-slate-50 text-slate-400 flex items-center justify-center hover:border-slate-900 hover:text-slate-900 transition-colors shrink-0 z-10"
                                        style={{ boxShadow: "0 0 0 4px #f8fafc" }}
                                        onClick={() => handleOpenDialog()}
                                    >
                                        <IconPlus className="h-4 w-4" />
                                    </button>
                                    {/* No line below */}
                                    <div className="flex-1" />
                                </div>
                                <div
                                    className="flex items-center "
                                  
                                >
                                    <span className="text-[12px] font-semibold cursor-default text-slate-400 ml-3.5 group-hover:text-slate-900 transition-colors">
                                        Add new stage at the end
                                    </span>
                                </div>
                            </div>
                        </div>
                    </SortableContext>
                </DndContext>
            )}

            {/* Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={(open) => { if (!open) handleCloseDialog() }}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                            Approval Workflow
                        </p>
                        <DialogTitle className="text-lg font-bold">
                            {editingPhase ? "Edit Approval Stage" : insertAtPhase !== null ? "Insert Approval Stage" : "Add Approval Stage"}
                        </DialogTitle>
                        <DialogDescription>
                            {editingPhase
                                ? "Change the approver assigned to this stage."
                                : "Select the employee to add as the next approver in the sequence."}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-2">
                        {/* Auto-assigned stage badge */}
                        <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 border border-slate-100 rounded-md">
                            <div className="h-9 w-9 rounded-lg bg-slate-200 flex items-center justify-center font-black text-base text-slate-700 shrink-0">
                                {dialogPhaseNumber}
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                    Auto-assigned stage
                                </p>
                                <p className="text-xs text-slate-600 mt-0.5">
                                    {editingPhase
                                        ? `This approver holds Stage ${editingPhase.phase} in the sequence`
                                        : insertAtPhase !== null
                                            ? `Will be inserted as Stage ${insertAtPhase} in the sequence`
                                            : `Will be added as Stage ${dialogPhaseNumber} in the sequence`}
                                </p>
                            </div>
                        </div>

                        {/* Searchable employee select */}
                        <div className="space-y-1.5">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                Assigned Approver
                            </Label>
                            <EmployeeSelect
                                value={selectedEmployeeId}
                                onChange={setSelectedEmployeeId}
                                employees={employees}
                            />
                        </div>

                        {/* Info note */}
                        <div className="flex items-start gap-2.5 px-3 py-2.5 bg-slate-50 border border-slate-100 rounded-lg">
                            <span className="text-muted-foreground/30 text-sm mt-0.5"><IconInfoSquareRounded /></span>
                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                                The assigned approver will be notified for all purchase orders pending their verification.
                            </p>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={handleCloseDialog} className="font-bold text-xs">
                            Cancel
                        </Button>
                        <Button onClick={handleSubmit} disabled={submitting} className="font-bold gap-2">
                            {submitting && <IconLoader2 className="h-3.5 w-3.5 animate-spin" />}
                            {editingPhase ? "Save Changes" : insertAtPhase !== null ? "Insert Stage" : "Add Stage"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
