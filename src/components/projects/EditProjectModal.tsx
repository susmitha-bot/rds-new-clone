import { useState, useEffect } from "react"
import { Loader2, CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { useAppDispatch } from "@/store/hooks"
import { updateProject, fetchProjectDetail } from "@/store/slices/projectSlice"
import { toast } from "sonner"
import type { Project } from "@/types/project"

interface Props {
  open: boolean
  onClose: () => void
  project: Project
}

const FIELD_LABEL = "text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block"

export default function EditProjectModal({ open, onClose, project }: Props) {
  const dispatch = useAppDispatch()
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    projectTitle: "",
    projectShortWord: "",
    industryType: "",
    priority: "",
    address: "",
    projectDescription: "",
    contractAmount: 0,
    indianBudget: 0,
    visibilityPercentage: 0,
  })
  const [startDate, setStartDate] = useState<Date | undefined>(undefined)
  const [endDate, setEndDate] = useState<Date | undefined>(undefined)

  const parseProjectDate = (d: string | null | undefined): Date | undefined => {
    if (!d || d.startsWith("0001-01-01")) return undefined
    const parsed = new Date(d)
    return isNaN(parsed.getTime()) ? undefined : parsed
  }

  useEffect(() => {
    if (!project || !open) return
    setForm({
      projectTitle: project.projectTitle || "",
      projectShortWord: project.projectShortWord || "",
      industryType: project.industryType || "",
      priority: project.priority || "",
      address: project.address || "",
      projectDescription: project.projectDescription || "",
      contractAmount: project.contractAmount || 0,
      indianBudget: project.indianBudget || 0,
      visibilityPercentage: project.visibilityPercentage || 0,
    })
    setStartDate(parseProjectDate(project.startDate))
    setEndDate(parseProjectDate(project.endDate))
  }, [project, open])

  const set = (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm(prev => ({ ...prev, [key]: e.target.value }))

  const handleSave = async () => {
    if (!form.projectTitle.trim()) {
      toast.error("Project title is required")
      return
    }
    setSaving(true)
    try {
      const payload = {
        projectTitle: form.projectTitle,
        projectShortWord: form.projectShortWord,
        industryType: form.industryType,
        priority: form.priority,
        address: form.address,
        projectDescription: form.projectDescription,
        contractAmount: Number(form.contractAmount),
        indianBudget: Number(form.indianBudget),
        visibilityPercentage: Number(form.visibilityPercentage),
        startDate: startDate ? startDate.toISOString() : undefined,
        endDate: endDate ? endDate.toISOString() : undefined,
      }
      const formData = new FormData()
      formData.append("data", JSON.stringify(payload))
      await dispatch(updateProject({ projectId: project.id, payload: formData })).unwrap()
      await dispatch(fetchProjectDetail({ id: String(project.id) }))
      toast.success("Project updated successfully")
      onClose()
    } catch (err: any) {
      toast.error(err || "Failed to update project")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose() }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold uppercase tracking-wider text-slate-900">
            Edit Project
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Title + Short Code */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className={FIELD_LABEL}>Project Title *</Label>
              <Input className="h-11 rounded-xl" value={form.projectTitle} onChange={set("projectTitle")} placeholder="Project title" />
            </div>
            <div>
              <Label className={FIELD_LABEL}>Short Code</Label>
              <Input className="h-11 rounded-xl font-mono tracking-wider" value={form.projectShortWord} onChange={set("projectShortWord")} placeholder="e.g. MLC" />
            </div>
          </div>

          {/* Industry + Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className={FIELD_LABEL}>Industry Type</Label>
              <Input className="h-11 rounded-xl" value={form.industryType} onChange={set("industryType")} placeholder="e.g. Construction" />
            </div>
            <div>
              <Label className={FIELD_LABEL}>Priority</Label>
              <Select value={form.priority} onValueChange={(v) => setForm(prev => ({ ...prev, priority: v }))}>
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Address */}
          <div>
            <Label className={FIELD_LABEL}>Site Address</Label>
            <Input className="h-11 rounded-xl" value={form.address} onChange={set("address")} placeholder="Project location / site address" />
          </div>

          {/* Description */}
          <div>
            <Label className={FIELD_LABEL}>Description</Label>
            <Textarea
              className="rounded-xl min-h-[100px] resize-none"
              value={form.projectDescription}
              onChange={set("projectDescription")}
              placeholder="Project overview..."
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className={FIELD_LABEL}>Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full h-11 rounded-xl justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4 text-slate-400" />
                    {startDate ? format(startDate, "dd MMM yyyy") : <span className="text-slate-400">Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={setStartDate}
                    defaultMonth={startDate ?? new Date(2026, 2)}
                    captionLayout="dropdown"
                    fromYear={2020}
                    toYear={2035}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <Label className={FIELD_LABEL}>End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full h-11 rounded-xl justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4 text-slate-400" />
                    {endDate ? format(endDate, "dd MMM yyyy") : <span className="text-slate-400">Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={setEndDate}
                    defaultMonth={endDate ?? new Date(2026, 2)}
                    captionLayout="dropdown"
                    fromYear={2020}
                    toYear={2035}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Financials */}
          <div className="pt-1 border-t border-slate-100">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4">Financial Details</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label className={FIELD_LABEL}>Contract Amount</Label>
                <Input type="number" className="h-11 rounded-xl" value={form.contractAmount} onChange={set("contractAmount")} min={0} />
              </div>
              <div>
                <Label className={FIELD_LABEL}>Indian Budget (INR)</Label>
                <Input type="number" className="h-11 rounded-xl" value={form.indianBudget} onChange={set("indianBudget")} min={0} />
              </div>
              <div>
                <Label className={FIELD_LABEL}>Visibility %</Label>
                <Input type="number" className="h-11 rounded-xl" value={form.visibilityPercentage} onChange={set("visibilityPercentage")} min={0} max={100} />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 pt-2 border-t border-slate-100">
          <Button variant="ghost" className="text-xs font-bold text-slate-500" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            className="bg-slate-900 text-white hover:bg-slate-800 gap-2 font-bold text-xs"
            onClick={handleSave}
            disabled={saving}
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
