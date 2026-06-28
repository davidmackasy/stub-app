import type { FeatureKey } from "@/lib/features";
import { isActive } from "@/lib/features";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  feature: FeatureKey;
};

export function PageHeader({ title, subtitle, feature }: PageHeaderProps) {
  const active = isActive(feature);

  return (
    <header className="border-b border-stub-border px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {!active && (
          <span className="rounded-full bg-stub-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-stub-muted-foreground">
            Gated
          </span>
        )}
      </div>
      {subtitle && (
        <p className="mt-1 text-sm text-stub-muted-foreground">{subtitle}</p>
      )}
    </header>
  );
}
