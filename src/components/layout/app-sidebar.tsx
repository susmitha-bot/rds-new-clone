import * as React from "react"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCurrentUser } from "@/store/slices/authSlice"
import {
  IconActivity,
  IconDashboard,
  IconFolder,
  IconHierarchy,
  IconInvoice,
  IconSearch,
  IconUser,
  IconBuildingStore,
  IconBox,
  IconReceipt,
  IconBuildingBank,
  IconBuilding,
  IconChartLine,
} from "@tabler/icons-react"
import { NavDocuments } from "@/components/layout/nav-documents"
import { NavMain } from "@/components/layout/nav-main"
import { NavSecondary } from "@/components/layout/nav-secondary"
import { NavUser } from "@/components/layout/nav-user"
import { GlobalSearch } from "@/components/search/GlobalSearch"
import Logo from "@/assets/images/RDSLogo.png"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

// module: null  → always visible (Dashboard has no permission; Analytics has no backend key yet)
// module set + permissionKey set   → show only if that specific permission is true
// module set + permissionKey null  → show if ANY permission in that module is true
//   (used for modules that have only can_change_* — toggling it shows/hides the item)
const navMainItems = [
  { title: "Dashboard",   url: "/",           icon: IconDashboard,    module: null,                      permissionKey: null },
  { title: "Analytics",   url: "/analytics",  icon: IconChartLine,    module: null,                      permissionKey: null },
  { title: "Projects",    url: "/projects",   icon: IconFolder,       module: "Project_Management",      permissionKey: null,                      matchPrefixes: ["/projects", "/project", "/create/newproject"] },
  { title: "Customers",   url: "/customers",  icon: IconUser,         module: "Customer_Management",     permissionKey: null },
  { title: "Vendors",     url: "/vendors",    icon: IconBuildingStore,module: "Vendor_Management",       permissionKey: null,                      matchPrefixes: ["/vendors", "/vendor-create"] },
  { title: "Banks",       url: "/banks",      icon: IconBuildingBank, module: "Bank_Management",         permissionKey: "can_view_bank" },
  { title: "Companies",   url: "/companies",  icon: IconBuilding,     module: "Company_Management",      permissionKey: null,                      matchPrefixes: ["/companies", "/create-company"] },
  { title: "Team",        url: "/team",       icon: IconHierarchy,    module: "Employee_Management",     permissionKey: null,                      matchPrefixes: ["/team", "/employees"] },
  { title: "Activity",    url: "/activity",   icon: IconActivity,     module: "Activity_Log",            permissionKey: "can_view_activity_log" },
] as const;

const documentsItems = [
  { name: "Invoices",        url: "/invoices",        icon: IconInvoice,  module: "Invoice_Management",          permissionKey: "can_view_invoice",          matchPrefixes: ["/invoices", "/invoice"] },
  { name: "Assets",          url: "/asset-registry",  icon: IconBox,      module: "Asset_Management",            permissionKey: "can_view_asset",             matchPrefixes: ["/asset-registry", "/assets"] },
  { name: "Purchase Orders", url: "/purchase-orders", icon: IconReceipt,  module: "Purchase_Order_Management",   permissionKey: "can_view_purchase_order" },
] as const;

const navSecondaryItems = [
  { title: "Search", url: "#", icon: IconSearch },
];

function useFilteredNav() {
  const permissions = useAppSelector((s) => s.auth.permissions);

  const canSee = (module: string | null, key: string | null) => {
    if (module === null) return true;
    const modulePerms = permissions?.[module];
    if (!modulePerms) return false;
    if (key !== null) return modulePerms[key] === true;
    // No specific key: visible if any permission in this module is enabled
    return Object.values(modulePerms).some(v => v === true);
  };

  const navMain = navMainItems
    .filter((item) => canSee(item.module, item.permissionKey))
    .map((item) => {
      const i = item as any;
      return { ...i, matchPrefixes: i.matchPrefixes ? [...i.matchPrefixes] : undefined };
    });

  const documents = documentsItems
    .filter((item) => canSee(item.module, item.permissionKey))
    .map((item) => {
      const i = item as any;
      return { ...i, matchPrefixes: i.matchPrefixes ? [...i.matchPrefixes] : undefined };
    });

  return { navMain, documents };
}


export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [isSearchOpen, setIsSearchOpen] = React.useState(false)
  const dispatch = useAppDispatch()
  const authUser = useAppSelector((state) => state.auth.user)
  const { navMain, documents } = useFilteredNav()

  React.useEffect(() => {
    const userId = localStorage.getItem("userId")
    const token = localStorage.getItem("token")
    if (userId && token) dispatch(fetchCurrentUser(userId))
  }, [])

  const sidebarUser = {
    name: authUser?.name || localStorage.getItem("userName") || "User",
    email: authUser?.email || localStorage.getItem("userEmail") || "",
    avatar: authUser?.profilePic || "",
  }

  return (
    <>
      <Sidebar collapsible="offcanvas" {...props}>
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                className="data-[slot=sidebar-menu-button]:p-1.5! mt-6"
              >
                <a href="/">
                  <img
                    src={Logo}
                    alt="RDS Logo"
                    className="h-8 w-auto object-contain"
                  />
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <NavMain items={navMain} />
          <NavDocuments items={documents} />
          <NavSecondary
            items={navSecondaryItems}
            className="mt-auto"
            onSearchClick={() => setIsSearchOpen(true)}
          />
        </SidebarContent>
        <SidebarFooter>
          <NavUser user={sidebarUser} />
        </SidebarFooter>
      </Sidebar>
      <GlobalSearch open={isSearchOpen} onOpenChange={setIsSearchOpen} />
    </>
  )
}
