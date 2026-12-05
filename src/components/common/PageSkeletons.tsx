import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  const gridCols =
    count === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : count === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'

  return (
    <div className={`grid ${gridCols} gap-4`}>
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} className="rounded-xl border border-border bg-card shadow-sm">
          <CardContent className="p-5 flex items-start justify-between gap-4">
            <div className="space-y-2.5 flex-1">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-7 w-16" />
              <Skeleton className="h-3 w-28" />
            </div>
            <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export function TableRowsSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4">
          <div className="space-y-2 flex-1 min-w-0">
            <Skeleton className="h-4 w-44 max-w-full" />
            <Skeleton className="h-3 w-64 max-w-full" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full hidden sm:block" />
          <Skeleton className="h-6 w-24 rounded-md hidden md:block" />
          <div className="flex items-center gap-2 shrink-0">
            <Skeleton className="h-8 w-20 rounded-lg" />
            <Skeleton className="h-8 w-24 rounded-lg hidden sm:block" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function TablePageSkeleton({
  statCards = 0,
  rows = 6,
  withHeader = true,
}: {
  statCards?: number
  rows?: number
  withHeader?: boolean
}) {
  return (
    <div className="w-full space-y-6">
      {withHeader && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-2">
            <Skeleton className="h-7 w-52" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-9 w-28 rounded-xl" />
            <Skeleton className="h-9 w-28 rounded-xl" />
          </div>
        </div>
      )}

      {statCards > 0 && <StatCardsSkeleton count={statCards} />}

      <Card className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <CardHeader className="px-4 sm:px-6 py-4 border-b border-border bg-muted/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-9 w-full sm:w-64 rounded-lg" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <TableRowsSkeleton rows={rows} />
        </CardContent>
      </Card>
    </div>
  )
}

export function DashboardSkeleton({ statCards = 4 }: { statCards?: number }) {
  return (
    <div className="w-full space-y-6">
      <StatCardsSkeleton count={statCards} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[0, 1].map((idx) => (
          <Card key={idx} className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <CardHeader className="px-6 py-4 border-b border-border bg-muted/30">
              <Skeleton className="h-5 w-44" />
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <Skeleton className="h-56 w-full rounded-xl" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <CardHeader className="px-6 py-4 border-b border-border bg-muted/30">
          <Skeleton className="h-5 w-40" />
        </CardHeader>
        <CardContent className="p-0">
          <TableRowsSkeleton rows={4} />
        </CardContent>
      </Card>
    </div>
  )
}

export function CardGridSkeleton({ cards = 6, columns = 2 }: { cards?: number; columns?: 1 | 2 | 3 }) {
  const gridClass =
    columns === 1
      ? 'grid-cols-1'
      : columns === 3
        ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
        : 'grid-cols-1 md:grid-cols-2'

  return (
    <div className={`grid ${gridClass} gap-4 p-4 sm:p-6`}>
      {Array.from({ length: cards }).map((_, i) => (
        <Card key={i} className="rounded-xl border border-border bg-card shadow-xs">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-44 max-w-full" />
                <Skeleton className="h-3.5 w-32" />
              </div>
              <Skeleton className="h-6 w-20 rounded-full shrink-0" />
            </div>
            <Skeleton className="h-3 w-full" />
            <div className="flex items-center justify-between pt-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-28 rounded-lg" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export function FormPageSkeleton() {
  return (
    <div className="w-full space-y-6">
      <Card className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <CardHeader className="px-6 py-4 border-b border-border bg-muted/30">
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            ))}
          </div>
          <Skeleton className="h-36 w-full rounded-xl" />
          <div className="flex justify-end">
            <Skeleton className="h-10 w-36 rounded-xl" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
