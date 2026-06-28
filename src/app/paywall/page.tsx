import { GatedPage } from "@/components/GatedPage";
import { PageHeader } from "@/components/PageHeader";

export default function PaywallPage() {
  return (
    <GatedPage feature="paywall">
      <PageHeader
        feature="paywall"
        title="Plans"
        subtitle="Choose what works for you"
      />
      <div className="px-4 py-6">
        <p className="text-sm text-stub-muted-foreground">
          Stripe checkout — activated in Phase 4.
        </p>
      </div>
    </GatedPage>
  );
}
