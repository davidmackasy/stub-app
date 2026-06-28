import { GatedPage } from "@/components/GatedPage";
import { PageHeader } from "@/components/PageHeader";

export default function ExportPage() {
  return (
    <GatedPage feature="export">
      <PageHeader
        feature="export"
        title="Export"
        subtitle="CSV and PDF for tax time"
      />
      <div className="px-4 py-6">
        <p className="text-sm text-stub-muted-foreground">
          Date range, filters, and export preview.
        </p>
      </div>
    </GatedPage>
  );
}
