"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Building2,
  Plug,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: "org", label: "Organization", icon: Building2 },
  { id: "platform", label: "Connect Platform", icon: Plug },
  { id: "alerts", label: "Configure Alerts", icon: Bell },
];

const PLATFORMS = [
  {
    id: "brink",
    name: "Brink Commerce",
    description: "Swedish headless commerce platform",
  },
  {
    id: "shopify",
    name: "Shopify",
    description: "The leading e-commerce platform",
  },
  {
    id: "woocommerce",
    name: "WooCommerce",
    description: "WordPress e-commerce plugin",
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [orgName, setOrgName] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");

  const currentStep = STEPS[step];
  const canProceed =
    (step === 0 && orgName.trim()) ||
    (step === 1 && selectedPlatform) ||
    step === 2;

  const handleComplete = () => {
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="border-b">
        <div className="container mx-auto max-w-3xl px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
              S
            </div>
            <span className="font-semibold">ShopLab Setup</span>
          </div>
        </div>
      </div>

      {/* Steps indicator */}
      <div className="border-b">
        <div className="container mx-auto max-w-3xl px-6 py-4">
          <div className="flex items-center gap-4">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center gap-2">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium",
                    i < step
                      ? "bg-primary text-primary-foreground"
                      : i === step
                        ? "bg-primary/10 text-primary border-2 border-primary"
                        : "bg-muted text-muted-foreground"
                  )}
                >
                  {i < step ? <CheckCircle className="h-4 w-4" /> : i + 1}
                </div>
                <span
                  className={cn(
                    "text-sm font-medium hidden sm:inline",
                    i === step ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {s.label}
                </span>
                {i < STEPS.length - 1 && (
                  <div className="h-px w-8 bg-border" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 container mx-auto max-w-3xl px-6 py-8">
        {/* Step 1: Organization */}
        {step === 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Tell us about your organization</CardTitle>
              <CardDescription>
                This helps us set up your tenant and configure your workspace
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="orgName">Organization Name</Label>
                <Input
                  id="orgName"
                  placeholder="Acme Commerce"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Platform Connection */}
        {step === 1 && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Connect your e-commerce platform</CardTitle>
                <CardDescription>
                  Choose the platform you want to connect first. You can add more later.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {PLATFORMS.map((platform) => (
                    <button
                      key={platform.id}
                      className={cn(
                        "flex items-center gap-4 rounded-lg border p-4 text-left transition-colors",
                        selectedPlatform === platform.id
                          ? "border-primary bg-primary/5"
                          : "hover:bg-accent"
                      )}
                      onClick={() => setSelectedPlatform(platform.id)}
                    >
                      <Plug className="h-5 w-5 text-muted-foreground shrink-0" />
                      <div className="flex-1">
                        <p className="font-medium">{platform.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {platform.description}
                        </p>
                      </div>
                      {selectedPlatform === platform.id && (
                        <Badge variant="default">Selected</Badge>
                      )}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {selectedPlatform && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    API Credentials (Optional)
                  </CardTitle>
                  <CardDescription>
                    You can skip this and configure later in Settings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="apiKey">API Key</Label>
                    <Input
                      id="apiKey"
                      type="password"
                      placeholder="Enter API key"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="webhookSecret">Webhook Secret</Label>
                    <Input
                      id="webhookSecret"
                      type="password"
                      placeholder="Enter webhook secret"
                      value={webhookSecret}
                      onChange={(e) => setWebhookSecret(e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Step 3: Alert Configuration */}
        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>You&apos;re all set!</CardTitle>
              <CardDescription>
                We&apos;ve configured default alert settings for you. You can customize
                these anytime in Settings.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border p-4 space-y-3">
                <p className="text-sm font-medium">Default alerts enabled:</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">Low Stock Alerts</Badge>
                  <Badge variant="secondary">Sales Anomalies</Badge>
                  <Badge variant="secondary">Fulfillment Delays</Badge>
                  <Badge variant="secondary">Negative Reviews</Badge>
                </div>
              </div>
              <div className="rounded-lg border p-4 space-y-3">
                <p className="text-sm font-medium">What happens next:</p>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
                    Your dashboard will show real-time data as events arrive
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
                    AI agents will monitor your data and create alerts
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
                    Use the AI chat to ask questions about your business
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={() => setStep(step - 1)}
            disabled={step === 0}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep(step + 1)} disabled={!canProceed}>
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleComplete}>
              Go to Dashboard
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
