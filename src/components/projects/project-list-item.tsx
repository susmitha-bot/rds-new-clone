import { useState } from "react"

import { MoreVertical, Mail, Phone, Building2, User, X } from "lucide-react"

import { IconPencil, IconTrash } from "@tabler/icons-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import type { Project, ProjectStatus } from "@/types/project"
import { useNavigate } from "react-router-dom"
import { useDispatch } from "react-redux"
import type { AppDispatch } from "@/store/store"
import { deleteProject } from "@/store/slices/projectSlice"

// Helper to get colors based on status
const getStatusStyles = (status: ProjectStatus) => {
    switch (status) {
        case 'in progress': return { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' };
        case 'completed': return { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' };
        case 'on hold': return { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' };
        default: return { bg: 'bg-gray-50', text: 'text-gray-700', dot: 'bg-gray-500' };
    }
};

const getProjectImage = (p: Project) => {
    if (p.projectImage && p.projectImage !== '') return p.projectImage;
    return null;
};

const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

interface ProjectListItemProps {
    project: Project;
}

export const ProjectListItem = ({ project }: ProjectListItemProps) => {
    const [imageError, setImageError] = useState(false);
    const [pmPopoverOpen, setPmPopoverOpen] = useState(false);
    const projectImg = getProjectImage(project);
    const statusStyle = getStatusStyles(project.status);
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price);
    };

    const renderAssignee = () => {
        const managers = project.projectManager || [];
        if (managers.length === 0) {
            return (
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <Popover>
                        <PopoverTrigger asChild>
                            <div className="cursor-pointer transition-all hover:opacity-80">
                                <Avatar className="h-8 w-8 grayscale opacity-50 border-2 border-white shadow-sm ring-1 ring-slate-100 bg-slate-50">
                                    <AvatarFallback>
                                        <User className="h-4 w-4 text-slate-400" />
                                    </AvatarFallback>
                                </Avatar>
                            </div>
                        </PopoverTrigger>
                        <PopoverContent className="w-fit p-3 shadow-xl border-slate-200 rounded-xl" side="top" align="center">
                            <p className="text-[11px] font-bold text-slate-600 whitespace-nowrap">No project manager assigned</p>
                        </PopoverContent>
                    </Popover>
                </div>
            );
        }

        const displayLimit = 3;
        const overflowCount = managers.length - displayLimit;

        return (
            <div onClick={(e) => e.stopPropagation()}>
                <Popover open={pmPopoverOpen} onOpenChange={setPmPopoverOpen}>
                    <PopoverTrigger asChild>
                        <button className="flex items-center -space-x-2.5 hover:opacity-80 transition-opacity group p-1 rounded-full outline-none">
                            {managers.slice(0, displayLimit).map((pm, i) => (
                                <Avatar key={i} className="h-8 w-8 border-2 border-white ring-1 ring-slate-200 cursor-pointer shadow-sm">
                                    <AvatarImage src={pm.profilePic || undefined} />
                                    <AvatarFallback className="bg-slate-50 text-slate-600 text-[10px] font-bold uppercase">
                                        {getInitials(pm.name)}
                                    </AvatarFallback>
                                </Avatar>
                            ))}
                            {overflowCount > 0 && (
                                <div className="h-8 w-8 rounded-full border-2 border-white bg-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-500 ring-1 ring-slate-200 shadow-sm z-10">
                                    +{overflowCount}
                                </div>
                            )}
                        </button>
                    </PopoverTrigger>
                    <PopoverContent align="center" className="w-80 p-0 shadow-xl border-slate-200 rounded-xl overflow-hidden">
                        <div className="bg-slate-50/50 px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-900">Project Managers</span>
                            <div className="flex items-center gap-2">
                                <Badge variant="outline" className="bg-white text-[10px] font-normal text-slate-500 h-5 px-2 border-slate-100">
                                    {managers.length} Members
                                </Badge>
                                <button
                                    onClick={() => setPmPopoverOpen(false)}
                                    className="h-5 w-5 flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </div>
                        </div>
                        <div className="flex flex-col max-h-75 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
                            {managers.map((pm, i) => (
                                <div key={i} className="flex items-start gap-3 p-4 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 group text-left">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-0.5">
                                            <span className="text-sm font-semibold text-slate-900 truncate">{pm.name}</span>
                                            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                                                {pm.role || 'Manager'}
                                            </span>
                                        </div>
                                        <div className="flex flex-col gap-1 mt-1.5">
                                            {pm.email && (
                                                <div className="flex items-center gap-2 text-[11px] text-slate-500 group-hover:text-slate-700 transition-colors">
                                                    <Mail className="h-3 w-3 shrink-0" />
                                                    <span className="truncate">{pm.email}</span>
                                                </div>
                                            )}
                                            {pm.mobile && (
                                                <div className="flex items-center gap-2 text-[11px] text-slate-500 group-hover:text-slate-700 transition-colors">
                                                    <Phone className="h-3 w-3 shrink-0" />
                                                    <span className="truncate">{pm.mobile}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </PopoverContent>
                </Popover>
            </div>
        );
    };

    return (
        <>
            <div onClick={() => navigate(`/project/${project.id}`)} className="cursor-pointer grid grid-cols-1 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:items-center p-3.5 bg-white rounded-lg border border-gray-100 gap-8 group">

                {/* 1. Icon & Title Section */}
                <div className="flex items-center gap-3 min-w-0">
                    {/* Smaller Icon Container */}
                    {/* Project Thumbnail */}
                    <div className="relative h-12 w-12 rounded-lg overflow-hidden shrink-0 border border-slate-100 flex items-center justify-center bg-slate-50/80 text-gray-300">
                        {projectImg && !imageError ? (
                            <img
                                src={projectImg}
                                alt={project.projectTitle}
                                className="h-full w-full object-cover"
                                onError={() => setImageError(true)}
                            />
                        ) : (
                            <div className="h-full w-full flex items-center justify-center bg-gray-50/30">
                                <Building2 className="h-6 w-6 text-gray-300 stroke-[1.2]" />
                            </div>
                        )}
                    </div>
                    <div className="space-y-1 overflow-hidden max-w-[420px]">
                        <h3 className="text-sm font-bold text-gray-900 leading-tight break-words">
                            {project.projectTitle} {project.projectShortWord ? <span className="text-gray-400 font-medium ml-1">({project.projectShortWord})</span> : ""}
                        </h3>
                        <div className="flex items-center gap-2">
                            {project.industryType && (
                                <Badge variant="secondary" className="bg-gray-100/80 text-gray-600 hover:bg-gray-200 text-[10px] px-2 py-0 h-5 font-medium rounded-md border-0">
                                    {project.industryType}
                                </Badge>
                            )}
                        </div>
                    </div>
                </div>

                {/* 2. Price & Date Section - Compact */}
                <div className="flex flex-col justify-center min-w-0">
                    <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-gray-900">{formatPrice(project.contractAmount)}</span>
                    </div>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                        Due: <span className="text-gray-600 font-medium">{new Date(project.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </p>
                </div>

                {/* 3. Assignee Section */}
                <div className="flex items-center min-w-0">
                    {renderAssignee()}
                </div>


                {/* 4. Status & Actions Section */}
                <div className="flex items-center gap-2 justify-end mt-2 lg:mt-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-gray-50/50 min-w-0">

                    {/* Compact Status Pill */}
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md ${statusStyle.bg} ${statusStyle.text} shrink-0`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}></span>
                        <span className="text-[11px] font-bold uppercase tracking-wide">{project.status}</span>
                    </div>

                    <div className="flex items-center gap-0.5 text-gray-400">
                        {/* <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-gray-700">
                            <MessageSquare className="h-4 w-4" />
                        </Button> */}

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-gray-700 data-[state=open]:text-gray-900">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-36">
                                <DropdownMenuItem
                                    className="gap-2.5 text-xs font-medium text-foreground/80 cursor-pointer"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigate(`/create/newproject?editProject=${project.id}`);
                                    }}
                                >
                                    <IconPencil className="h-4 w-4 text-slate-500" />
                                    Edit Project
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    className="text-[#dd8083] focus:text-[#dd8083] focus:bg-[#dd8083]/10 gap-2.5 text-xs font-medium cursor-pointer"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowDeleteDialog(true);
                                    }}
                                >
                                    <IconTrash className="h-4 w-4 text-[#dd8083]" />
                                    Delete Project
                                </DropdownMenuItem>

                                
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </div>

            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent onClick={(e) => e.stopPropagation()} className="max-w-[380px] rounded-[24px] border border-slate-100 bg-white p-7 shadow-2xl shadow-slate-200/50">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-slate-900 text-xl font-black tracking-tight">Delete Project?</AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-500 text-[13px] leading-relaxed mt-3">
                            You are about to permanently delete <span className="font-bold text-slate-800">"{project.projectTitle}"</span>. All associated data and records will be removed. This cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="mt-8 gap-3 flex-row justify-end space-x-0">
                        <AlertDialogCancel
                            onClick={(e) => e.stopPropagation()}
                            className="flex-1 rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-bold text-[11px] uppercase tracking-wider h-11 transition-all"
                        >
                            Keep Project
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => {
                                e.stopPropagation();
                                dispatch(deleteProject(project.id));
                            }}
                            className="flex-1 rounded-xl bg-slate-900 hover:bg-red-600 text-white border-0 font-bold text-[11px] uppercase tracking-wider h-11 transition-all shadow-lg shadow-slate-200"
                        >
                            Confirm Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
