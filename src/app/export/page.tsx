import { Suspense } from "react";
import { GatedPage } from "@/components/GatedPage";
import { ExportClient } from "@/components/export/ExportClient";

export default function ExportPage() {
  return (
    <GatedPage feature="export">
      <Suspense
        fallback={
          <div className="flex min-h-[40vh] items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
          </div>
        }
      >
        <ExportClient />
      </Suspense>
    </GatedPage>
  );
}
