
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SidebarTrigger } from "@/components/ui/sidebar"
export function SiteHeader() {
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
          {/* <Button variant="ghost" asChild size="sm" className="hidden sm:flex">
            <a
              href="https://github.com/shadcn-ui/ui/tree/main/apps/v4/app/(examples)/dashboard"
              rel="noopener noreferrer"
              target="_blank"
              className="dark:text-foreground"
            >
              GitHub
            </a>
          </Button> */}
            <Select  defaultValue="RDSIndia">
            <SelectTrigger
              className="w-38 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate"
              id={`selcte Area`}
             
              size="sm"
            >
              <SelectValue placeholder="Choose Region" />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="RDSIndia">RDS India</SelectItem>
              <SelectItem value="RDS UAE">RDS UAE</SelectItem>
              <SelectItem value="RDS Australia">RDS Australia</SelectItem>
              <SelectItem value="RDS USA">RDS USA</SelectItem>
             
            </SelectContent>
          </Select>
        </div>
      </div>
    </header>
  )
}
