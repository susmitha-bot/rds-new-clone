import * as React from "react"
import {
  IconActivity,
  IconFolder,
} from "@tabler/icons-react"

import { useAppSelector, useAppDispatch } from "@/store/hooks"
import { fetchCurrentUser } from "@/store/slices/authSlice"
import { NavSecondary } from "@/components/layout/nav-secondary"
import { NavUser } from "@/components/layout/nav-user"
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
import { StaffNavMain } from "./staff-nav-main"

const data = {
  navMain: [
    // {
    //   title: "Dashboard",
    //   url: "/",
    //   icon: IconDashboard,
    // },
    // {
    //   title: "Lifecycle",
    //   url: "#",
    //   icon: IconListDetails,
    // },
    // {
    //   title: "Analytics",
    //   url: "#",
    //   icon: IconChartBar,
    // },
    {
      title: "Projects",
      url: "/staff/projects",
      icon: IconFolder,
    },
    // {
    //   title: "Customers",
    //   url: "#",
    //   icon: IconUser,
    // },
    // {
    //   title: "Team",
    //   url: "#",
    //   icon: IconUsers,
    // },
    {
      title: "Activity",
      url: "/staff/activity",
      icon: IconActivity,
    }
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
    // {
    //   title: "Search",
    //   url: "#",
    //   icon: IconSearch,
    // },
  ],
  // documents: [
  //   {
  //     name: "Invoices",
  //     url: "#",
  //     icon: IconInvoice,
  //   },
  //   {
  //     name: "Reports",
  //     url: "#",
  //     icon: IconGraph,
  //   },
  //   {
  //     name: "Word Assistant",
  //     url: "#",
  //     icon: IconFileWord,
  //   },
  // ],
}

export function StaffSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const dispatch = useAppDispatch()
  const authUser = useAppSelector((state) => state.auth.user)

  React.useEffect(() => {
    if (!authUser?.profilePic) {
      const userId = localStorage.getItem("userId")
      if (userId) dispatch(fetchCurrentUser(userId))
    }
  }, [])

  const sidebarUser = {
    name: authUser?.name || localStorage.getItem("userName") || "User",
    email: authUser?.email || localStorage.getItem("userEmail") || "",
    avatar: authUser?.profilePic || "",
  }

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
            
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5! mt-6"
            >
              <a href="#">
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
        <StaffNavMain items={data.navMain} />
        {/* <NavDocuments items={data.documents} /> */}
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={sidebarUser} />
      </SidebarFooter>
    </Sidebar>
  )
}
