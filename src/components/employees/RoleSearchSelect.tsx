"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useAppSelector } from "@/store/hooks"

interface RoleSearchSelectProps {
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  error?: string
}

export function RoleSearchSelect({
  value,
  onChange,
  placeholder = "Select Role",
  error,
}: RoleSearchSelectProps) {
  const [open, setOpen] = React.useState(false)
  const { roles } = useAppSelector((state) => state.roles) || { roles: [] }

  const selectedRole = roles?.find((r: any) => String(r.id) === String(value))

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full h-10 justify-between rounded-md border-slate-200 font-normal bg-white hover:bg-slate-50 transition-colors shadow-sm",
            !value && "text-muted-foreground",
            error && "border-red-500"
          )}
        >
          <span className="truncate">
            {selectedRole ? selectedRole.name : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 shadow-lg border-slate-200" align="start">
        <Command className="rounded-lg">
          <CommandInput placeholder="Search role..." className="h-10" />
          <CommandList className="max-h-[300px]">
            <CommandEmpty className="py-6 text-sm text-slate-500">No roles found.</CommandEmpty>
            <CommandGroup>
              {roles?.map((r: any) => (
                <CommandItem
                  key={r.id}
                  value={r.name || String(r.id)}
                  onSelect={() => {
                    onChange(String(r.id))
                    setOpen(false)
                  }}
                  onPointerDown={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                  }}
                  className="flex items-center px-4 py-3 cursor-pointer !opacity-100 !pointer-events-auto aria-selected:bg-slate-100 data-[disabled]:opacity-100 data-[disabled]:pointer-events-auto"
                >
                  <Check
                    className={cn(
                      "mr-3 h-4 w-4 text-emerald-600/50 flex-shrink-0",
                      String(value) === String(r.id) ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <span className="font-medium text-slate-900 truncate !opacity-100">
                    {r.name}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
