import Link from "next/link";
import {
  Package,
  ShoppingCart,
  BarChart3,
  MessageSquare,
  Bell,
  ArrowRight,
  Zap,
  Globe,
  Shield,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto max-w-6xl flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
              S
            </div>
            <span className="font-semibold text-lg">ShopLab</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto max-w-6xl px-6 py-24 text-center">
        <div className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium mb-6">
          <Zap className="h-3 w-3 mr-1" />
          AI-Powered E-Commerce Operations
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight max-w-4xl mx-auto">
          Your AI operations team for e-commerce
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mt-6">
          ShopLab monitors your inventory, orders, and sales 24/7. Get proactive
          alerts, intelligent analysis, and a conversational AI assistant — all
          in one platform.
        </p>
        <div className="flex items-center justify-center gap-4 mt-8">
          <Link
            href="/signup"
            className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 transition-colors"
          >
            Start Free Trial
            <ArrowRight className="h-4 w-4 ml-2" />
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-md border px-6 py-3 text-sm font-medium hover:bg-accent transition-colors"
          >
            View Demo
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto max-w-6xl px-6 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Package,
              title: "Inventory Monitoring",
              description:
                "Real-time stock level tracking with low stock alerts and demand forecasting",
            },
            {
              icon: ShoppingCart,
              title: "Order Analytics",
              description:
                "Track orders across platforms, detect anomalies, and optimize fulfillment",
            },
            {
              icon: BarChart3,
              title: "Sales Intelligence",
              description:
                "AI-powered sales trend analysis, revenue forecasting, and performance insights",
            },
            {
              icon: Bell,
              title: "Proactive Alerts",
              description:
                "Get notified via email, Slack, or webhook before issues become problems",
            },
            {
              icon: MessageSquare,
              title: "AI Chat Assistant",
              description:
                "Ask questions about your business in natural language and get instant answers",
            },
            {
              icon: Globe,
              title: "Multi-Platform",
              description:
                "Connect Brink Commerce, Shopify, WooCommerce, and more from one dashboard",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border p-6 hover:shadow-md transition-shadow"
            >
              <feature.icon className="h-8 w-8 text-primary mb-3" />
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust */}
      <section className="container mx-auto max-w-6xl px-6 py-16 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Shield className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Enterprise-grade security</h2>
        </div>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Multi-tenant isolation, webhook signature verification, encrypted
          secrets, and full audit logging. Your data stays yours.
        </p>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="container mx-auto max-w-6xl px-6 py-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-primary text-primary-foreground font-bold text-xs">
              S
            </div>
            <span className="text-sm text-muted-foreground">
              ShopLab Commerce Agent
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Built with Next.js, Convex, and Vercel AI SDK
          </p>
        </div>
      </footer>
    </div>
  );
}
