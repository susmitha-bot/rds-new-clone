"use client"

import { MessageSquare, Calendar, ChevronRight, ClipboardList } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

import type { Project, ProjectStatus } from "@/types/project"
import { useNavigate } from "react-router-dom"

const getStatusConfig = (status: ProjectStatus) => {
    switch (status) {
        case 'In Progress': return { bg: 'bg-emerald-50', text: 'text-emerald-700', label: 'In Progress' };
        case 'Completed': return { bg: 'bg-sky-50', text: 'text-sky-700', label: 'Completed' };
        case 'Needs Review': return { bg: 'bg-rose-50', text: 'text-rose-700', label: 'Review' };
        case 'On Hold': return { bg: 'bg-slate-100', text: 'text-slate-600', label: 'Paused' };
        default: return { bg: 'bg-gray-50', text: 'text-gray-600', label: status };
    }
};

const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export const ProjectListItem = ({ project }: { project: Project }) => {
    const status = getStatusConfig(project.status);
    const navigate = useNavigate();

    const lead = project.assignee.type === 'user' ? project.assignee : project.assignee.members[0];

    return (
        <div
            onClick={() => navigate(`/staff/project/${project.id}`)}
            className="group flex flex-col lg:flex-row lg:items-center bg-white border border-slate-200/60 hover:border-[#79bdb8]/60 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 rounded-xl overflow-hidden cursor-pointer"
        >
            {/* Left Brand/Icon Column */}
            <div className="flex items-center gap-4 p-4 lg:w-[35%] shrink-0">
                <div className="relative p-2 bg-gray-50 rounded-lg shrink-0">
                    <ClipboardList className="h-5 w-5 text-gray-500" />
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-[#4db3ac] border-2 border-white rounded-full"></span>
                </div>
                <div className="flex flex-col min-w-0">
                    <h3 className="text-[15px] font-semibold text-slate-900 truncate">
                        {project.title}
                    </h3>
                    <span className="text-xs text-slate-400 font-medium">{project.category}</span>
                </div>
            </div>

            {/* Middle Data Section */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 px-4 pb-4 lg:pb-0 lg:flex-1 items-center">

                {/* Delivery Date */}
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 text-slate-400">
                        <Calendar className="h-3 w-3" />
                        <span className="text-[10px] uppercase tracking-wider font-bold">Due Date</span>
                    </div>
                    <span className="text-sm font-medium text-slate-700">{project.deliveryDate}</span>
                </div>

                {/* Assignee */}
                <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8 ring-2 ring-slate-50">
                        <AvatarImage src={lead?.avatarUrl} />
                        <AvatarFallback className="text-[10px] bg-indigo-50 text-slate-400 font-bold">
                            {lead ? getInitials(lead.name) : "PM"}
                        </AvatarFallback>
                    </Avatar>
                    <div className="hidden sm:flex flex-col">
                        <span className="text-sm font-medium text-slate-700 leading-tight">{lead?.name}</span>
                        <span className="text-[11px] text-slate-400">Project Lead</span>
                    </div>
                </div>

                {/* Status Badge */}
                <div className="flex justify-start md:justify-center">
                    <div className={`inline-flex items-center px-2.5 py-1 rounded-lg ${status.bg} ${status.text} text-[11px] font-bold uppercase tracking-tight`}>
                        <span className="mr-1.5 h-1 w-1 rounded-full bg-current" />
                        {status.label}
                    </div>
                </div>
            </div>

            {/* Right Action Section */}
            <div className="flex items-center justify-between lg:justify-end gap-2 p-4 lg:w-37.5 bg-slate-50/50 lg:bg-transparent border-t lg:border-t-0 border-slate-100">
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-slate-600 hover:bg-white rounded-full transition-colors">
                        <MessageSquare className="h-4 w-4" />
                    </Button>
                    {/* <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:bg-white rounded-full">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 p-1.5 rounded-xl border-slate-200">
                            <DropdownMenuItem className="rounded-lg text-sm py-2">Edit Project</DropdownMenuItem>
                            <DropdownMenuItem className="rounded-lg text-sm py-2 text-rose-600">Archive Project</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu> */}
                </div>
                <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-[#79bdb8] group-hover:translate-x-1 transition-all" />
            </div>
        </div>
    )
}
