"use client"

import React, { useState, useRef, useMemo } from "react"
import { useSearchParams, useNavigate } from "react-router-dom"
import { 
  Lock,
  ShieldCheck,
  LayoutDashboard,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronLeft,
} from "lucide-react"

import { 
  IconSearch, 
  IconChevronLeft, 
  IconChevronRight, 
  IconChevronsLeft, 
  IconChevronsRight, 
  IconPlus,
  IconDotsVertical,
  IconCircleCheck,
  IconShieldCheck,
  IconUsers,
  IconSettings,
  IconTrash
} from "@tabler/icons-react"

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
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import {
  useReactTable,
  getCoreRowModel,
  type ColumnFiltersState,
  type ColumnDef,
} from "@tanstack/react-table"
import { DataTableFilterHub } from "@/components/common/data-table-filter-hub"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchRoleList, createRole, updateRole, deleteRole } from "@/store/slices/rolesSlice"
import { fetchPermissions, clearPermissions, togglePermission, toggleAllPermissions } from "@/store/slices/permissionSlice"
import { toast } from "sonner"
import { useDebounce } from "@/hooks/use-debounce"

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
  id: string | number;
  name: string;
  description: string;
  isActive: boolean;
  usersCount?: number;
  isSystem?: boolean;
  dashboard?: DashboardType; 
  permissions?: string[];
}

/**
 * Permissions that must always remain enabled for the app to function correctly.
 * The session-bootstrap endpoint requires "can list role permissions" — a role
 * without it will receive a 403 on login and see an empty sidebar.
 */
const SYSTEM_REQUIRED_PERMISSIONS = new Set([
  "can list role permissions",
]);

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

// "can change customer" → "Can change customer"
function toSentenceCase(str: string) {
  if (!str) return str
  return str.charAt(0).toUpperCase() + str.slice(1)
}

// "RolePermissions" → "Role Permissions"
function formatModule(name: string) {
  return name.replace(/([a-z])([A-Z])/g, "$1 $2")
}

/* -------------------------------------------------------------------------- */
/* MAIN COMPONENT                                                             */
/* -------------------------------------------------------------------------- */

export default function RolePermissionPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  
  const [isDeleting, setIsDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 9;
  const debouncedSearch = useDebounce(search, 500);
  const [permissionSearch, setPermissionSearch] = useState("");
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // URL Param Logic
  const roleId = searchParams.get("permission");

  const [isSaving, setIsSaving] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleAccessControl, setNewRoleAccessControl] = useState("");
  const [newRoleDescription, setNewRoleDescription] = useState("");
  const [deletePopoverOpenId, setDeletePopoverOpenId] = useState<number | string | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<number | string | null>(null);

  const { roles: fetchedRoles, loading, totalPages, totalRoles } = useAppSelector((state) => state.roles);
  const { permissions: apiPermissions, loading: permissionsLoading, togglingAll, togglingId, error: permissionsError } = useAppSelector((state) => state.permission);
  const allEnabled = apiPermissions.length > 0 && apiPermissions.every((p) => p.isEnabled);

  // Frontend-filter permissions by search term (name or module name)
  const filteredPermissions = useMemo(() => {
    if (!permissionSearch.trim()) return apiPermissions;
    const term = permissionSearch.toLowerCase();
    return apiPermissions.filter(
      (p) => p.name.toLowerCase().includes(term) || p.moduleName.toLowerCase().includes(term)
    );
  }, [apiPermissions, permissionSearch]);

  // Group filtered permissions by moduleName — preserves insertion order from API
  const permissionsByModule = useMemo(() => {
    const map = new Map<string, typeof filteredPermissions>();
    for (const perm of filteredPermissions) {
      if (!map.has(perm.moduleName)) map.set(perm.moduleName, []);
      map.get(perm.moduleName)!.push(perm);
    }
    return map;
  }, [filteredPermissions]);

  // Define Columns for Headless Table (Filters only)
  const columns = useMemo<ColumnDef<Role>[]>(() => [
    { accessorKey: "id", header: "ID" },
    { accessorKey: "name", header: "Name" },
    { accessorKey: "status", header: "Status" },
  ], []);

  const table = useReactTable({
    data: fetchedRoles as any,
    columns,
    state: {
      columnFilters,
    },
    onColumnFiltersChange: (updater) => {
        setColumnFilters(updater);
        setPageIndex(0);
    },
    getCoreRowModel: getCoreRowModel(),
    manualFiltering: true,
  });

  const filterCategories = [
    {
        id: "status",
        title: "Status",
        options: [
            { label: "Active", value: "active" },
            { label: "Inactive", value: "inactive" },
        ]
    }
  ];

  // Extract status from columnFilters
  const statusValue = useMemo(() => {
    const statusCol = columnFilters.find(f => f.id === "status");
    if (!statusCol) return "all";
    const vals = statusCol.value as string[];
    return vals.length === 1 ? vals[0] : "all"; // Backend supports single status for now
  }, [columnFilters]);

  // Fetch roles list
  React.useEffect(() => {
    dispatch(fetchRoleList({
      page: pageIndex + 1,
      limit: pageSize,
      search: debouncedSearch,
      status: statusValue
    }));
  }, [dispatch, debouncedSearch, statusValue, pageIndex]);

  // Fetch permissions for the selected role once on open; clears when navigating back
  React.useEffect(() => {
    const numericRoleId = Number(roleId);
    if (roleId && Number.isFinite(numericRoleId) && numericRoleId > 0) {
      dispatch(fetchPermissions({ roleId: numericRoleId }));
    } else {
      dispatch(clearPermissions());
      setPermissionSearch("");
    }
  }, [dispatch, roleId]);

  // Roles that cannot have their permissions modified (protected by backend too)
  const PROTECTED_ROLES = new Set(["administrator", "admin", "director"]);

  // Merge and Sort Roles: system roles first, then backend order
  const roles = useMemo(() => {
    const sorted = [...fetchedRoles].sort((a, b) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      const aProtected = PROTECTED_ROLES.has(aName);
      const bProtected = PROTECTED_ROLES.has(bName);
      if (aProtected && !bProtected) return -1;
      if (!aProtected && bProtected) return 1;
      if (aName === "administrator" || aName === "admin") return -1;
      if (bName === "administrator" || bName === "admin") return 1;
      return 0;
    });

    // Decorate roles with UI-specific defaults if missing
    return sorted.map(r => {
      const role = r as any;
      const isSystem = PROTECTED_ROLES.has(r.name.toLowerCase());
      return {
        ...r,
        isSystem,
        dashboard: isSystem ? "Analytic Dashboard" : (role.access_control === "staff" ? "Staff Dashboard" : "Analytic Dashboard"),
        usersCount: role.usersCount || 0,
        permissions: role.permissions || (isSystem
          ? PERMISSION_DEFS.filter(p => p.dashboard === "Analytic Dashboard").map(p => p.id)
          : [])
      };
    }) as Role[];
  }, [fetchedRoles]);

  // Derived state based on URL param
  const selectedRole = useMemo(() => 
    roles.find(r => String(r.id) === roleId) || null, 
    [roles, roleId]
  );

  // -- Handlers --

  const handleOpenPermissions = (role: Role) => {
    const id = Number(role.id);
    if (!Number.isFinite(id) || id <= 0) return;
    setSearchParams({ permission: String(id) });
  };

  const triggerSaveIndicator = () => {
    setIsSaving(true);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => setIsSaving(false), 2000);
  };

  const handleToggleAll = () => {
    if (!selectedRole || selectedRole.isSystem) return;
    const newState = !allEnabled;
    const snapshot = apiPermissions.map((p) => ({ id: p.id, isEnabled: p.isEnabled }));
    const lockedAndEnabled = newState
      ? []
      : apiPermissions.filter((p) => p.isEnabled && SYSTEM_REQUIRED_PERMISSIONS.has(p.name));

    dispatch(toggleAllPermissions({ roleId: Number(selectedRole.id), newState, snapshot }))
      .unwrap()
      .then((res) => {
        toast.success(res);
        triggerSaveIndicator();
        // Revoke All must not disable system-required permissions — re-enable them individually
        lockedAndEnabled.forEach((p) => {
          dispatch(togglePermission({
            assignmentId: p.id,
            permissionId: p.permissionId,
            roleId: Number(selectedRole.id),
            currentIsEnabled: false,
          }));
        });
      })
      .catch(() => toast.error("Failed to update permissions"));
  };

  const handleTogglePermission = (assignmentId: number, permissionId: number, currentIsEnabled: boolean, permName: string) => {
    if (!selectedRole || selectedRole.isSystem) return;
    if (currentIsEnabled && SYSTEM_REQUIRED_PERMISSIONS.has(permName)) {
      toast.error(`"${permName}" is required for the app to function and cannot be disabled.`);
      return;
    }

    // When disabling a "view" permission, cascade-disable related "change" permissions in the same module.
    // Skip cascade for "view assigned" permissions — they are not paired with change access.
    if (currentIsEnabled && permName.toLowerCase().includes("view") && !permName.toLowerCase().includes("assign")) {
      const currentPerm = apiPermissions.find(p => p.id === assignmentId);
      if (currentPerm) {
        const relatedChangePerms = apiPermissions.filter(
          p => p.moduleName === currentPerm.moduleName &&
               p.name.toLowerCase().includes("change") &&
               p.isEnabled
        );
        relatedChangePerms.forEach(p => {
          dispatch(togglePermission({
            assignmentId: p.id,
            permissionId: p.permissionId,
            roleId: Number(selectedRole.id),
            currentIsEnabled: true,
          }));
        });
      }
    }

    dispatch(togglePermission({ assignmentId, permissionId, roleId: Number(selectedRole.id), currentIsEnabled }))
      .unwrap()
      .then((res) => {
        toast.success(res);
        triggerSaveIndicator();
      })
      .catch(() => toast.error("Failed to update permission"));
  };

  const handleDashboardChange = (dashboard: DashboardType) => {
    if (!selectedRole || selectedRole.isSystem) return;
    dispatch(updateRole({
      id: Number(selectedRole.id),
      payload: {
        name: selectedRole.name,
        description: selectedRole.description || "",
        isActive: selectedRole.isActive,
        access_control: dashboard === "Analytic Dashboard" ? "admin" : "staff",
      },
    }))
      .unwrap()
      .then((res) => {
        if (typeof res === "string" && res) toast.success(res);
        triggerSaveIndicator();
        dispatch(fetchRoleList({ page: pageIndex + 1, limit: pageSize, search: debouncedSearch, status: statusValue }));
      })
      .catch(() => toast.error("Failed to change dashboard"));
  };

  const handleToggleStatus = (role: Role) => {
    if (role.isSystem) {
      toast.error(`${role.name} role cannot be deactivated`);
      return;
    }

    dispatch(updateRole({ 
      id: Number(role.id), 
      payload: { isActive: !role.isActive } 
    })).unwrap()
    .then(() => {
      toast.success(`Role ${!role.isActive ? 'activated' : 'deactivated'} successfully`);
    })
    .catch(() => toast.error("Failed to update role status"));
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim() || !newRoleAccessControl) return;

    dispatch(createRole({ name: newRoleName, access_control: newRoleAccessControl, ...(newRoleDescription.trim() && { description: newRoleDescription.trim() }) }))
      .unwrap()
      .then(() => {
        toast.success("Role created successfully");
        setIsAddDialogOpen(false);
        setNewRoleName("");
        setNewRoleAccessControl("");
        setNewRoleDescription("");
        dispatch(fetchRoleList({ page: 1, limit: pageSize }));
      })
      .catch((err) => toast.error(err || "Failed to create role"));
  };

  const handleDeleteRole = (id: number | string) => {
    const role = roles.find(r => String(r.id) === String(id));
    if (role?.isSystem) return;

    setIsDeleting(true);
    dispatch(deleteRole(Number(id)))
      .unwrap()
      .then(() => {
        toast.success("Role deleted successfully");
        setDeletePopoverOpenId(null);
        setOpenDropdownId(null);
      })
      .catch(() => toast.error("Failed to delete role"))
      .finally(() => setIsDeleting(false));
  };


  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset className="bg-white max-h-[95vh] ">
        
        {/* HEADER WITH URL-BASED BREADCRUMBS & AUTO-SAVE INDICATOR */}

          <header className="flex h-12 shrink-0 items-center justify-between border-b px-4">
                 <div className="flex items-center gap-2">
                   <SidebarTrigger className="-ml-1" />
                   <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate("/settings")}
                        className="gap-1 text-muted-foreground hover:text-foreground font-medium text-xs h-7 px-2"
                    >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Settings
                    </Button>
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
                  <IconChevronRight className="h-4 w-4 text-slate-300" />
                  <span className="text-sm font-semibold tracking-tight text-slate-900">
                    {selectedRole.name}
                  </span>
                </>
              )}
            </div>
                 </div>

                 {isSaving && (
                   <div className="flex items-center gap-2 animate-in fade-in duration-300">
                     <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                     <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                       Saved
                     </span>
                   </div>
                 )}
               </header>

     

        <main className="flex flex-col gap-4 p-6 pb-6 max-w-350 mx-auto w-full h-[calc(100vh-48px)] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent shadow-none">

              {/* VIEW 1: ROLE LIST (Shown when no permission param) */}
              {!roleId && (
                <div className="space-y-4 w-full animate-in fade-in slide-in-from-left-4 duration-300">
                  <div className="flex items-center justify-between w-full px-2 border-muted-foreground/5 shrink-0">
                    <div className="flex items-center gap-3">
                      <h2 className="text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                        User Roles
                      </h2>
                      <div className="h-4 w-px bg-muted-foreground/10" />
                      <span className="text-[11px] text-muted-foreground/60 font-medium">
                        {totalRoles} Roles Total
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                            <Input
                                placeholder="Search ..."
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setPageIndex(0); }}
                                className="h-9 w-64 pl-9 text-xs border-muted-foreground/10 bg-muted/5 focus-visible:ring-1 focus-visible:ring-primary/20 rounded-lg"
                            />
                        </div>
                        
                        <DataTableFilterHub
                            table={table}
                            categories={filterCategories}
                            hideLabel={true}
                        />

                        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                          <DialogTrigger asChild>
                            <Button className="h-9 gap-2 bg-slate-900 text-white hover:bg-slate-800 rounded-lg text-xs font-medium px-4">
                              <IconPlus className="h-3.5 w-3.5" />
                              Add Role
                            </Button>
                          </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Add New Role</DialogTitle>
                          <DialogDescription>
                            Create a new user role. You can configure permissions later.
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleCreateRole}>
                          <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-4 py-4">
                            <Label htmlFor="name" className="whitespace-nowrap text-right">Role Name</Label>
                            <Input
                              id="name"
                              value={newRoleName}
                              onChange={(e) => setNewRoleName(e.target.value)}
                              placeholder="e.g. Sales Executive"
                              required
                            />
                            <Label htmlFor="access_control" className="whitespace-nowrap text-right">Access Control</Label>
                            <select
                              id="access_control"
                              value={newRoleAccessControl}
                              onChange={(e) => setNewRoleAccessControl(e.target.value)}
                              required
                              className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                            >
                              <option value="" disabled>Select access level</option>
                              <option value="admin">Analytic Dashboard</option>
                              <option value="staff">Staff Dashboard</option>
                            </select>
                            <div className="text-right self-start pt-1">
                              <Label htmlFor="description" className="whitespace-nowrap">Description</Label>
                              <p className="text-[11px] text-muted-foreground mt-0.5">Optional</p>
                            </div>
                            <textarea
                              id="description"
                              value={newRoleDescription}
                              onChange={(e) => setNewRoleDescription(e.target.value)}
                              rows={3}
                              placeholder="e.g. This role manages analytics reports"
                              className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
                            />
                          </div>
                          <DialogFooter>
                            <Button type="submit" disabled={loading}>
                              {loading ? "Creating..." : "Create Role"}
                            </Button>
                          </DialogFooter>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 overflow-y-auto gap-4 pt-4">
                    {roles.map((role) => {
                      const enabledPerms = (role as any).enabledPerms ?? 0;
                      const totalPerms = (role as any).totalPerms ?? 0;
                      const hasFullAccess = totalPerms > 0 && enabledPerms === totalPerms;
                      const pct = totalPerms > 0 ? Math.round((enabledPerms / totalPerms) * 100) : 0;

                      return (
                        <div 
                          key={role.id} 
                          className={`group bg-white border rounded-xl p-5 shadow-sm hover:shadow-md transition-all relative flex flex-col ${!role.isActive ? 'opacity-60 bg-slate-50/50' : ''}`}
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div>
                                <h3 className={`text-base font-bold ${!role.isActive ? 'text-slate-400' : 'text-slate-900'}`}>{role.name}</h3>
                                <Badge variant="secondary" className={`mt-1 text-[10px] bg-slate-50 text-slate-500 ${!role.isActive ? 'opacity-50' : ''}`}>
                                  {role.dashboard}
                                </Badge>
                              </div>
                            </div>

                            <DropdownMenu 
                              open={openDropdownId === role.id} 
                              onOpenChange={(open) => {
                                if (!open && deletePopoverOpenId === role.id) return;
                                setOpenDropdownId(open ? role.id : null);
                                if (!open) setDeletePopoverOpenId(null);
                              }}
                            >
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors">
                                  <IconDotsVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => { handleOpenPermissions(role); setOpenDropdownId(null); }} >
                                  <IconSettings className="mr-2 h-4 w-4 text-slate-500" />
                                  Permissions Settings
                                </DropdownMenuItem>
                                {!role.isSystem && (
                                  <>
                                    <DropdownMenuItem onClick={() => handleToggleStatus(role)}>
                                      <IconCircleCheck className={`mr-2 h-4 w-4 ${role.isActive ? 'text-amber-500' : 'text-emerald-500'}`} />
                                      {role.isActive ? "Deactivate Role" : "Activate Role"}
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    
                                    <Popover 
                                      open={deletePopoverOpenId === role.id} 
                                      onOpenChange={(open) => {
                                        setDeletePopoverOpenId(open ? role.id : null);
                                        if (!open) setOpenDropdownId(null);
                                      }}
                                    >
                                      <PopoverTrigger asChild>
                                        <DropdownMenuItem 
                                          className="flex items-center gap-2.5 px-3 py-2 text-[12px] font-medium text-red-500 hover:bg-red-50 rounded-md"
                                          onSelect={(e) => {
                                            e.preventDefault();
                                            setDeletePopoverOpenId(role.id);
                                          }}
                                        >
                                          <IconTrash className="h-3.5 w-3.5" />
                                          Delete Role
                                        </DropdownMenuItem>
                                      </PopoverTrigger>
                                      <PopoverContent 
                                        side="left" 
                                        align="start" 
                                        className="w-64 p-4 shadow-xl border-muted-foreground/10"
                                        onInteractOutside={(e) => e.preventDefault()}
                                      >
                                        <div className="space-y-3">
                                          <div className="space-y-1">
                                            <h4 className="text-sm font-bold leading-none text-slate-900 pr-4">Delete Role</h4>
                                            <p className="text-xs text-slate-500 leading-normal">
                                              Are you sure you want to delete <strong>{role.name}</strong>? This will remove all associated permissions.
                                            </p>
                                          </div>
                                          <div className="flex items-center gap-2 pt-1 justify-end">
                                            <Button
                                              variant="outline"
                                              size="sm"
                                              className="h-8 text-[11px] font-bold px-3 border-slate-200 text-slate-600"
                                              onClick={() => { setDeletePopoverOpenId(null); setOpenDropdownId(null); }}
                                              disabled={isDeleting}
                                            >
                                              Cancel
                                            </Button>
                                            <Button
                                              variant="destructive"
                                              size="sm"
                                              className="h-8 text-[11px] font-bold px-3 bg-red-600 hover:bg-red-700"
                                              onClick={() => handleDeleteRole(role.id)}
                                              disabled={isDeleting}
                                            >
                                              {isDeleting && <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />}
                                              Delete
                                            </Button>
                                          </div>
                                        </div>
                                      </PopoverContent>
                                    </Popover>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>

                          <div className="flex-1">
                            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">Permissions</p>
                            {totalPerms === 0 ? (
                              <span className="text-[11px] text-slate-300 italic">Not configured</span>
                            ) : hasFullAccess ? (
                              <div className="space-y-2">
                                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-50 shadow-none flex items-center gap-1 text-[10px] w-fit">
                                  <IconShieldCheck className="h-3 w-3" /> Full Access — All {totalPerms} enabled
                                </Badge>
                                <div className="h-1.5 w-full bg-emerald-100 rounded-full overflow-hidden">
                                  <div className="h-full bg-emerald-500 rounded-full w-full" />
                                </div>
                              </div>
                            ) : enabledPerms === 0 ? (
                              <div className="space-y-2">
                                <span className="text-[11px] text-slate-400 italic">No permissions enabled</span>
                                <div className="h-1.5 w-full bg-slate-100 rounded-full" />
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] text-slate-600 font-medium">
                                    {enabledPerms} of {totalPerms} enabled
                                  </span>
                                  <span className="text-[11px] font-bold text-slate-500">{pct}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-slate-800 rounded-full transition-all"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            )}
                          </div>

                          <div className={`mt-6 pt-4 border-t flex items-center text-xs font-medium ${!role.isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                            <IconUsers className={`h-4 w-4 mr-2 ${!role.isActive ? 'text-slate-200' : 'text-slate-400'}`} />
                            {role.usersCount} active members
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* PAGINATION CONTROLS */}
                  {(loading || roles.length > 0) && (
                    <div className={`flex items-center justify-between px-4 mt-8 border-t border-muted-foreground/5 pt-6 ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
                      <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                        Displaying <span className="">{(pageIndex * pageSize) + 1}</span> to <span className="">{Math.min((pageIndex + 1) * pageSize, totalRoles)}</span> of <span className="">{totalRoles}</span> records
                      </div>
                      
                      <div className="flex items-center gap-6">
                        {/* <div className="items-center gap-3 lg:flex hidden">
                          <Label className="text-[11px] font-bold text-muted-foreground/70 uppercase">Per page</Label>
                          <Select
                            value={`${pageSize}`}
                            disabled // Request said fixed at 9 for now, but keeping UI design
                          >
                            <SelectTrigger size="sm" className="h-8 w-16 text-[11px] font-semibold border-muted-foreground/10 shadow-none bg-muted/5">
                              <SelectValue placeholder={pageSize} />
                            </SelectTrigger>
                            <SelectContent side="top">
                              <SelectItem value="9" className="text-xs">9</SelectItem>
                            </SelectContent>
                          </Select>
                        </div> */}

                        <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Button 
                              variant="outline" 
                              className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary  text-primary transition-all rounded-md" 
                              onClick={() => setPageIndex(0)} 
                              disabled={loading || pageIndex === 0}
                            >
                                <IconChevronsLeft className="h-3.5 w-3.5" />
                            </Button>
                            <Button 
                              variant="outline" 
                              className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary  text-primary transition-all rounded-md" 
                              onClick={() => setPageIndex(prev => Math.max(0, prev - 1))} 
                              disabled={loading || pageIndex === 0}
                            >
                                <IconChevronLeft className="h-3.5 w-3.5" />
                            </Button>
                            <div className="px-3 text-[11px] font-bold text-muted-foreground/80">
                                {pageIndex + 1} / {totalPages}
                            </div>
                            <Button 
                              variant="outline" 
                              className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all text-primary rounded-md" 
                              onClick={() => setPageIndex(prev => Math.min(totalPages - 1, prev + 1))} 
                              disabled={loading || pageIndex === totalPages - 1}
                            >
                                <IconChevronRight className="h-3.5 w-3.5" />
                            </Button>
                            <Button 
                              variant="outline" 
                              className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary  text-primary transition-all rounded-md" 
                              onClick={() => setPageIndex(totalPages - 1)} 
                              disabled={loading || pageIndex === totalPages - 1}
                            >
                                <IconChevronsRight className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {!loading && roles.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 bg-muted/5 rounded-2xl border border-dashed border-muted-foreground/20 mt-4">
                      <div className="h-12 w-12 rounded-full bg-muted/10 flex items-center justify-center mb-4">
                        <IconSearch className="h-6 w-6 text-muted-foreground/30" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">No roles found</h3>
                      <p className="text-xs text-slate-500 mt-1">Try adjusting your filters or search query.</p>
                    </div>
                  )}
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
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          {selectedRole.dashboard === "Analytic Dashboard" ? "Administrative" : "Operational"} Permissions
                        </h3>
                        <p className="text-sm text-slate-500">
                          Toggle specific actions allowed within the {selectedRole.dashboard}.
                        </p>
                      </div>
                      <div className="relative shrink-0">
                        <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                        <Input
                          placeholder="Search permissions..."
                          value={permissionSearch}
                          onChange={(e) => setPermissionSearch(e.target.value)}
                          className="h-9 w-52 pl-9 text-xs border-muted-foreground/10 bg-muted/5 focus-visible:ring-1 focus-visible:ring-primary/20 rounded-lg"
                        />
                      </div>
                      {!permissionsLoading && apiPermissions.length > 0 && !selectedRole.isSystem && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleToggleAll}
                          disabled={togglingAll}
                          className="h-9 shrink-0 text-xs font-bold rounded-lg px-4 gap-2 border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          {togglingAll ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : allEnabled ? (
                            <IconShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <IconShieldCheck className="h-3.5 w-3.5" />
                          )}
                          {allEnabled ? "Revoke All" : "Grant All"}
                        </Button>
                      )}
                    </div>

                    {permissionsLoading ? (
                      <div className="bg-white rounded-xl border shadow-sm overflow-hidden divide-y divide-slate-100">
                        {Array.from({ length: 6 }).map((_, i) => (
                          <div key={i} className="flex items-center justify-between p-5">
                            <div className="flex flex-col gap-2">
                              <div className="h-3.5 w-40 bg-slate-100 rounded animate-pulse" />
                              <div className="h-2.5 w-64 bg-slate-50 rounded animate-pulse" />
                            </div>
                            <div className="h-5 w-9 bg-slate-100 rounded-full animate-pulse" />
                          </div>
                        ))}
                      </div>
                    ) : permissionsError ? (
                      <div className="bg-red-50 rounded-xl border border-red-100 p-8 text-center">
                        <p className="text-sm font-medium text-red-500">Failed to load permissions</p>
                        <p className="text-xs text-red-400 mt-1">{permissionsError}</p>
                      </div>
                    ) : permissionsByModule.size > 0 ? (
                      <div className="flex flex-col gap-6">
                        {Array.from(permissionsByModule.entries()).map(([moduleName, perms]) => (
                          <div key={moduleName}>
                            <div className="flex items-center gap-3 mb-3">
                              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                {formatModule(moduleName)}
                              </h4>
                              <div className="flex-1 h-px bg-slate-100" />
                              <span className="text-[10px] font-medium text-slate-300">
                                {perms.filter(p => p.isEnabled).length}/{perms.length}
                              </span>
                            </div>
                            <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden divide-y divide-slate-50">
                              {perms.map((perm) => {
                                const isSystemRequired = SYSTEM_REQUIRED_PERMISSIONS.has(perm.name);
                                return (
                                  <div key={perm.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50/50 transition-colors">
                                    <div className="flex flex-col">
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-sm font-semibold text-slate-900">{toSentenceCase(perm.name)}</span>
                                        {isSystemRequired && (
                                          <Lock className="h-3 w-3 text-slate-400 shrink-0" aria-label="System required" />
                                        )}
                                      </div>
                                      {perm.description && (
                                        <span className="text-xs text-slate-400">{toSentenceCase(perm.description)}</span>
                                      )}
                                    </div>
                                    <Switch
                                      checked={isSystemRequired ? true : perm.isEnabled}
                                      onCheckedChange={() => handleTogglePermission(perm.id, perm.permissionId, perm.isEnabled, perm.name)}
                                      disabled={selectedRole.isSystem || togglingId === perm.id || isSystemRequired}
                                      className="data-[state=checked]:bg-slate-900 cursor-pointer disabled:opacity-60"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-white rounded-xl border border-slate-100 p-8 text-center text-slate-500 text-sm">
                        {permissionSearch.trim() ? "No permissions match your search." : "No permissions available for this role."}
                      </div>
                    )}
                  </div>
                </div>
              )}

        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
