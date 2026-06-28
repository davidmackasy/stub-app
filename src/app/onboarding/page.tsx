import { GatedPage } from "@/components/GatedPage";
import { OnboardingClient } from "@/components/onboarding/OnboardingClient";

export default function OnboardingPage() {
  return (
    <GatedPage feature="onboarding">
      <OnboardingClient />
    </GatedPage>
  );
}
