import { GatedPage } from "@/components/GatedPage";
import { PageHeader } from "@/components/PageHeader";

export default function SettingsPage() {
  return (
    <GatedPage feature="settings">
      <PageHeader feature="settings" title="Settings" subtitle="Preferences" />
      <div className="px-4 py-6">
        <p className="text-sm text-stub-muted-foreground">
          Currency, tax year, theme, export prefs. Account section comes with auth.
        </p>
      </div>
    </GatedPage>
  );
}
