import { GatedPage } from "@/components/GatedPage";
import { PageHeader } from "@/components/PageHeader";

export default function AuthPage() {
  return (
    <GatedPage feature="auth">
      <PageHeader
        feature="auth"
        title="Sign in"
        subtitle="Authentication — Phase 5, built last"
      />
      <div className="px-4 py-6">
        <p className="text-sm text-stub-muted-foreground">
          Sign in / sign up will be wired here after the core app is verified.
        </p>
      </div>
    </GatedPage>
  );
}
