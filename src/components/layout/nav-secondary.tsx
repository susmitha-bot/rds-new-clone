"use client"

import * as React from "react"
import { type Icon } from "@tabler/icons-react"

import { useNavigate, useLocation } from "react-router-dom"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function NavSecondary({
  items,
  onSearchClick,
  ...props
}: {
  items: {
    title: string
    url: string
    icon: Icon
    matchPrefixes?: string[]
  }[]
  onSearchClick?: () => void
} & React.ComponentPropsWithoutRef<typeof SidebarGroup>) {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <SidebarGroup {...props}>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const isActive = item.url === "/" 
              ? location.pathname === "/" 
              : (location.pathname === item.url || 
                 (item.matchPrefixes 
                   ? item.matchPrefixes.some(p => location.pathname === p || location.pathname.startsWith(`${p}/`)) 
                   : (item.url !== "#" && item.url !== "" && location.pathname.startsWith(`${item.url}/`))
                 ))
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild isActive={isActive}>
                  {item.title === "Search" ? (
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        onSearchClick?.()
                      }}
                      className="flex w-full items-center gap-2"
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => navigate(item.url)}
                      className="flex w-full items-center gap-2"
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </button>
                  )}
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
