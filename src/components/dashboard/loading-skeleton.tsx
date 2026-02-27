import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function MetricCardSkeleton() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="h-4 w-24 bg-muted animate-pulse rounded" />
        <div className="h-4 w-4 bg-muted animate-pulse rounded" />
      </CardHeader>
      <CardContent>
        <div className="h-8 w-32 bg-muted animate-pulse rounded mb-1" />
        <div className="h-3 w-20 bg-muted animate-pulse rounded" />
      </CardContent>
    </Card>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      <div className="flex gap-4 px-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-4 flex-1 bg-muted animate-pulse rounded" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 px-4 py-2">
          {[1, 2, 3, 4].map((j) => (
            <div key={j} className="h-4 flex-1 bg-muted animate-pulse rounded" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="h-[300px] w-full bg-muted/50 animate-pulse rounded-lg flex items-center justify-center">
      <p className="text-muted-foreground text-sm">Loading chart...</p>
    </div>
  );
}
