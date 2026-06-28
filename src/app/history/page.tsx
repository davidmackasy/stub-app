import { GatedPage } from "@/components/GatedPage";
import { PageHeader } from "@/components/PageHeader";

export default function HistoryPage() {
  return (
    <GatedPage feature="history">
      <PageHeader
        feature="history"
        title="History"
        subtitle="All your logged spend entries"
      />
      <div className="px-4 py-6">
        <p className="text-sm text-stub-muted-foreground">
          Reverse-chronological feed grouped by month.
        </p>
      </div>
    </GatedPage>
  );
}
