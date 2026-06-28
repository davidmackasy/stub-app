import type { FeatureKey } from "@/lib/features";
import { FEATURES } from "@/lib/features";

type ComingSoonProps = {
  feature: FeatureKey;
};

export function ComingSoon({ feature }: ComingSoonProps) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-paper-elevated shadow-contact">
        <span className="text-2xl" aria-hidden>
          🚧
        </span>
      </div>
      <h1 className="text-xl text-ink">Coming soon</h1>
      <p className="mt-2 max-w-xs text-sm text-clay">
        {FEATURES[feature].label} is not active yet.
      </p>
    </div>
  );
}
