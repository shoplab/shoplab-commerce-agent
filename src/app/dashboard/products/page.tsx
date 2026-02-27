"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MetricCard } from "@/components/dashboard/metric-card";
import { MetricCardSkeleton, TableSkeleton } from "@/components/dashboard/loading-skeleton";
import { Tags, Star, Package, BarChart3 } from "lucide-react";
import { formatCurrency, statusColor } from "@/lib/utils";

const TENANT_ID = "demo-tenant";

export default function ProductsPage() {
  const products = useQuery(api.products.getByTenant, {
    tenant_id: TENANT_ID,
    limit: 100,
  });
  const productCount = useQuery(api.products.getCount, {
    tenant_id: TENANT_ID,
  });
  const sentimentSummary = useQuery(api.reviews.getSentimentSummary, {
    tenant_id: TENANT_ID,
  });

  const isLoading = products === undefined;
  const activeProducts = products?.filter((p) => p.status === "active") ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Products</h1>
        <p className="text-muted-foreground">
          Manage your product catalog and monitor performance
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
              title="Total Products"
              value={productCount ?? 0}
              icon={Tags}
            />
            <MetricCard
              title="Active"
              value={activeProducts.length}
              icon={Package}
            />
            <MetricCard
              title="Avg Rating"
              value={
                sentimentSummary?.averageRating
                  ? sentimentSummary.averageRating.toFixed(1)
                  : "—"
              }
              description={`${sentimentSummary?.total ?? 0} reviews`}
              icon={Star}
            />
            <MetricCard
              title="Sentiment"
              value={`${sentimentSummary?.positive ?? 0} / ${sentimentSummary?.negative ?? 0}`}
              description="Positive / Negative"
              icon={BarChart3}
            />
          </>
        )}
      </div>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle>Product Catalog</CardTitle>
          <CardDescription>All products across connected platforms</CardDescription>
        </CardHeader>
        <CardContent>
          {!products ? (
            <TableSkeleton rows={10} />
          ) : products.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No products yet. Connect a platform to sync your catalog.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-2 font-medium">Product</th>
                    <th className="pb-2 font-medium">SKU</th>
                    <th className="pb-2 font-medium">Category</th>
                    <th className="pb-2 font-medium text-right">Price</th>
                    <th className="pb-2 font-medium text-right">Stock</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium">Platform</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product._id} className="border-b last:border-0">
                      <td className="py-2">
                        <div className="flex items-center gap-3">
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt={product.name}
                              className="h-8 w-8 rounded object-cover"
                            />
                          ) : (
                            <div className="h-8 w-8 rounded bg-muted flex items-center justify-center">
                              <Package className="h-4 w-4 text-muted-foreground" />
                            </div>
                          )}
                          <span className="font-medium truncate max-w-[200px]">
                            {product.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-2 font-mono text-xs">{product.sku}</td>
                      <td className="py-2 text-muted-foreground">
                        {product.category ?? "—"}
                      </td>
                      <td className="py-2 text-right">
                        {formatCurrency(product.price, product.currency)}
                      </td>
                      <td className="py-2 text-right">
                        {product.inventory_quantity ?? "—"}
                      </td>
                      <td className="py-2">
                        <Badge
                          variant={
                            product.status === "active"
                              ? "success"
                              : product.status === "draft"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {product.status}
                        </Badge>
                      </td>
                      <td className="py-2">
                        <Badge variant="outline">{product.source}</Badge>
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
