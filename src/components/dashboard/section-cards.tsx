import { IconTrendingUp } from "@tabler/icons-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface OverviewData {
  total_project_budget: number
  claimed_funds: number
  claimed_funds_percentage: number
  pending_claims: number
  pending_claims_percentage: number
  total_projects: number
  new_projects_this_month: number
}

interface SectionCardsProps {
  overview?: OverviewData | null
}

function formatCurrency(val: number): string {
  if (!val) return "$0"
  if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(1)}B`
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`
  if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}K`
  return `$${val}`
}

export function SectionCards({ overview }: SectionCardsProps) {
  const claimedPct = overview?.claimed_funds_percentage ?? 50
  const pendingPct = overview?.pending_claims_percentage ?? 18

  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">

      {/* 1) Total Project Budget */}
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Project Budget</CardDescription>
         <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatCurrency(overview?.total_project_budget ?? 0)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline" className="font-mono">
              FY2024
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Overall Allocation <IconTrendingUp className="size-4" />
          </div>
          <div className="text-muted-foreground">Total funds authorized</div>
        </CardFooter>
      </Card>

      {/* 2) Claimed Funds */}
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Claimed Funds</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatCurrency(overview?.claimed_funds ?? 0)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">{claimedPct}%</Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-3 text-sm">
          <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div className="h-full rounded-full bg-zinc-900 dark:bg-zinc-100" style={{ width: `${Math.min(claimedPct, 100)}%` }} />
          </div>
          <div className="text-muted-foreground">Verified disbursements</div>
        </CardFooter>
      </Card>

      {/* 3) Pending Claims */}
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Pending Claims</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatCurrency(overview?.pending_claims ?? 0)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">{pendingPct}%</Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-3 text-sm">
          <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div className="h-full rounded-full bg-zinc-500 dark:bg-zinc-400" style={{ width: `${Math.min(pendingPct, 100)}%` }} />
          </div>
          <div className="text-muted-foreground">Currently under review</div>
        </CardFooter>
      </Card>

      {/* 4) Total Projects */}
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Projects</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {overview?.total_projects ?? 0}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">Active</Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {overview?.new_projects_this_month ?? 0} New this month <IconTrendingUp className="size-4" />
          </div>
          <div className="text-muted-foreground">Current project count</div>
        </CardFooter>
      </Card>

    </div>
  )
}
