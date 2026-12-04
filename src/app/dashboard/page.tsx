"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { MetricCard } from "@/components/dashboard/metric-card";
import { MetricCardSkeleton, ChartSkeleton } from "@/components/dashboard/loading-skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingCart,
  DollarSign,
  Package,
  Bell,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { formatCurrency, formatNumber, formatRelativeTime, severityColor } from "@/lib/utils";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

// TODO: Replace with actual tenant ID from auth context
const TENANT_ID = "demo-tenant";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export default function DashboardOverview() {
  // Fixed at mount so the query arguments stay stable across renders.
  const [since] = useState(() => Date.now() - THIRTY_DAYS_MS);
  const revenue = useQuery(api.orders.getRevenue, {
    tenant_id: TENANT_ID,
    since,
  });
  const inventoryHealth = useQuery(api.inventory.getHealthSummary, {
    tenant_id: TENANT_ID,
  });
  const activeAlerts = useQuery(api.alerts.getActiveCount, {
    tenant_id: TENANT_ID,
  });
  const orderTrends = useQuery(api.orders.getOrderTrends, {
    tenant_id: TENANT_ID,
    days: 30,
  });
  const recentOrders = useQuery(api.orders.getRecent, {
    tenant_id: TENANT_ID,
    limit: 5,
  });
  const recentAlerts = useQuery(api.alerts.getActive, {
    tenant_id: TENANT_ID,
  });

  const isLoading = revenue === undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your e-commerce operations
        </p>
      </div>

      {/* Key Metrics */}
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
              title="Total Revenue"
              value={formatCurrency(revenue?.total ?? 0)}
              description="Last 30 days"
              icon={DollarSign}
            />
            <MetricCard
              title="Total Orders"
              value={formatNumber(revenue?.count ?? 0)}
              description={`Avg: ${formatCurrency(revenue?.average ?? 0)}`}
              icon={ShoppingCart}
            />
            <MetricCard
              title="Inventory Health"
              value={`${inventoryHealth?.healthy ?? 0} / ${inventoryHealth?.total ?? 0}`}
              description={`${inventoryHealth?.low ?? 0} low, ${inventoryHealth?.outOfStock ?? 0} out of stock`}
              icon={Package}
            />
            <MetricCard
              title="Active Alerts"
              value={activeAlerts ?? 0}
              description="Requires attention"
              icon={Bell}
            />
          </>
        )}
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Revenue Chart */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Revenue Trend
            </CardTitle>
            <CardDescription>Daily revenue over the last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            {!orderTrends ? (
              <ChartSkeleton />
            ) : orderTrends.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No order data yet. Connect a platform to start tracking.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={orderTrends}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    className="text-xs"
                    tickFormatter={(v) => new Date(v).toLocaleDateString("en", { month: "short", day: "numeric" })}
                  />
                  <YAxis className="text-xs" />
                  <Tooltip
                    formatter={(value) => [
                      typeof value === "number" ? formatCurrency(value) : value,
                      "Revenue",
                    ]}
                    labelFormatter={(label) => new Date(label).toLocaleDateString()}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--primary))"
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Recent Alerts */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Recent Alerts
            </CardTitle>
            <CardDescription>Active alerts requiring attention</CardDescription>
          </CardHeader>
          <CardContent>
            {!recentAlerts ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 bg-muted animate-pulse rounded" />
                ))}
              </div>
            ) : recentAlerts.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">
                No active alerts. Everything looks good!
              </p>
            ) : (
              <div className="space-y-3">
                {recentAlerts.slice(0, 5).map((alert) => (
                  <div
                    key={alert._id}
                    className={`flex items-start gap-3 rounded-lg border p-3 ${severityColor(alert.severity)}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{alert.title}</p>
                      <p className="text-xs opacity-80 truncate">{alert.message}</p>
                    </div>
                    <Badge
                      variant={
                        alert.severity === "critical"
                          ? "destructive"
                          : alert.severity === "warning"
                            ? "warning"
                            : "secondary"
                      }
                    >
                      {alert.severity}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
          <CardDescription>Latest orders across all platforms</CardDescription>
        </CardHeader>
        <CardContent>
          {!recentOrders ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-10 bg-muted animate-pulse rounded" />
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No orders yet. Connect a platform to start receiving orders.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-2 font-medium">Order</th>
                    <th className="pb-2 font-medium">Customer</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium text-right">Total</th>
                    <th className="pb-2 font-medium text-right">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id} className="border-b last:border-0">
                      <td className="py-2 font-medium">#{order.order_number}</td>
                      <td className="py-2 text-muted-foreground">{order.customer_email}</td>
                      <td className="py-2">
                        <Badge variant={order.status === "fulfilled" ? "success" : "secondary"}>
                          {order.status}
                        </Badge>
                      </td>
                      <td className="py-2 text-right">{formatCurrency(order.total, order.currency)}</td>
                      <td className="py-2 text-right text-muted-foreground">
                        {formatRelativeTime(order.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
