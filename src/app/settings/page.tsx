import { GatedPage } from "@/components/GatedPage";
import { SettingsClient } from "@/components/settings/SettingsClient";

export default function SettingsPage() {
  return (
    <GatedPage feature="settings">
      <SettingsClient />
    </GatedPage>
  );
}
