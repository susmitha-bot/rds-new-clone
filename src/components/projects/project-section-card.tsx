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

export function ProjectSectionCards() {
  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      
      {/* 1) Total Project Budget */}
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Project Budget</CardDescription>
         <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">

            $4,250,000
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
            $2,125,000
          </CardTitle>
          <CardAction>
            <Badge variant="outline">50%</Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-3 text-sm">
          {/* Progress Bar - Grayscale */}
          <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div className="h-full w-1/2 rounded-full bg-zinc-900 dark:bg-zinc-100" />
          </div>
          <div className="text-muted-foreground">Verified disbursements</div>
        </CardFooter>
      </Card>

      {/* 3) Pending Claims */}
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Pending Claims</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            $840,000
          </CardTitle>
          <CardAction>
            <Badge variant="outline">18%</Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-3 text-sm">
          {/* Progress Bar - Grayscale */}
          <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div className="h-full w-[18%] rounded-full bg-zinc-500 dark:bg-zinc-400" />
          </div>
          <div className="text-muted-foreground">Currently under review</div>
        </CardFooter>
      </Card>

      {/* 4) Total Projects */}
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Overdue Claim </CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            142
          </CardTitle>
          <CardAction>
            <Badge variant="outline">Active</Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            12 New this month <IconTrendingUp className="size-4" />
          </div>
          <div className="text-muted-foreground">Current project count</div>
        </CardFooter>
      </Card>

    </div>
  )
}
