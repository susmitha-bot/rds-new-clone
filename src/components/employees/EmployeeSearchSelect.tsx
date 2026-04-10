"use client"

import * as React from "react"
import { Check, ChevronsUpDown, Loader2 } from "lucide-react"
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
import { useAppDispatch, useAppSelector } from "@/store/hooks"

import { fetchManagerList } from "@/store/slices/employeeslice"

interface EmployeeSearchSelectProps {
  value?: number
  excludeId?: number
  onChange: (value: number) => void
  placeholder?: string
  error?: string
}

export function EmployeeSearchSelect({
  value,
  excludeId,
  onChange,
  placeholder = "Select manager...",
  error,
}: EmployeeSearchSelectProps) {
  const [open, setOpen] = React.useState(false)
  const dispatch = useAppDispatch()
  const { managerList, managerLoading: loading } = useAppSelector((state) => state.employee)
  const [hasFetched, setHasFetched] = React.useState(false)

  React.useEffect(() => {
    if (!hasFetched) {
      dispatch(fetchManagerList())
      setHasFetched(true)
    }
  }, [dispatch, hasFetched])

  const filteredList = React.useMemo(() => {
    return managerList.filter(emp => emp.id !== excludeId)
  }, [managerList, excludeId])

  const selectedEmployee = managerList.find((emp) => emp.id === value)

  return (
    <div className="flex flex-col gap-2">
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
                {value && (selectedEmployee || (value && managerList.length > 0))
                ? selectedEmployee 
                    ? `${selectedEmployee.name} (${selectedEmployee.employeeNo || `EMP-${selectedEmployee.id}`})`
                    : `ID: ${value}`
                : placeholder}
            </span>
            {loading ? (
              <Loader2 className="ml-2 h-4 w-4 shrink-0 animate-spin opacity-50" />
            ) : (
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 shadow-lg border-slate-200" align="start">
          <Command className="rounded-lg">
            <CommandInput placeholder="Search employee..." className="h-10" />
            <CommandList className="max-h-[300px]">
              <CommandEmpty className="py-6 text-sm text-slate-500">
                {loading ? "Loading managers..." : "No employees found."}
              </CommandEmpty>
              <CommandGroup>
                {filteredList.map((emp) => {
                  const itemValue = `${emp.name} ${emp.employeeNo || `EMP-${emp.id}`}`.toLowerCase();
                  return (
                    <CommandItem
                      key={emp.id}
                      disabled={false}
                      value={itemValue}
                      onSelect={() => {
                        onChange(emp.id);
                        setOpen(false);
                      }}

                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      className="flex items-center px-4 py-3 cursor-pointer !opacity-100 !pointer-events-auto aria-selected:bg-slate-100 data-[disabled]:opacity-100 data-[disabled]:pointer-events-auto"
                    >
                      <Check
                        className={cn(
                          "mr-3 h-4 w-4 text-emerald-600/50 flex-shrink-0",
                          value === emp.id ? "opacity-100" : "opacity-0"
                        )}
                      />

                      <div className="flex flex-col flex-1 overflow-hidden !opacity-100">
                        <span className="font-medium text-slate-900 truncate block !opacity-100">
                          {emp.name}
                        </span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest truncate block !opacity-100">
                          {emp.employeeNo || `EMP-${emp.id}`}
                        </span>
                      </div>
                    </CommandItem>

                  );
                })}

              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}

