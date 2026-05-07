
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IconActivity, IconEye, IconCurrencyDollar, IconTruckDelivery, IconShieldCheck, IconFileCheck } from "@tabler/icons-react";

interface ActivityItem {
  id: number
  action: string
  module: string
  resource_id: string
  resource_name: string
  description: string
  created_at: string
  employee: { id: number; name: string; role: string; profile_pic: string }
}

interface ActivityCardProps {
  activities?: ActivityItem[]
}

function getInitials(name: string): string {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
}

function getIcon(module: string) {
  switch (module.toLowerCase()) {
    case "purchaseorder": return <IconCurrencyDollar className="size-3" />
    case "asset": return <IconTruckDelivery className="size-3" />
    case "scope": return <IconShieldCheck className="size-3" />
    case "subscope": return <IconFileCheck className="size-3" />
    default: return <IconActivity className="size-3" />
  }
}

function getType(module: string): string {
  return module.toLowerCase() === "purchaseorder" ? "revenue" : "default"
}

function formatDateLabel(dateStr: string): string {
  const d = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  if (d.toDateString() === today.toDateString()) return "Today"
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday"
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "short" })
}

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit", hour12: false })
}

export default function ActivityCard({ activities = [] }: ActivityCardProps) {
  const navigate = useNavigate()
  const activityGroups = useMemo(() => {
    const map = new Map<string, { date: string; label: string; items: ActivityItem[] }>()
    for (const item of activities) {
      const d = new Date(item.created_at)
      const key = d.toDateString()
      if (!map.has(key)) map.set(key, { date: key, label: formatDateLabel(item.created_at), items: [] })
      map.get(key)!.items.push(item)
    }
    return Array.from(map.values())
  }, [activities])

  return (
    <Card className="w-full bg-white flex flex-col h-full overflow-hidden">
      <CardHeader className="border-b border-gray-100 flex flex-row items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <CardTitle className="text-xl font-bold">Project Activity</CardTitle>
        </div>
        <button className="text-gray-300 hover:text-black transition-colors">
          <span className="text-lg">⋮</span>
        </button>
      </CardHeader>

      <CardContent className="p-0 flex flex-1 flex-col min-h-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <div className="flex flex-col gap-3 flex-1 min-h-0 overflow-y-auto scrollbar-hide">
            {activityGroups.length === 0 ? (
              <p className="text-[11px] text-gray-400 text-center py-8">No recent activity</p>
            ) : activityGroups.map((group, groupIdx) => (
              <div key={group.date} className="flex flex-col">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                  <span>{group.label}</span>
                  <div className="flex-1 h-px bg-gray-50" />
                </h3>
                <div className="flex flex-col">
                  {group.items.map((item, itemIdx) => (
                    <div key={item.id} className="relative flex gap-2 py-2 last:pb-2">
                      {!(groupIdx === activityGroups.length - 1 && itemIdx === group.items.length - 1) && (
                        <div className="absolute left-3.75 top-8 bottom-0 w-px bg-gray-100" />
                      )}
                      <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white border border-gray-200 shadow-sm">
                        <span className="text-[9px] font-bold text-gray-900 uppercase">{getInitials(item.employee.name)}</span>
                        <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-gray-900 border-2 border-white flex items-center justify-center text-white">
                          {getIcon(item.module)}
                        </div>
                      </div>
                      <div className="flex flex-col justify-center gap-0.5">
                        <p className="text-[13px] text-gray-900 leading-snug">
                          <span className="font-bold">{item.employee.name}</span>{" "}
                          <span className="text-gray-500 font-medium">
                            {item.description
                              ? item.description.charAt(0).toLowerCase() + item.description.slice(1)
                              : `${item.action.replace("_", " ").toLowerCase()} ${item.module}${item.resource_name ? ` — ${item.resource_name}` : ""}`}
                          </span>
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-gray-400 tabular-nums uppercase tracking-tighter">
                            {formatTime(item.created_at)}
                          </span>
                          {getType(item.module) === "revenue" && (
                            <span className="text-[9px] font-black text-black bg-gray-100 px-1.5 py-0.5 rounded uppercase">
                              Financial update
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 pb-6 pt-2 shrink-0 bg-white">
          <button onClick={() => navigate("/activity")} className="group w-full flex items-center justify-center gap-2 border border-dashed border-gray-200 py-3 rounded-xl hover:border-gray-900 hover:bg-gray-50 transition-all duration-200">
            <IconEye className="size-3.5 text-gray-400 group-hover:text-gray-900" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 group-hover:text-gray-900">
              All Activity Log
            </span>
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
