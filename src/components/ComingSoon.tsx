import { getFeatureLabel } from "@/components/FeatureGate";
import type { FeatureKey } from "@/lib/features";

type ComingSoonProps = {
  feature: FeatureKey;
};

export function ComingSoon({ feature }: ComingSoonProps) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-stub-muted">
        <span className="text-2xl" aria-hidden>
          🚧
        </span>
      </div>
      <h1 className="text-xl font-semibold text-stub-foreground">Coming soon</h1>
      <p className="mt-2 max-w-xs text-sm text-stub-muted-foreground">
        {getFeatureLabel(feature)} is not active yet. We&apos;re building Stub one
        feature at a time.
      </p>
    </div>
  );
}
