import type { FeatureKey } from "@/lib/features";
import { isActive } from "@/lib/features";
import { ComingSoon } from "@/components/ComingSoon";

type GatedPageProps = {
  feature: FeatureKey;
  children: React.ReactNode;
};

export function GatedPage({ feature, children }: GatedPageProps) {
  if (!isActive(feature)) {
    return <ComingSoon feature={feature} />;
  }
  return <>{children}</>;
}
