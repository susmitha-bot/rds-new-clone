"use client"

import React, { useState, useRef, useMemo } from "react"
import { useSearchParams, useNavigate } from "react-router-dom"
import { 
  Users,  
  Trash2, 
  Settings, 
  Lock,
  MoreVertical,
  ShieldCheck,
  LayoutDashboard,
  CheckCircle2,
  AlertCircle,
  ChevronRight
} from "lucide-react"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

/* -------------------------------------------------------------------------- */
/* DATA STRUCTURES                                                            */
/* -------------------------------------------------------------------------- */

type DashboardType = "Analytic Dashboard" | "Staff Dashboard";

interface PermissionDef {
  id: string;
  label: string;
  description: string;
  dashboard: DashboardType;
}

interface Role {
  id: string;
  name: string;
  description: string;
  usersCount: number;
  isSystem?: boolean;
  dashboard: DashboardType; 
  permissions: string[];
}

const PERMISSION_DEFS: PermissionDef[] = [
  { id: "ana_proj_all", label: "Show All Projects", description: "View all projects regardless of assignment.", dashboard: "Analytic Dashboard" },
  { id: "proj_create", label: "Project Creation", description: "Create and initialize new projects.", dashboard: "Analytic Dashboard" },
  { id: "scope_create", label: "Scope Creation", description: "Define and edit project scope details.", dashboard: "Analytic Dashboard" },
  { id: "inv_manage", label: "Invoice Management", description: "Create, edit, and track project invoices.", dashboard: "Analytic Dashboard" },
  { id: "ana_claim_req", label: "Claim Requests", description: "Manage and approve reimbursement claims.", dashboard: "Analytic Dashboard" },
  { id: "cust_add", label: "Add Customers", description: "Register new clients and customer profiles.", dashboard: "Analytic Dashboard" },
  { id: "budget_limited", label: "Show Limited Amount", description: "View restricted budget figures (for Project Managers).", dashboard: "Analytic Dashboard" },
  
  { id: "staff_proj_all", label: "Show Full List", description: "See all projects instead of only assigned ones.", dashboard: "Staff Dashboard" },
  { id: "staff_view_assigned", label: "View Assigned Projects", description: "Standard view of projects assigned to user.", dashboard: "Staff Dashboard" },
  { id: "staff_claim_req", label: "Claim Requests", description: "Submit and track personal claim requests.", dashboard: "Staff Dashboard" },
  { id: "log_hours", label: "Timesheet Logging", description: "Log daily work hours and task progress.", dashboard: "Staff Dashboard" },
];

const INITIAL_ROLES: Role[] = [
  { 
    id: "admin", 
    name: "Administrator", 
    description: "Full system access and configuration.",
    usersCount: 2,
    dashboard: 'Analytic Dashboard',
    isSystem: true, 
    permissions: PERMISSION_DEFS.filter(p => p.dashboard === "Analytic Dashboard").map(p => p.id) 
  },
  { 
    id: "pm", 
    name: "Project Manager", 
    description: "Manages project lifecycles, scopes, and team oversight.",
    usersCount: 4, 
    permissions: ["ana_proj_all", "proj_create", "scope_create", "ana_claim_req", "budget_limited"],
    dashboard: 'Analytic Dashboard'
  },
  { 
    id: "bim_mod", 
    name: "BIM Modeler", 
    description: "Executes modeling tasks and logs work hours.",
    usersCount: 12, 
    permissions: ["staff_view_assigned", "log_hours", "staff_claim_req"],
    dashboard: 'Staff Dashboard'
  },
];

/* -------------------------------------------------------------------------- */
/* MAIN COMPONENT                                                             */
/* -------------------------------------------------------------------------- */

export default function RolePermissionPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // URL Param Logic
  const roleId = searchParams.get("permission");

  const [roles, setRoles] = useState<Role[]>(INITIAL_ROLES);
  const [isSaving, setIsSaving] = useState(false);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Derived state based on URL param
  const selectedRole = useMemo(() => 
    roles.find(r => r.id === roleId) || null, 
    [roles, roleId]
  );

  // -- Handlers --

  const handleOpenPermissions = (role: Role) => {
    setSearchParams({ permission: role.id });
  };


  const triggerSaveIndicator = () => {
    console.log(isSaving);
    
    setIsSaving(true);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => setIsSaving(false), 2000);
  };

  const handleTogglePermission = (permId: string) => {
    if (!selectedRole || selectedRole.isSystem) return;
    
    const hasPerm = selectedRole.permissions.includes(permId);
    const newPerms = hasPerm 
      ? selectedRole.permissions.filter(p => p !== permId)
      : [...selectedRole.permissions, permId];
    
    const updatedRole = { ...selectedRole, permissions: newPerms };
    
    // Auto-save: update the master list immediately
    setRoles(prev => prev.map(r => r.id === updatedRole.id ? updatedRole : r));
    triggerSaveIndicator();
  };

  const handleDashboardChange = (dashboard: DashboardType) => {
    if (!selectedRole || selectedRole.isSystem) return;
    
    const updatedRole = { 
      ...selectedRole, 
      dashboard: dashboard,
      permissions: [] 
    };

    setRoles(prev => prev.map(r => r.id === updatedRole.id ? updatedRole : r));
    triggerSaveIndicator();
  };

  const currentDashboardPerms = selectedRole 
    ? PERMISSION_DEFS.filter(p => p.dashboard === selectedRole.dashboard)
    : [];

  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset className="overflow-hidden">
        
        {/* HEADER WITH URL-BASED BREADCRUMBS & AUTO-SAVE INDICATOR */}

         <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                 <div className="flex w-full items-center gap-2">
                   <SidebarTrigger className="-ml-1" />
          <Separator
                 orientation="vertical"
                 className="mx-2 data-[orientation=vertical]:h-4"
               />
                  <div className="flex items-center gap-2">
              <span 
                className={`text-sm font-semibold tracking-tight cursor-pointer transition-colors ${roleId ? 'text-slate-400 hover:text-slate-900' : 'text-slate-900'}`}
                onClick={() => navigate("?")}
              >
                Roles & Permissions
              </span>
              {roleId && selectedRole && (
                <>
                  <ChevronRight className="h-4 w-4 text-slate-300" />
                  <span className="text-sm font-semibold tracking-tight text-slate-900">
                    {selectedRole.name}
                  </span>
                </>
              )}
            </div>
                 </div>
               </header>

     

        <main className="flex-1 h-[calc(100vh-48px)] overflow-hidden">
          <ScrollArea className="h-full">
            <div className="mx-auto p-6 lg:p-10">

              {/* VIEW 1: ROLE LIST (Shown when no permission param) */}
              {!roleId && (
                <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">User Roles</h1>
                    <p className="text-sm text-slate-500 mt-1">Manage access levels and permissions for your team.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {roles.map((role) => {
                      const rolePermsCount = PERMISSION_DEFS.filter(p => p.dashboard === role.dashboard).length;
                      const hasFullAccess = role.permissions.length === rolePermsCount;

                      return (
                        <div 
                          key={role.id} 
                          className="group bg-white border rounded-xl p-5 shadow-sm hover:shadow-md transition-all relative flex flex-col"
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div>
                                <h3 className="text-base font-bold text-slate-900">{role.name}</h3>
                                <Badge variant="secondary" className="mt-1 text-[10px] bg-slate-50 text-slate-500">
                                  {role.dashboard}
                                </Badge>
                              </div>
                            </div>

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => handleOpenPermissions(role)} >
                                  <Settings className="mr-2 h-4 w-4 text-slate-500" />
                                  Permissions Settings
                                </DropdownMenuItem>
                                {!role.isSystem && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem className="text-red-600 focus:text-red-600">
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      Delete Role
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>

                          <div className="flex-1">
                            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Permissions</p>
                            <div className="flex flex-wrap gap-1.5">
                              {hasFullAccess ? (
                                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-50 shadow-none flex items-center gap-1 text-[10px]">
                                  <ShieldCheck className="h-3 w-3" /> Full {role.dashboard} Access
                                </Badge>
                              ) : (
                                <>
                                  {role.permissions.slice(0, 4).map((permId) => {
                                    const label = PERMISSION_DEFS.find(p => p.id === permId)?.label;
                                    return (
                                      <Badge 
                                        key={permId} 
                                        variant="outline" 
                                        className="text-[10px] font-medium px-2 py-0 border-slate-200 text-slate-600 bg-slate-50/30"
                                      >
                                        {label}
                                      </Badge>
                                    );
                                  })}
                                  {role.permissions.length > 4 && (
                                    <span className="text-[10px] text-slate-400 font-medium self-center ml-0.5">
                                      +{role.permissions.length - 4} more
                                    </span>
                                  )}
                                  {role.permissions.length === 0 && (
                                    <span className="text-[10px] text-slate-400 italic">No permissions assigned</span>
                                  )}
                                </>
                              )}
                            </div>
                          </div>

                          <div className="mt-6 pt-4 border-t flex items-center text-xs font-medium text-slate-500">
                            <Users className="h-4 w-4 mr-2 text-slate-400" />
                            {role.usersCount} active members
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* VIEW 2: PERMISSION SETUP (Shown when ?permission param exists) */}
              {roleId && selectedRole && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-300 max-w-4xl">
                  
                  <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                      <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{selectedRole.name}</h1>
                      {selectedRole.isSystem && <Lock className="h-5 w-5 text-slate-300" />}
                    </div>
                    <p className="text-base text-slate-500">
                      Configure the access level and environment for this role. Changes are saved automatically.
                    </p>
                  </div>

                  <div className="mb-8">
                     <h3 className="text-sm font-medium text-slate-900 mb-4 flex items-center gap-2">
                       <LayoutDashboard className="h-4 w-4 text-slate-500"/> 
                       Access Level & Environment
                     </h3>
                     
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                       <div 
                        onClick={() => !selectedRole.isSystem && handleDashboardChange("Analytic Dashboard")}
                        className={`
                          relative p-5 rounded-xl border transition-all cursor-pointer flex flex-col gap-3
                          ${selectedRole.dashboard === "Analytic Dashboard" 
                            ?  "border-slate-800 bg-slate-50 ring-1 ring-slate-800" 
                            : "border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50"}
                          ${selectedRole.isSystem ? "opacity-50 cursor-not-allowed" : ""}
                        `}
                       >
                            {selectedRole.dashboard === "Analytic Dashboard" && (
                              <CheckCircle2 className="h-5 w-5 text-slate-800 absolute top-3 right-3" />
                            )}
                       
                         <div>
                           <h4 className="font-bold text-slate-900">
                             Analytic Dashboard
                           </h4>
                           <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                             Full analytics, configuration, and management capabilities.
                           </p>
                         </div>
                       </div>

                       <div 
                        onClick={() => !selectedRole.isSystem && handleDashboardChange("Staff Dashboard")}
                        className={`
                          relative p-5 rounded-xl border transition-all cursor-pointer flex flex-col gap-3
                          ${selectedRole.dashboard === "Staff Dashboard" 
                            ? "border-slate-800 bg-slate-50 ring-1 ring-slate-800" 
                            : "border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50"}
                          ${selectedRole.isSystem ? "opacity-50 cursor-not-allowed" : ""}
                        `}
                       >
                            {selectedRole.dashboard === "Staff Dashboard" && (
                              <CheckCircle2 className="h-5 w-5 text-slate-800 absolute top-3 right-3" />
                            )}
                        
                         <div>
                           <h4 className="font-bold text-slate-900">
                             Staff Dashboard
                           </h4>
                           <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                             Limited view focused on assigned tasks, timesheets, and claims.
                           </p>
                         </div>
                       </div>
                     </div>

                     <div className="mt-4">
                       {selectedRole.dashboard === "Analytic Dashboard" ? (
                          <Alert className="bg-slate-50 border-slate-200 text-slate-600">
                           <ShieldCheck className="h-4 w-4 stroke-slate-600" />
                           <AlertTitle className="text-slate-900 font-semibold">Broad System Access</AlertTitle>
                           <AlertDescription className="text-slate-700/80 text-xs">
                             Users with this role will see sensitive financial data and project configurations.
                           </AlertDescription>
                         </Alert>
                       ) : (
                         <Alert className="bg-slate-50 border-slate-200 text-slate-600">
                           <AlertCircle className="h-4 w-4 stroke-slate-500" />
                           <AlertTitle className="text-slate-800 font-semibold">Restricted Operational Access</AlertTitle>
                           <AlertDescription className="text-slate-500 text-xs">
                             Features are limited to individual execution. Analytics and configuration settings are hidden.
                           </AlertDescription>
                         </Alert>
                       )}
                     </div>
                  </div>

                  <Separator className="my-8" />

                  <div className="space-y-6 pb-24">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {selectedRole.dashboard === "Analytic Dashboard" ? "Administrative" : "Operational"} Permissions
                      </h3>
                      <p className="text-sm text-slate-500">
                        Toggle specific actions allowed within the {selectedRole.dashboard}.
                      </p>
                    </div>
                    
                    <div className="bg-white rounded-xl border shadow-sm overflow-hidden divide-y divide-slate-100">
                      {currentDashboardPerms.length > 0 ? (
                        currentDashboardPerms.map((perm) => (
                          <div key={perm.id} className="flex items-center justify-between p-5 hover:bg-slate-50/50 transition-colors">
                            <div className="flex flex-col">
                              <span className="text-sm font-semibold text-slate-900">{perm.label}</span>
                              <span className="text-xs text-slate-500">{perm.description}</span>
                            </div>
                            <Switch 
                              checked={selectedRole.permissions.includes(perm.id)}
                              onCheckedChange={() => handleTogglePermission(perm.id)}
                              disabled={selectedRole.isSystem}
                              className="data-[state=checked]:bg-slate-900"
                            />
                          </div>
                        ))
                      ) : (
                        <div className="p-8 text-center text-slate-500 text-sm">
                          No permissions available for this dashboard type.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>
          </ScrollArea>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
