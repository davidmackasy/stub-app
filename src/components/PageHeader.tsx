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
    <header className="border-b border-hairline pb-4 pt-[max(1rem,env(safe-area-inset-top))] lg:pt-6">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl tracking-tight text-ink">{title}</h1>
        {!active && (
          <span className="rounded-full bg-hairline px-2 py-0.5 text-[10px] uppercase tracking-wide text-clay">
            Gated
          </span>
        )}
      </div>
      {subtitle && <p className="mt-1 text-sm text-clay">{subtitle}</p>}
    </header>
  );
}
