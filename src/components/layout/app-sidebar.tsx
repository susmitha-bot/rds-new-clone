import * as React from "react"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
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
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const data = {
  user: {
    name: "UserName",
    email: "User@rdsind.co",
    avatar: "https://i.pravatar.cc/100?img=21",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/",
      icon: IconDashboard,
    },
    {
      title: "Analytics",
      url: "/analytics",
      icon: IconChartLine,
    },
    {
      title: "Projects",
      url: "/projects",
      icon: IconFolder,
      matchPrefixes: ["/projects", "/project", "/create/newproject"]
    },
    {
      title: "Customers",
      url: "/customers",
      icon: IconUser,
    },
    {
      title: "Vendors",
      url: "/vendors",
      icon: IconBuildingStore,
      matchPrefixes: ["/vendors", "/vendor-create"]
    },
    {
      title: "Banks",
      url: "/banks",
      icon: IconBuildingBank,
    },
    {
      title: "Companies",
      url: "/companies",
      icon: IconBuilding,
      matchPrefixes: ["/companies", "/create-company"]
    },

    // {
    //   title: "Employees",
    //   url: "/employees",
    //   icon: IconUsers,
    // },
    {
      title: "Team",
      url: "/team",
      icon: IconHierarchy,
      matchPrefixes: ["/team", "/employees"],
    },
    {
      title: "Activity",
      url: "/activity",
      icon: IconActivity,
    },
    // {
    //   title: "Roles & Permissions",
    //   url: "/role",
    //   icon: IconUser,
    // },
    // {
    //   title: "Currency Settings",
    //   url: "/currency-settings",
    //   icon: IconCoins,
    // }
  ],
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
  documents: [
    {
      name: "Invoices",
      url: "/invoices",
      icon: IconInvoice,
      matchPrefixes: ["/invoices", "/invoice"]
    },
    {
      name: "Assets",
      url: "/asset-registry",
      icon: IconBox,
      matchPrefixes: ["/asset-registry", "/assets"]
    },
    {
      name: "Purchase Orders",
      url: "/purchase-orders",
      icon: IconReceipt,
    },
  ],
}
export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [isSearchOpen, setIsSearchOpen] = React.useState(false)
  const dispatch = useAppDispatch()
  const authUser = useAppSelector((state) => state.auth.user)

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
                  {/* <IconInnerShadowTop className="size-5!" />
                <span className="text-base font-semibold">Acme Inc.</span> */}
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
          <NavMain items={data.navMain} />
          <NavDocuments items={data.documents} />
          <NavSecondary
            items={data.navSecondary}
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
