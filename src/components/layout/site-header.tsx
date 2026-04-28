
import { useEffect } from "react"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCompanyList } from "@/store/slices/companyslice"
import { setSelectedCompanyId } from "@/store/slices/dashboardSlice"

export function SiteHeader() {
  const dispatch = useAppDispatch()
  const companies = useAppSelector((state) => state.company.companies)
  const selectedCompanyId = useAppSelector((state) => state.dashboard.selectedCompanyId)

  useEffect(() => {
    dispatch(fetchCompanyList({}))
  }, [dispatch])

  useEffect(() => {
    if (companies.length > 0 && !selectedCompanyId) {
      dispatch(setSelectedCompanyId(companies[0].id))
    }
  }, [companies, selectedCompanyId, dispatch])

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2"
        >
          /
        </Separator>
        <h1 className="text-base font-medium">DashBoard</h1>
        <div className="ml-auto flex items-center gap-2">
          <Select
            value={selectedCompanyId ?? ""}
            onValueChange={(val) => dispatch(setSelectedCompanyId(val))}
          >
            <SelectTrigger
              className="w-38 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate"
              id="select-company"
              size="sm"
            >
              <SelectValue placeholder="Choose Company" />
            </SelectTrigger>
            <SelectContent align="end">
              {companies.map((company) => (
                <SelectItem key={company.id} value={company.id}>
                  {company.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </header>
  )
}
