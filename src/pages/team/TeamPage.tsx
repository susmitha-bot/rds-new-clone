"use client"

import * as React from "react"
import Tree from "react-d3-tree"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Users, Loader2 } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { api } from "@/services/EventService"

// Helper to count descendants
const countDescendants = (node: any): number => {
    const children = node.children || node._children || [];
    if (children.length === 0) return 0;
    return children.length + children.reduce((acc: number, child: any) => acc + countDescendants(child), 0);
};

const OrgNode = ({ nodeDatum, toggleNode }: { nodeDatum: any; toggleNode: any }) => {
    const { name, attributes, children } = nodeDatum;
    const _children = nodeDatum.__rd3t?.collapsed ? nodeDatum._children : undefined;
    const allChildren = children || _children || nodeDatum._children || [];
    const descendantCount = countDescendants(nodeDatum);
    const isCollapsed = nodeDatum.__rd3t?.collapsed;

    if (attributes?.isVirtualRoot) {
        return (
            <g>
                <foreignObject className="overflow-visible" width="300" height="200" x="-150" y="-80">
                    <div className="flex flex-col  items-center justify-center w-full h-full transition-opacity">
                        <Card className={`w-48 p-4  shadow-sm border-2 transition-all duration-300 ${isCollapsed ? 'border-primary/50 shadow-primary/10' : 'border-zinc-200'} bg-white text-center`}>
                            <div className="flex flex-col  items-center gap-1">
                                <Users className="h-6 w-6 text-primary mb-1" />
                                <span className="text-[14px] font-bold text-slate-800">{name}</span>
                                <span className="text-[10px] text-zinc-500 font-medium">Organization Root</span>
                            </div>
                        </Card>

                        {allChildren.length > 0 && (
                            <div className="mt-2 mb-10" onClick={(e) => { e.stopPropagation(); toggleNode(); }}>
                                <div className={`flex items-center justify-center px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all duration-200 shadow-sm ${isCollapsed ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'}`}>
                                    {isCollapsed ? `+ ${allChildren.length} Branches` : 'Collapse Org'}
                                </div>
                            </div>
                        )}
                    </div>
                </foreignObject>
            </g>
        );
    }

    return (
        <g>
            <foreignObject className="overflow-visible" width="300" height="200" x="-150" y="-80">
                <div className="flex flex-col items-center justify-center w-full h-full">
                    <Card className={`w-48 p-3 shadow-md border-2 transition-all duration-300 ${isCollapsed ? 'border-primary/50' : 'border-zinc-100'}`}>
                        <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10 border border-zinc-200">
                                <AvatarImage
                                    src={attributes?.profilePic}
                                    alt={name}
                                />
                                <AvatarFallback className="bg-slate-50 text-slate-500 font-bold text-xs uppercase tracking-wider select-none">
                                    {(name || "U")
                                        .split(/\s+/)
                                        .filter(Boolean)
                                        .map((n: string) => n[0])
                                        .join("")
                                        .slice(0, 2)
                                    }
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col overflow-hidden text-left w-[110px]">
                                <span className="text-[13px] font-bold text-slate-800 truncate block w-full">{name}</span>
                                <span className="text-[10px] text-muted-foreground truncate leading-tight mb-0.5 block w-full">{attributes?.role}</span>
                                {attributes?.employeeNo && (
                                    <span className="text-[9px] text-zinc-400 font-mono font-medium block truncate w-full">
                                        {attributes.employeeNo}
                                    </span>
                                )}
                            </div>
                        </div>
                    </Card>

                    {allChildren.length > 0 && (
                        <div
                            className="mt-2 mb-3"
                            onClick={(e) => {
                                e.stopPropagation();
                                toggleNode();
                            }}
                        >
                            <div className={`
                flex items-center justify-center px-3 py-1  rounded-full text-[10px] font-bold cursor-pointer
                transition-all duration-200 shadow-sm
                ${isCollapsed ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'}
              `}>
                                {isCollapsed ? `+ ${descendantCount} Members` : 'Collapse'}
                            </div>
                        </div>
                    )}
                </div>
            </foreignObject>
        </g>
    );
};

export default function TeamPage() {
    const navigate = useNavigate();
    const treeContainerRef = React.useRef<HTMLDivElement>(null);
    const [translate, setTranslate] = React.useState({ x: 0, y: 0 });
    const [hierarchyData, setHierarchyData] = React.useState<any>(null);
    const [isLoading, setIsLoading] = React.useState(true);

    const transformHierarchy = (node: any): any => {
        return {
            name: node.name || 'Unknown',
            attributes: {
                role: node.role || 'No Role',
                employeeNo: node.employeeNo || "",
                profilePic: node.profilePic || ""
            },
            children: node.children?.map((child: any) => transformHierarchy(child)) || []
        };
    };

    React.useEffect(() => {
        const fetchHierarchy = async () => {
            try {
                setIsLoading(true);
                const response = await api.getEvents('/api/v1/employee/hierarchy');
                const data = response.data.response.data;
                if (data && data.length > 0) {
                    if (data.length === 1) {
                        setHierarchyData(transformHierarchy(data[0]));
                    } else {
                        setHierarchyData({
                            name: "Organization",
                            attributes: { isVirtualRoot: true },
                            children: data.map((item: any) => transformHierarchy(item))
                        });
                    }
                }
            } catch (error) {
                console.error("Failed to fetch hierarchy:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchHierarchy();

        if (treeContainerRef.current) {
            const { width } = treeContainerRef.current.getBoundingClientRect();
            setTranslate({ x: width / 2, y: 100 });
        }
    }, []);

    return (
        <SidebarProvider
            style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}
        >
            <AppSidebar variant="inset" />
            <SidebarInset className="h-[calc(100vh-2rem)] flex flex-col overflow-hidden">
                <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                    <div className="flex w-full items-center gap-2">
                        <SidebarTrigger className="-ml-1" />
                        <Separator
                            orientation="vertical"
                            className="mx-2 data-[orientation=vertical]:h-4"
                        />
                        <h1 className="text-base font-semibold">Teams</h1>
                    </div>
                </header>
                <div className="flex-1 flex flex-col overflow-hidden p-4 md:p-6 lg:p-8">
                    <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        {/* <div className="flex flex-col gap-1">
                            <h1 className="text-3xl font-bold tracking-tight">Organization Chart</h1>
                            <p className="text-muted-foreground text-sm">Visualize the team hierarchy and structure.</p>
                        </div> */}
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Organization Chart</h1>
                            <p className="text-sm text-slate-500">Visualize the team hierarchy and structure.</p>
                        </div>
                        <Button
                            onClick={() => navigate("/employees")}
                            size="sm"
                            className="h-8 text-[11px] px-3 gap-1.5"
                        >
                            <Users className="h-3.5 w-3.5" />
                            View Employees
                        </Button>
                    </div>

                    <div
                        ref={treeContainerRef}
                        className="flex-1 rounded-xl border bg-zinc-50/30 overflow-hidden relative"
                    >
                        {isLoading ? (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-[2px] z-10">
                                <div className="flex flex-col items-center gap-2">
                                    <Loader2 className="h-8 w-8 text-primary animate-spin" />
                                    <p className="text-xs text-muted-foreground font-medium">Loading organization structure...</p>
                                </div>
                            </div>
                        ) : hierarchyData ? (
                            <Tree
                                key="org-tree-static-key"
                                data={hierarchyData}
                                translate={translate}
                                renderCustomNodeElement={(rd3tProps) => (
                                    <OrgNode nodeDatum={rd3tProps.nodeDatum} toggleNode={rd3tProps.toggleNode} />
                                )}
                                orientation="vertical"
                                pathFunc="step"
                                collapsible={true}
                                initialDepth={1}
                                dimensions={undefined}
                                nodeSize={{ x: 250, y: 180 }}
                                separation={{ siblings: 1.2, nonSiblings: 2 }}
                                zoom={0.8}
                            />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <p className="text-sm text-muted-foreground">No hierarchy data available.</p>
                            </div>
                        )}
                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
