import { GatedPage } from "@/components/GatedPage";
import { ExportClient } from "@/components/export/ExportClient";

export default function ExportPage() {
  return (
    <GatedPage feature="export">
      <ExportClient />
    </GatedPage>
  );
}
