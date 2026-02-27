"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MetricCard } from "@/components/dashboard/metric-card";
import { MetricCardSkeleton, TableSkeleton } from "@/components/dashboard/loading-skeleton";
import { Package, AlertTriangle, XCircle, CheckCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const TENANT_ID = "demo-tenant";

export default function InventoryPage() {
  const healthSummary = useQuery(api.inventory.getHealthSummary, {
    tenant_id: TENANT_ID,
  });
  const inventory = useQuery(api.inventory.getByTenant, {
    tenant_id: TENANT_ID,
    limit: 100,
  });
  const lowStock = useQuery(api.inventory.getLowStock, {
    tenant_id: TENANT_ID,
  });

  const isLoading = healthSummary === undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
        <p className="text-muted-foreground">
          Monitor stock levels and manage inventory
        </p>
      </div>

      {/* Health Summary */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          <>
            <MetricCardSkeleton />
            <MetricCardSkeleton />
            <MetricCardSkeleton />
            <MetricCardSkeleton />
          </>
        ) : (
          <>
            <MetricCard
              title="Total SKUs"
              value={healthSummary?.total ?? 0}
              description="Tracked inventory items"
              icon={Package}
            />
            <MetricCard
              title="Healthy"
              value={healthSummary?.healthy ?? 0}
              description="Above threshold"
              icon={CheckCircle}
            />
            <MetricCard
              title="Low Stock"
              value={healthSummary?.low ?? 0}
              description="Below threshold"
              icon={AlertTriangle}
            />
            <MetricCard
              title="Out of Stock"
              value={healthSummary?.outOfStock ?? 0}
              description="Zero available"
              icon={XCircle}
            />
          </>
        )}
      </div>

      {/* Low Stock Warnings */}
      {lowStock && lowStock.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <AlertTriangle className="h-4 w-4" />
              Low Stock Warnings
            </CardTitle>
            <CardDescription className="text-yellow-700">
              {lowStock.length} items need attention
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStock.map((item) => {
                const threshold = item.low_stock_threshold ?? 10;
                const percentage = Math.min((item.available / threshold) * 100, 100);
                return (
                  <div key={item._id} className="flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.sku}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Progress value={percentage} className="h-2 flex-1" />
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {item.available} / {threshold}
                        </span>
                      </div>
                    </div>
                    <Badge variant={item.available <= 0 ? "destructive" : "warning"}>
                      {item.available <= 0 ? "Out of stock" : "Low"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Full Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Inventory</CardTitle>
          <CardDescription>Current stock levels for all tracked items</CardDescription>
        </CardHeader>
        <CardContent>
          {!inventory ? (
            <TableSkeleton rows={10} />
          ) : inventory.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No inventory data yet. Connect a platform to start tracking.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-2 font-medium">SKU</th>
                    <th className="pb-2 font-medium">Location</th>
                    <th className="pb-2 font-medium text-right">Total</th>
                    <th className="pb-2 font-medium text-right">Available</th>
                    <th className="pb-2 font-medium text-right">Reserved</th>
                    <th className="pb-2 font-medium text-right">Incoming</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map((item) => {
                    const threshold = item.low_stock_threshold ?? 10;
                    const status =
                      item.available <= 0
                        ? "Out of stock"
                        : item.available <= threshold
                          ? "Low"
                          : "Healthy";
                    return (
                      <tr key={item._id} className="border-b last:border-0">
                        <td className="py-2 font-medium">{item.sku}</td>
                        <td className="py-2 text-muted-foreground">
                          {item.location_name ?? "Default"}
                        </td>
                        <td className="py-2 text-right">{item.quantity}</td>
                        <td className="py-2 text-right">{item.available}</td>
                        <td className="py-2 text-right">{item.reserved}</td>
                        <td className="py-2 text-right">{item.incoming ?? "—"}</td>
                        <td className="py-2">
                          <Badge
                            variant={
                              status === "Out of stock"
                                ? "destructive"
                                : status === "Low"
                                  ? "warning"
                                  : "success"
                            }
                          >
                            {status}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
