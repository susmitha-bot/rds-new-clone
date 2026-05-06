"use client"

import { type Icon } from "@tabler/icons-react"
import { useNavigate, useLocation } from "react-router-dom"


import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function NavDocuments({
  items,
}: {
  items: {
    name: string
    url: string
    icon: Icon
    matchPrefixes?: string[]
  }[]
}) {
  const navigate = useNavigate()
  const location = useLocation()

  if (items.length === 0) return null

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>Documents</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          const isActive = location.pathname === item.url || 
            (item.matchPrefixes 
              ? item.matchPrefixes.some(p => location.pathname === p || location.pathname.startsWith(`${p}/`)) 
              : (item.url !== "/" && location.pathname.startsWith(`${item.url}/`)))
          return (
            <SidebarMenuItem key={item.name}>
              <SidebarMenuButton
                tooltip={item.name}
                isActive={isActive}
                onClick={() => navigate(item.url)}
              >
                <item.icon />
                <span>{item.name}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
