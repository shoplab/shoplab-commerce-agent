"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Bell,
  CheckCircle,
  Eye,
  AlertTriangle,
  XCircle,
  Info,
} from "lucide-react";
import { formatRelativeTime, severityColor } from "@/lib/utils";
import type { Id } from "../../../../convex/_generated/dataModel";

const TENANT_ID = "demo-tenant";

export default function AlertsPage() {
  const activeAlerts = useQuery(api.alerts.getByTenant, {
    tenant_id: TENANT_ID,
    resolved: false,
    limit: 50,
  });
  const resolvedAlerts = useQuery(api.alerts.getByTenant, {
    tenant_id: TENANT_ID,
    resolved: true,
    limit: 50,
  });
  const acknowledgeAlert = useMutation(api.alerts.acknowledge);
  const resolveAlert = useMutation(api.alerts.resolve);

  const handleAcknowledge = async (alertId: Id<"alerts">) => {
    await acknowledgeAlert({ alertId, acknowledged_by: "user" });
  };

  const handleResolve = async (alertId: Id<"alerts">) => {
    await resolveAlert({ alertId });
  };

  const severityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return <XCircle className="h-4 w-4" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const renderAlertList = (
    alerts: typeof activeAlerts,
    showActions: boolean
  ) => {
    if (!alerts) {
      return (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      );
    }

    if (alerts.length === 0) {
      return (
        <div className="py-12 text-center">
          <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No alerts</p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {alerts.map((alert) => (
          <div
            key={alert._id}
            className={`rounded-lg border p-4 ${severityColor(alert.severity)}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                {severityIcon(alert.severity)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium">{alert.title}</h3>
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
                    <Badge variant="outline">{alert.type}</Badge>
                  </div>
                  <p className="text-sm mt-1 opacity-80">{alert.message}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs opacity-60">
                    <span>{formatRelativeTime(alert.created_at)}</span>
                    {alert.acknowledged && <span>Acknowledged</span>}
                    {alert.entity_id && (
                      <span>Entity: {alert.entity_id}</span>
                    )}
                  </div>
                </div>
              </div>
              {showActions && (
                <div className="flex gap-2 shrink-0">
                  {!alert.acknowledged && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAcknowledge(alert._id)}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      Ack
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleResolve(alert._id)}
                  >
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Resolve
                  </Button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Alerts</h1>
        <p className="text-muted-foreground">
          Monitor and manage system alerts
        </p>
      </div>

      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">
            Active ({activeAlerts?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="resolved">
            Resolved ({resolvedAlerts?.length ?? 0})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="active" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Alerts</CardTitle>
              <CardDescription>
                Alerts requiring your attention
              </CardDescription>
            </CardHeader>
            <CardContent>{renderAlertList(activeAlerts, true)}</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="resolved" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Resolved Alerts</CardTitle>
              <CardDescription>Previously resolved alerts</CardDescription>
            </CardHeader>
            <CardContent>{renderAlertList(resolvedAlerts, false)}</CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
