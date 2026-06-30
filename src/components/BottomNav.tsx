"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TabIcon } from "@/components/TabIcon";
import { isActive } from "@/lib/features";
import { TAB_NAV } from "@/lib/nav";

export function TopNav() {
  const pathname = usePathname();
  if (pathname === "/onboarding") return null;
  const tabs = TAB_NAV.filter((item) => isActive(item.feature));

  return (
    <header className="hidden border-b border-hairline bg-paper/95 backdrop-blur-md lg:block">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-8 py-4">
        <Link href="/" className="text-lg tracking-tight text-ink">
          Stub
        </Link>
        <nav className="flex items-center gap-6" aria-label="Main navigation">
          {tabs.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.feature}
                href={item.href}
                className={`text-sm ${active ? "text-receipt" : "text-clay"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        {isActive("capture") && (
          <Link
            href="/capture"
            className="rounded-xl bg-receipt px-4 py-2 text-sm text-paper shadow-receipt"
          >
            + Add screenshot
          </Link>
        )}
      </div>
    </header>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const tabs = TAB_NAV.filter((item) => isActive(item.feature));

  if (tabs.length === 0) return null;
  if (pathname === "/onboarding") return null;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-hairline bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      aria-label="Main navigation"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around">
        {tabs.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.feature}
              href={item.href}
              className={`flex min-h-[56px] min-w-[64px] flex-1 flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
                active ? "text-receipt" : "text-clay"
              }`}
            >
              <TabIcon name={item.icon} active={active} />
              <span className="text-[10px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
