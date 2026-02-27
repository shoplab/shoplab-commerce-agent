"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Bell,
  Mail,
  MessageSquare,
  Webhook,
  Shield,
  Plug,
  Save,
} from "lucide-react";

const ALERT_TYPES = [
  { type: "inventory.low_stock", label: "Low Stock", description: "When inventory drops below threshold" },
  { type: "inventory.overstock", label: "Overstock", description: "When inventory is above healthy levels" },
  { type: "sales.sudden_drop", label: "Sales Drop", description: "Significant decrease in sales velocity" },
  { type: "sales.unusual_spike", label: "Sales Spike", description: "Unusual increase in orders" },
  { type: "order.fulfillment_delay", label: "Fulfillment Delay", description: "Orders stuck in processing" },
  { type: "product.rating_drop", label: "Rating Drop", description: "Product rating fell significantly" },
  { type: "product.negative_reviews", label: "Negative Reviews", description: "Cluster of low-rated reviews" },
];

export default function SettingsPage() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [slackNotifications, setSlackNotifications] = useState(false);
  const [webhookNotifications, setWebhookNotifications] = useState(false);
  const [lowStockThreshold, setLowStockThreshold] = useState("10");
  const [notificationEmails, setNotificationEmails] = useState("");
  const [slackWebhook, setSlackWebhook] = useState("");
  const [customWebhook, setCustomWebhook] = useState("");

  const [alertPrefs, setAlertPrefs] = useState<Record<string, boolean>>(
    Object.fromEntries(ALERT_TYPES.map((t) => [t.type, true]))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure notifications, alert thresholds, and platform connections
        </p>
      </div>

      <Tabs defaultValue="notifications">
        <TabsList>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="alerts">Alert Rules</TabsTrigger>
          <TabsTrigger value="platforms">Platforms</TabsTrigger>
        </TabsList>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-4 mt-4">
          {/* Email */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <CardTitle className="text-base">Email Notifications</CardTitle>
                    <CardDescription>Receive alerts via email</CardDescription>
                  </div>
                </div>
                <Switch
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                />
              </div>
            </CardHeader>
            {emailNotifications && (
              <CardContent>
                <div className="space-y-2">
                  <Label htmlFor="emails">Notification Emails</Label>
                  <Input
                    id="emails"
                    placeholder="email@example.com, another@example.com"
                    value={notificationEmails}
                    onChange={(e) => setNotificationEmails(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Comma-separated list of email addresses
                  </p>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Slack */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MessageSquare className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <CardTitle className="text-base">Slack Notifications</CardTitle>
                    <CardDescription>Send alerts to a Slack channel</CardDescription>
                  </div>
                </div>
                <Switch
                  checked={slackNotifications}
                  onCheckedChange={setSlackNotifications}
                />
              </div>
            </CardHeader>
            {slackNotifications && (
              <CardContent>
                <div className="space-y-2">
                  <Label htmlFor="slack">Slack Webhook URL</Label>
                  <Input
                    id="slack"
                    type="url"
                    placeholder="https://hooks.slack.com/services/..."
                    value={slackWebhook}
                    onChange={(e) => setSlackWebhook(e.target.value)}
                  />
                </div>
              </CardContent>
            )}
          </Card>

          {/* Custom Webhook */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Webhook className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <CardTitle className="text-base">Custom Webhook</CardTitle>
                    <CardDescription>Forward alerts to your endpoint</CardDescription>
                  </div>
                </div>
                <Switch
                  checked={webhookNotifications}
                  onCheckedChange={setWebhookNotifications}
                />
              </div>
            </CardHeader>
            {webhookNotifications && (
              <CardContent>
                <div className="space-y-2">
                  <Label htmlFor="webhook">Webhook URL</Label>
                  <Input
                    id="webhook"
                    type="url"
                    placeholder="https://your-api.com/webhooks/alerts"
                    value={customWebhook}
                    onChange={(e) => setCustomWebhook(e.target.value)}
                  />
                </div>
              </CardContent>
            )}
          </Card>

          {/* Thresholds */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Alert Thresholds</CardTitle>
              <CardDescription>Configure when alerts are triggered</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="lowStock">Low Stock Threshold</Label>
                <Input
                  id="lowStock"
                  type="number"
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Alert when available inventory drops below this number
                </p>
              </div>
            </CardContent>
          </Card>

          <Button className="w-full sm:w-auto">
            <Save className="h-4 w-4 mr-2" />
            Save Notification Settings
          </Button>
        </TabsContent>

        {/* Alert Rules Tab */}
        <TabsContent value="alerts" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Alert Rules
              </CardTitle>
              <CardDescription>
                Choose which alert types are active
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {ALERT_TYPES.map((alertType) => (
                <div
                  key={alertType.type}
                  className="flex items-center justify-between py-2"
                >
                  <div>
                    <p className="text-sm font-medium">{alertType.label}</p>
                    <p className="text-xs text-muted-foreground">
                      {alertType.description}
                    </p>
                  </div>
                  <Switch
                    checked={alertPrefs[alertType.type] ?? true}
                    onCheckedChange={(checked) =>
                      setAlertPrefs((prev) => ({
                        ...prev,
                        [alertType.type]: checked,
                      }))
                    }
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Button className="mt-4">
            <Save className="h-4 w-4 mr-2" />
            Save Alert Rules
          </Button>
        </TabsContent>

        {/* Platforms Tab */}
        <TabsContent value="platforms" className="space-y-4 mt-4">
          {/* Brink */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Plug className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <CardTitle className="text-base">Brink Commerce</CardTitle>
                    <CardDescription>Connect your Brink Commerce store</CardDescription>
                  </div>
                </div>
                <Badge variant="secondary">Not Connected</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>API Key</Label>
                <Input type="password" placeholder="Enter Brink API key" />
              </div>
              <div className="space-y-2">
                <Label>Webhook Secret</Label>
                <Input type="password" placeholder="Enter webhook secret" />
              </div>
              <Button>Connect Brink</Button>
            </CardContent>
          </Card>

          {/* Shopify */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Plug className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <CardTitle className="text-base">Shopify</CardTitle>
                    <CardDescription>Connect your Shopify store</CardDescription>
                  </div>
                </div>
                <Badge variant="secondary">Not Connected</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Shop Domain</Label>
                <Input placeholder="your-store.myshopify.com" />
              </div>
              <div className="space-y-2">
                <Label>API Key</Label>
                <Input type="password" placeholder="Enter Shopify API key" />
              </div>
              <div className="space-y-2">
                <Label>Webhook Secret</Label>
                <Input type="password" placeholder="Enter webhook secret" />
              </div>
              <Button>Connect Shopify</Button>
            </CardContent>
          </Card>

          {/* WooCommerce */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Plug className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <CardTitle className="text-base">WooCommerce</CardTitle>
                    <CardDescription>Connect your WooCommerce store</CardDescription>
                  </div>
                </div>
                <Badge variant="secondary">Not Connected</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Store URL</Label>
                <Input placeholder="https://your-store.com" />
              </div>
              <div className="space-y-2">
                <Label>Consumer Key</Label>
                <Input type="password" placeholder="Enter consumer key" />
              </div>
              <div className="space-y-2">
                <Label>Consumer Secret</Label>
                <Input type="password" placeholder="Enter consumer secret" />
              </div>
              <Button>Connect WooCommerce</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
