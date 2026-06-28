import { GatedPage } from "@/components/GatedPage";
import { PageHeader } from "@/components/PageHeader";

export default function OnboardingPage() {
  return (
    <GatedPage feature="onboarding">
      <PageHeader
        feature="onboarding"
        title="Welcome"
        subtitle="Snap it. Log it. Tax-ready."
      />
      <div className="px-4 py-6">
        <p className="text-sm text-stub-muted-foreground">
          Value slides and camera permission priming.
        </p>
      </div>
    </GatedPage>
  );
}
