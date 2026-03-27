
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {  IconCurrencyDollar, IconTruckDelivery, IconShieldCheck, IconFileCheck,  IconEye } from "@tabler/icons-react";

const activityGroups = [
  {
    date: "Today",
    items: [
      {
        id: 1,
        user: "Finance Dept",
        initials: "FD",
        action: "Invoice #8821 ($12,400) marked as PAID",
        time: "14:20",
        type: "revenue",
        icon: <IconCurrencyDollar className="size-3" />
      },
      {
        id: 2,
        user: "Site Manager",
        initials: "SM",
        action: "Structural steel shipment received at Site B",
        time: "10:15",
        type: "delivery",
        icon: <IconTruckDelivery className="size-3" />
      }
    ]
  },
  {
    date: "Yesterday",
    items: [
      {
        id: 3,
        user: "Safety Officer",
        initials: "SO",
        action: "Weekly safety audit completed - 0 incidents",
        time: "16:45",
        type: "safety",
        icon: <IconShieldCheck className="size-3" />
      },
      {
        id: 4,
        user: "Project Architect",
        initials: "PA",
        action: "Change Order #05 approved for electrical layout",
        time: "11:30",
        type: "approval",
        icon: <IconFileCheck className="size-3" />
      },
      {
        id: 5,
        user: "Revenue Watch",
        initials: "RW",
        action: "Quarterly milestone reached: $1.2M total revenue",
        time: "09:00",
        type: "revenue",
        icon: <IconCurrencyDollar className="size-3" />
      }
    ]
  }
];

export default function ActivityCard() {
  return (
    <Card className="w-full bg-white flex flex-col h-full overflow-hidden">
      <CardHeader className="border-b border-gray-100 flex flex-row items-center justify-between  shrink-0">
        <div className="flex items-center gap-2">
     
          
           <CardTitle className="text-xl font-bold">Project Activity</CardTitle>
        </div>
        <button className="text-gray-300 hover:text-black transition-colors">
          <span className="text-lg">⋮</span>
        </button>
      </CardHeader>

      <CardContent className="p-0 flex flex-1 flex-col min-h-0 overflow-hidden">
        {/* Scrollable Timeline Area */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <div className="flex flex-col gap-3 max-h-52 2xl:max-h-96 overflow-y-scroll scrollbar-hide">
            {activityGroups.map((group, groupIdx) => (
              <div key={group.date} className="flex flex-col ">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                  <span>{group.date}</span>
                  <div className="flex-1 h-px bg-gray-50" />
                </h3>
                
                <div className="flex flex-col  ">
                  {group.items.map((item, itemIdx) => (
                    <div key={item.id} className="relative flex gap-2 py-2 last:pb-2">
                      {/* Modern Timeline Line */}
                      {!(groupIdx === activityGroups.length - 1 && itemIdx === group.items.length - 1) && (
                        <div className="absolute left-3.75 top-8 bottom-0 w-px bg-gray-100" />
                      )}

                      {/* Icon Circle with Type-based indicator */}
                      <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white border border-gray-200 shadow-sm">
                        <span className="text-[9px] font-bold text-gray-900 uppercase">{item.initials}</span>
                        {/* Tiny badge for category */}
                        <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-gray-900 border-2 border-white flex items-center justify-center text-white">
                           {item.icon}
                        </div>
                      </div>

                      {/* Content Section */}
                      <div className="flex flex-col justify-center gap-0.5">
                        <p className="text-[13px] text-gray-900 leading-snug">
                          <span className="font-bold">{item.user}</span>{" "}
                          <span className="text-gray-500 font-medium">{item.action}</span>
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-gray-400 tabular-nums uppercase tracking-tighter">
                            {item.time}
                          </span>
                          {item.type === 'revenue' && (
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

        {/* Footer with Grayscale Button */}
     <div className="px-6 pb-6 pt-2 shrink-0 bg-white">
          <button className="group w-full flex items-center justify-center gap-2 border border-dashed border-gray-200 py-3 rounded-xl hover:border-gray-900 hover:bg-gray-50 transition-all duration-200">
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
