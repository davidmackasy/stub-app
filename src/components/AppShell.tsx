import { BottomNav, TopNav } from "@/components/BottomNav";
import { RollieChatWidget } from "@/components/mascot/RollieChatWidget";
import { isActive } from "@/lib/features";
import { TAB_NAV } from "@/lib/nav";

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const hasTabs = TAB_NAV.some((item) => isActive(item.feature));

  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-paper text-ink">
      <TopNav />
      <main
        className={`mx-auto w-full max-w-6xl flex-1 overflow-x-hidden px-4 lg:px-8 ${
          hasTabs ? "pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-8" : ""
        }`}
      >
        {children}
      </main>
      <RollieChatWidget />
      <BottomNav />
    </div>
  );
}
