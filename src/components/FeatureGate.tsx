import type { FeatureKey } from "@/lib/features";
import { FEATURES, isActive } from "@/lib/features";

type FeatureGateProps = {
  feature: FeatureKey;
  children: React.ReactNode;
};

export function FeatureGate({ feature, children }: FeatureGateProps) {
  if (!isActive(feature)) {
    return null;
  }
  return <>{children}</>;
}

export function getFeatureLabel(feature: FeatureKey): string {
  return FEATURES[feature].label;
}
