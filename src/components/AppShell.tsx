import { BottomNav } from "@/components/BottomNav";
import { isActive } from "@/lib/features";
import { TAB_NAV } from "@/lib/nav";

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const hasTabs = TAB_NAV.some((item) => isActive(item.feature));

  return (
    <div className="flex min-h-dvh flex-col bg-stub-background text-stub-foreground">
      <main className={`mx-auto w-full max-w-lg flex-1 ${hasTabs ? "pb-20" : ""}`}>
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
