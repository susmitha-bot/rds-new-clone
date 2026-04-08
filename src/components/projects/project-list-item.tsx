import { useState } from "react"

import { MoreHorizontal, Edit, Trash2, Mail, Phone, Building2, User } from "lucide-react"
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
                            <div className="cursor-pointer transition-transform hover:-translate-y-1">
                                <Avatar className="h-8 w-8 grayscale opacity-50 border-2 border-white shadow-sm ring-1 ring-black/5 bg-slate-50">
                                    <AvatarFallback>
                                        <User className="h-4 w-4 text-slate-400" />
                                    </AvatarFallback>
                                </Avatar>
                            </div>
                        </PopoverTrigger>
                        <PopoverContent className="w-fit p-3 shadow-xl border-slate-200" side="top" align="center">
                            <p className="text-[11px] font-bold text-slate-600 whitespace-nowrap">No project manager assigned</p>
                        </PopoverContent>
                    </Popover>
                </div>
            );
        }

        const displayManagers = managers.slice(0, 4);
        const remainingCount = managers.length - 4;

        return (
            <div className="flex -space-x-2.5 overflow-hidden items-center group/avatars" onClick={(e) => e.stopPropagation()}>
                {displayManagers.map((pm, idx) => (
                    <Popover key={idx}>
                        <PopoverTrigger asChild>
                            <div className="cursor-pointer transition-transform hover:-translate-y-1 hover:z-20">
                                <Avatar className="h-8 w-8 border-2 border-white shadow-sm ring-1 ring-black/5">
                                    <AvatarImage src={pm.profilePic} />
                                    <AvatarFallback className="bg-slate-100 text-slate-600 text-[10px] font-bold">
                                        {getInitials(pm.name)}
                                    </AvatarFallback>
                                </Avatar>
                            </div>
                        </PopoverTrigger>
                        <PopoverContent className="w-64 p-4 shadow-xl border-slate-200" side="top" align="center">
                            <div className="flex items-start gap-4">
                                <Avatar className="h-12 w-12 border shadow-sm">
                                    <AvatarImage src={pm.profilePic} />
                                    <AvatarFallback className="bg-slate-50 text-slate-600 text-sm font-bold">
                                        {getInitials(pm.name)}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 space-y-1.5">
                                    <div>
                                        <p className="text-xs font-bold text-slate-900 leading-none">{pm.name}</p>
                                        <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-semibold">{pm.role || 'Project Manager'}</p>
                                    </div>
                                    <div className="space-y-1 pt-1.5 border-t border-slate-50 mt-2">
                                        {pm.mobile && (
                                            <div className="flex items-center gap-2 text-[10px] text-slate-600">
                                                <Phone className="h-2.5 w-2.5 text-slate-400" />
                                                {pm.mobile}
                                            </div>
                                        )}
                                        {pm.email && (
                                            <div className="flex items-center gap-2 text-[10px] text-slate-600">
                                                <Mail className="h-2.5 w-2.5 text-slate-400" />
                                                <span className="truncate max-w-[140px]">{pm.email}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </PopoverContent>
                    </Popover>
                ))}
                {remainingCount > 0 && (
                    <div className="h-8 w-8 rounded-full bg-slate-50 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-500 z-10 shadow-sm">
                        +{remainingCount}
                    </div>
                )}
            </div>
        );
    };

    return (
        <>
            <div onClick={() => navigate(`/project/${project.id}`)} className="flex cursor-pointer flex-col lg:flex-row lg:items-center justify-between p-3.5 bg-white rounded-lg border border-gray-100 gap-3 group">

                {/* 1. Icon & Title Section */}
                <div className="flex items-center gap-3 min-w-70">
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
                    <div className="space-y-1 overflow-hidden">
                        <h3 className="text-sm font-bold text-gray-900 leading-tight truncate max-w-[200px] sm:max-w-[300px] lg:max-w-[280px]" title={`${project.projectTitle} (${project.projectShortWord})`}>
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
                <div className="min-w-35 flex flex-col justify-center">
                    <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-gray-900">{formatPrice(project.contractAmount)}</span>
                    </div>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                        Due: <span className="text-gray-600 font-medium">{new Date(project.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </p>
                </div>

                {/* 3. Assignee Se ction */}
                <div className="min-w-50 flex items-center">
                    {renderAssignee()}
                </div>


                {/* 4. Status & Actions Section */}
                <div className="min-w-[180px] flex items-center gap-4 lg:gap-2 justify-between lg:justify-end w-full lg:w-auto mt-2 lg:mt-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-gray-50/50">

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
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-36">
                                <DropdownMenuItem 
                                    className="gap-2 text-xs"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigate(`/create/newproject?editProject=${project.id}`);
                                    }}
                                >
                                    <Edit className="h-3.5 w-3.5" /> Edit Project
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                    className="gap-2 text-red-600 text-xs focus:text-red-600 focus:bg-red-50"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowDeleteDialog(true);
                                    }}
                                >
                                    <Trash2 className="h-3.5 w-3.5" /> Delete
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
