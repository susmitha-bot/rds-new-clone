import * as React from "react"
import {
  IconActivity,
  IconFileWord,
  IconFolder,
  IconGraph,
  IconInvoice,
  IconSearch,
} from "@tabler/icons-react"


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
  user: {
    name: "UserName",
    email: "User@rdsind.co",
    avatar: "https://i.pravatar.cc/100?img=21",
  },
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
    {
      title: "Search",
      url: "#",
      icon: IconSearch,
    },
  ],
  documents: [
    {
      name: "Invoices",
      url: "#",
      icon: IconInvoice,
    },
    {
      name: "Reports",
      url: "#",
      icon: IconGraph,
    },
    {
      name: "Word Assistant",
      url: "#",
      icon: IconFileWord,
    },
  ],
}

export function 
StaffSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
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
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}
