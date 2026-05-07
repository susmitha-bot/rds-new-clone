import { IconPlus, type Icon } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useNavigate, useLocation } from "react-router-dom"
import { useEmployeePermission } from "@/hooks/use-permission"

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon?: Icon
    matchPrefixes?: string[]
  }[]
}) {
  const navigate = useNavigate()
  const location = useLocation()
  const canCreateProject = useEmployeePermission("Project_Management", "can_change_project")

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        {canCreateProject && (
          <SidebarMenu>
            <SidebarMenuItem className="flex items-center gap-2 group/createbtn">
              <SidebarMenuButton
                onClick={() => navigate('/create/newproject')}
                tooltip="Create Project"
                className="bg-primary  text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground min-w-8 duration-200 ease-linear group-active/createbtn:bg-primary/90 group-active/createbtn:scale-95"
              >
                <span className="w-full text-center ">Create Project</span>
              </SidebarMenuButton>
              <Button
                size="icon"
                className="size-8 group-data-[collapsible=icon]:opacity-0 duration-200 ease-linear group-active/createbtn:scale-95 group-active/createbtn:bg-accent"
                variant="outline"
                onClick={() => navigate('/create/newproject')}
              >
                <IconPlus className="size-4" />
                <span className="sr-only">Create Project</span>
              </Button>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
        <SidebarMenu>
          {items.map((item) => {
            const isActive = item.url === "/" 
              ? location.pathname === "/" 
              : (location.pathname === item.url || 
                 (item.matchPrefixes 
                   ? item.matchPrefixes.some(p => location.pathname === p || location.pathname.startsWith(`${p}/`)) 
                   : location.pathname.startsWith(`${item.url}/`)
                 ))
            return (
              <SidebarMenuItem key={item.title} onClick={() => navigate(item.url)}>
                <SidebarMenuButton tooltip={item.title} isActive={isActive}>
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
