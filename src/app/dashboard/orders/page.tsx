"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MetricCard } from "@/components/dashboard/metric-card";
import { MetricCardSkeleton, ChartSkeleton, TableSkeleton } from "@/components/dashboard/loading-skeleton";
import { ShoppingCart, DollarSign, TrendingUp, Clock } from "lucide-react";
import { formatCurrency, formatNumber, formatRelativeTime } from "@/lib/utils";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const TENANT_ID = "demo-tenant";

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  processing: "#3b82f6",
  fulfilled: "#22c55e",
  cancelled: "#ef4444",
  refunded: "#8b5cf6",
};

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export default function OrdersPage() {
  // Fixed at mount so the query arguments stay stable across renders.
  const [since] = useState(() => Date.now() - THIRTY_DAYS_MS);
  const revenue = useQuery(api.orders.getRevenue, {
    tenant_id: TENANT_ID,
    since,
  });
  const orderTrends = useQuery(api.orders.getOrderTrends, {
    tenant_id: TENANT_ID,
    days: 30,
  });
  const statusBreakdown = useQuery(api.orders.getStatusBreakdown, {
    tenant_id: TENANT_ID,
  });
  const recentOrders = useQuery(api.orders.getRecent, {
    tenant_id: TENANT_ID,
    limit: 20,
  });

  const isLoading = revenue === undefined;

  const pieData = statusBreakdown
    ? Object.entries(statusBreakdown).map(([name, value]) => ({
        name,
        value,
      }))
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
        <p className="text-muted-foreground">
          Track orders and analyze sales performance
        </p>
      </div>

      {/* Metrics */}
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
              title="Revenue (30d)"
              value={formatCurrency(revenue?.total ?? 0)}
              icon={DollarSign}
            />
            <MetricCard
              title="Orders (30d)"
              value={formatNumber(revenue?.count ?? 0)}
              icon={ShoppingCart}
            />
            <MetricCard
              title="Avg Order Value"
              value={formatCurrency(revenue?.average ?? 0)}
              icon={TrendingUp}
            />
            <MetricCard
              title="Recent"
              value={recentOrders?.length ?? 0}
              description="Latest orders"
              icon={Clock}
            />
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Daily Orders</CardTitle>
            <CardDescription>Order count over the last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            {!orderTrends ? (
              <ChartSkeleton />
            ) : orderTrends.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No order data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={orderTrends}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    className="text-xs"
                    tickFormatter={(v) =>
                      new Date(v).toLocaleDateString("en", { month: "short", day: "numeric" })
                    }
                  />
                  <YAxis className="text-xs" />
                  <Tooltip
                    formatter={(value, name) => [
                      name === "revenue" && typeof value === "number"
                        ? formatCurrency(value)
                        : value,
                      name === "revenue" ? "Revenue" : "Orders",
                    ]}
                  />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status Breakdown</CardTitle>
            <CardDescription>Orders by status</CardDescription>
          </CardHeader>
          <CardContent>
            {!statusBreakdown || pieData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {pieData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_COLORS[entry.name] ?? "#94a3b8"}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {!recentOrders ? (
            <TableSkeleton rows={10} />
          ) : recentOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No orders yet
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-2 font-medium">Order</th>
                    <th className="pb-2 font-medium">Customer</th>
                    <th className="pb-2 font-medium">Items</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium">Payment</th>
                    <th className="pb-2 font-medium text-right">Total</th>
                    <th className="pb-2 font-medium text-right">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id} className="border-b last:border-0">
                      <td className="py-2 font-medium">#{order.order_number}</td>
                      <td className="py-2 text-muted-foreground">{order.customer_email}</td>
                      <td className="py-2">{order.line_items.length}</td>
                      <td className="py-2">
                        <Badge
                          variant={
                            order.status === "fulfilled"
                              ? "success"
                              : order.status === "cancelled"
                                ? "destructive"
                                : "secondary"
                          }
                        >
                          {order.status}
                        </Badge>
                      </td>
                      <td className="py-2">
                        <Badge variant={order.payment_status === "paid" ? "success" : "outline"}>
                          {order.payment_status ?? "—"}
                        </Badge>
                      </td>
                      <td className="py-2 text-right font-medium">
                        {formatCurrency(order.total, order.currency)}
                      </td>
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
