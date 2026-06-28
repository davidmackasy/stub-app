import { GatedPage } from "@/components/GatedPage";
import { PageHeader } from "@/components/PageHeader";

export default function SearchPage() {
  return (
    <GatedPage feature="search">
      <PageHeader
        feature="search"
        title="Search"
        subtitle="Find entries by merchant, note, or OCR text"
      />
      <div className="px-4 py-6">
        <p className="text-sm text-stub-muted-foreground">
          Search and filter controls will appear here.
        </p>
      </div>
    </GatedPage>
  );
}
