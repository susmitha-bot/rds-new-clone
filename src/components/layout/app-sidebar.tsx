import * as React from "react"
import { useAppDispatch, useAppSelector,  } from "@/store/hooks"
import { retryPermissions, fetchUserPermissions } from "@/store/slices/authSlice"
import { fetchCurrentUser } from "@/store/slices/authSlice"
import {
  IconActivity,
  IconCamera,
  IconDashboard,
  IconFileAi,
  IconFileDescription,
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
import { RefreshCw } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const navMainItems = [
  { title: "Dashboard",   url: "/",           icon: IconDashboard,    permission: null },
  { title: "Analytics",   url: "/analytics",  icon: IconChartLine,    permission: "can view analytics dashboard" },
  { title: "Projects",    url: "/projects",   icon: IconFolder,       permission: "can list project",  matchPrefixes: ["/projects", "/project", "/create/newproject"] },
  { title: "Customers",   url: "/customers",  icon: IconUser,         permission: "can list customer" },
  { title: "Vendors",     url: "/vendors",    icon: IconBuildingStore,permission: "can list vendor",   matchPrefixes: ["/vendors", "/vendor-create"] },
  { title: "Banks",       url: "/banks",      icon: IconBuildingBank, permission: "can list bank" },
  { title: "Companies",   url: "/companies",  icon: IconBuilding,     permission: "can list company",  matchPrefixes: ["/companies", "/create-company"] },
  { title: "Team",        url: "/team",       icon: IconHierarchy,    permission: "can list employee", matchPrefixes: ["/team", "/employees"] },
  { title: "Activity",    url: "/activity",   icon: IconActivity,     permission: "can list activity logs" },
  { title: "Roles & Permissions", url: "/role", icon: IconUser,       permission: "can list role" },
  { title: "Currency Settings",   url: "/currency-settings", icon: IconUser, permission: "can list currency" },
] as const;

const documentsItems = [
  { name: "Invoices",        url: "/invoices",       icon: IconInvoice,  permission: "can list invoice",         matchPrefixes: ["/invoices", "/invoice"] },
  { name: "Assets",          url: "/asset-registry", icon: IconBox,      permission: "can list asset",            matchPrefixes: ["/asset-registry", "/assets"] },
  { name: "Purchase Orders", url: "/purchase-orders",icon: IconReceipt,  permission: "can list purchase order" },
] as const;

const data = {
  user: {
    name: "UserName",
    email: "User@rdsind.co",
    avatar: "https://i.pravatar.cc/100?img=21",
  },
  navMain: navMainItems,
  navClouds: [
    {
      title: "Capture",
      icon: IconCamera,
      isActive: true,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Proposal",
      icon: IconFileDescription,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Prompts",
      icon: IconFileAi,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
  ],
  navSecondary: [
    // {
    //   title: "Settings",
    //   url: "#",
    //   icon: IconSettings,
    // },
    // {
    //   title: "Get Help",
    //   url: "#",
    //   icon: IconHelp,
    // },
    {
      title: "Search",
      url: "#",
      icon: IconSearch,
    },
  ],
  documents: documentsItems,
}
// Hooks can only be called at the top level, so we filter nav items in the component body.
function useFilteredNav() {
  // Build a permissions lookup once — avoids calling hooks inside .filter()
  const permissions = useAppSelector((s) => s.auth.userPermissions);
  const canSee = (permission: string | null) =>
    permission === null || permissions[permission] === true;

  const navMain = navMainItems.filter((item) => canSee(item.permission)).map((item) => {
    const i = item as any
    return { ...i, matchPrefixes: i.matchPrefixes ? [...i.matchPrefixes] : undefined }
  });
  const documents = documentsItems.filter((item) => canSee(item.permission)).map((item) => {
    const i = item as any
    return { ...i, matchPrefixes: i.matchPrefixes ? [...i.matchPrefixes] : undefined }
  });
  return { navMain, documents };
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [isSearchOpen, setIsSearchOpen] = React.useState(false)
  const dispatch = useAppDispatch()
  const authUser = useAppSelector((state) => state.auth.user)
  const permissionsFetchFailed = useAppSelector((s) => s.auth.permissionsFetchFailed)
  const isStaff = localStorage.getItem("access_control") === "staff"
  const { navMain, documents } = useFilteredNav()

  React.useEffect(() => {
    const userId = localStorage.getItem("userId")
    const token = localStorage.getItem("token")
    if (userId && token) dispatch(fetchCurrentUser(userId))
  }, [])

  console.log("[Sidebar] authUser:", authUser, "| profilePic:", authUser?.profilePic)

  const sidebarUser = {
    name: authUser?.name || localStorage.getItem("userName") || "User",
    email: authUser?.email || localStorage.getItem("userEmail") || "",
    avatar: authUser?.profilePic || "",
  }

  const handleRetryPermissions = () => {
    dispatch(retryPermissions())
    dispatch(fetchUserPermissions())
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
            items={data.navSecondary}
            className="mt-auto"
            onSearchClick={() => setIsSearchOpen(true)}
          />
        </SidebarContent>
        <SidebarFooter>
          {permissionsFetchFailed && !isStaff && (
            <button
              onClick={handleRetryPermissions}
              className="mx-2 mb-1 flex items-center gap-2.5 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-left text-xs text-indigo-600 font-medium transition-colors hover:bg-indigo-100"
            >
              <RefreshCw className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
              <span className="flex-1 leading-snug">
                Permissions couldn't load. Tap to retry.
              </span>
            </button>
          )}
          <NavUser user={sidebarUser} />
        </SidebarFooter>
      </Sidebar>
      <GlobalSearch open={isSearchOpen} onOpenChange={setIsSearchOpen} />
    </>
  )
}
