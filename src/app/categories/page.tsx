import { GatedPage } from "@/components/GatedPage";
import { CategoriesClient } from "@/components/categories/CategoriesClient";

export default function CategoriesPage() {
  return (
    <GatedPage feature="categories">
      <CategoriesClient />
    </GatedPage>
  );
}
