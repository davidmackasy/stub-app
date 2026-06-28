import { GatedPage } from "@/components/GatedPage";
import { PageHeader } from "@/components/PageHeader";

export default function CategoriesPage() {
  return (
    <GatedPage feature="categories">
      <PageHeader
        feature="categories"
        title="Categories"
        subtitle="Manage categories and see spend totals"
      />
      <div className="px-4 py-6">
        <p className="text-sm text-stub-muted-foreground">
          Category list with add, rename, delete.
        </p>
      </div>
    </GatedPage>
  );
}
