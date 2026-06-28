import { GatedPage } from "@/components/GatedPage";
import { HistoryClient } from "@/components/history/HistoryClient";

export default function HistoryPage() {
  return (
    <GatedPage feature="history">
      <HistoryClient />
    </GatedPage>
  );
}
