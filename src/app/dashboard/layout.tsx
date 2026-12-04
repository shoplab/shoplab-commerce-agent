import { ConvexAuthGate } from "@/components/dashboard/convex-auth-gate";
import { Sidebar } from "@/components/dashboard/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-background">
        <div className="container mx-auto p-6 max-w-7xl">
          <ConvexAuthGate>{children}</ConvexAuthGate>
        </div>
      </main>
    </div>
  );
}
