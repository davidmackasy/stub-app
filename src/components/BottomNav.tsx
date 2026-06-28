"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TabIcon } from "@/components/TabIcon";
import { isActive } from "@/lib/features";
import { TAB_NAV } from "@/lib/nav";

export function BottomNav() {
  const pathname = usePathname();
  const tabs = TAB_NAV.filter((item) => isActive(item.feature));

  if (tabs.length === 0) return null;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-stub-border bg-stub-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
      aria-label="Main navigation"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around">
        {tabs.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.feature}
              href={item.href}
              className={`flex min-h-[56px] min-w-[64px] flex-1 flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
                active ? "text-stub-accent" : "text-stub-muted-foreground"
              }`}
            >
              <TabIcon name={item.icon} active={active} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
