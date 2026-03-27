"use client"

import { MessageSquare, MoreHorizontal, Edit, Trash2 } from "lucide-react"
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
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card"
import type { Project, ProjectStatus } from "@/types/project"
import { useNavigate } from "react-router-dom"

// Helper to get colors based on status
const getStatusStyles = (status: ProjectStatus) => {
    switch (status) {
        case 'In Progress': return { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' };
        case 'Completed': return { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' };
        case 'Needs Review': return { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' };
        default: return { bg: 'bg-gray-50', text: 'text-gray-700', dot: 'bg-gray-500' };
    }
};

const projectImages = [
    "https://cdn.prod.website-files.com/625d3d5eb58c49ef730ac32b/6895b1dc5e6ae1a23047750a_unnamed%20(17)%20(1).png", // Modern architecture
    "https://libraryrevit.com/wp-content/webp-express/webp-images/uploads/2025/08/Multi-Story-Office-Building.png.webp", // Construction crane
    "https://libraryrevit.com/wp-content/webp-express/webp-images/uploads/images/all/117313.jpg.webp",
    "https://libraryrevit.com/wp-content/webp-express/webp-images/uploads/images/all/134698.jpg.webp", // Construction site
    "https://libraryrevit.com/wp-content/webp-express/webp-images/uploads/2024/11/Contemporary-Office-Building-Design.png.webp", // Building structure
    "https://libraryrevit.com/wp-content/webp-express/webp-images/uploads/images/all/123616.jpg.webp", // Construction worker
    "https://www.uniquescadd.com/wp-content/uploads/2026/02/BIM-Services-main.png", // Industrial interior
    "https://scanm2.com/wp-content/uploads/2025/02/as-built.jpg", // Excavator
];

const getProjectImage = (id: string) => {
    // Simple deterministic hash to pick an image
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % projectImages.length;
    return projectImages[index];
};

const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

interface ProjectListItemProps {
    project: Project;
}

export const ProjectListItem = ({ project }: ProjectListItemProps) => {
    const statusStyle = getStatusStyles(project.status);
    const navigate = useNavigate()

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price);
    };

    const renderAssignee = () => {
        if (project.assignee.type === 'user') {
            const { name, avatarUrl, title } = project.assignee;
            return (
                <div className="flex items-center gap-2.5">
                    {/* Reduced Avatar Size h-10 -> h-8 */}
                    <Avatar className="h-8 w-8">
                        <AvatarImage src={avatarUrl} alt={name} />
                        <AvatarFallback className="text-[10px]">{getInitials(name)}</AvatarFallback>
                    </Avatar>
                    <div>
                        {/* Reduced Text Size */}
                        <p className="text-sm font-semibold text-gray-900 leading-none">{name}</p>
                        <p className="text-[11px] text-gray-500 mt-0.5">{title}</p>
                    </div>
                </div>
            );
        }

        const { name: teamName, members } = project.assignee;
        const displayMembers = members.slice(0, 3);
        const remainingCount = members.length - 3;

        return (
            <HoverCard>
                <HoverCardTrigger asChild>
                    <div className="flex items-center gap-2.5 cursor-pointer group">
                        <div className="flex -space-x-2">
                            {displayMembers.map((member, i) => (
                                // Reduced Team Avatar Size
                                <Avatar key={i} className="h-8 w-8 border-2 border-white ring-offset-background transition-transform group-hover:-translate-y-0.5">
                                    <AvatarImage src={member.avatarUrl} />
                                    <AvatarFallback className="text-[10px] bg-gray-100 text-gray-600">{getInitials(member.name)}</AvatarFallback>
                                </Avatar>
                            ))}
                            {remainingCount > 0 && (
                                <Avatar className="h-8 w-8 border-2 border-white bg-gray-50 justify-center items-center z-10">
                                    <span className="text-[10px] font-medium text-gray-500">+{remainingCount}</span>
                                </Avatar>
                            )}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-gray-900 leading-none">{teamName}</p>
                            <p className="text-[11px] text-gray-500 mt-0.5">Team</p>
                        </div>
                    </div>
                </HoverCardTrigger>
                <HoverCardContent className="w-56">
                    <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-muted-foreground">{teamName} Members</h4>
                        {members.map((member, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <Avatar className="h-6 w-6">
                                    <AvatarImage src={member.avatarUrl} />
                                    <AvatarFallback className="text-[10px]">{getInitials(member.name)}</AvatarFallback>
                                </Avatar>
                                <span className="text-sm">{member.name}</span>
                            </div>
                        ))}
                    </div>
                </HoverCardContent>
            </HoverCard>
        );
    };

    return (
        // Compact Padding: p-5 -> p-3.5
        <div onClick={() => navigate(`/project/${project.id}`)} className="flex cursor-pointer flex-col xl:flex-row xl:items-center justify-between p-3.5 bg-white rounded-lg border border-gray-100  gap-2  group">

            {/* 1. Icon & Title Section */}
            <div className="flex items-center gap-3 min-w-70">
                {/* Smaller Icon Container */}
                {/* Project Thumbnail */}
                <div className="relative h-12 w-12 rounded-lg overflow-hidden shrink-0 border border-gray-100">
                    <img
                        src={getProjectImage(project.id)}
                        alt={project.title}
                        className="h-full w-full object-cover"
                    />
                </div>
                <div className="space-y-1">
                    <h3 className="text-sm font-bold text-gray-900 leading-tight truncate max-w-55">
                        {project.title}
                    </h3>
                    <Badge variant="secondary" className="bg-gray-100/80 text-gray-600 hover:bg-gray-200 text-[10px] px-2 py-0 h-5 font-medium rounded-md border-0">
                        {project.category}
                    </Badge>
                </div>
            </div>

            {/* 2. Price & Date Section - Compact */}
            <div className="min-w-35 flex flex-col justify-center">
                <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-gray-900">{formatPrice(project.price)}</span>
                </div>
                <p className="text-[11px] text-gray-400 mt-0.5">
                    Due: <span className="text-gray-600 font-medium">{project.deliveryDate}</span>
                </p>
            </div>

            {/* 3. Assignee Section */}
            <div className="min-w-50 flex items-center">
                {renderAssignee()}
            </div>


            {/* 4. Status & Actions Section */}
            <div className="min-w-[200px]  flex items-center gap-4 xl:gap-2 justify-between xl:justify-end w-full xl:w-auto mt-2 xl:mt-0 pt-2 xl:pt-0 border-t xl:border-t-0 border-gray-50">

                {/* Compact Status Pill */}
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md ${statusStyle.bg} ${statusStyle.text}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}></span>
                    <span className="text-[11px] font-bold uppercase tracking-wide">{project.status}</span>
                </div>

                <div className="flex items-center gap-0.5 text-gray-400">
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-gray-700">
                        <MessageSquare className="h-4 w-4" />
                    </Button>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-gray-700 data-[state=open]:text-gray-900">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-36">
                            <DropdownMenuItem className="gap-2 text-xs">
                                <Edit className="h-3.5 w-3.5" /> Edit Project
                            </DropdownMenuItem>
                            <DropdownMenuItem className="gap-2 text-red-600 text-xs focus:text-red-600 focus:bg-red-50">
                                <Trash2 className="h-3.5 w-3.5" /> Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </div>
    )
}
