import { GatedPage } from "@/components/GatedPage";
import { SearchClient } from "@/components/search/SearchClient";

export default function SearchPage() {
  return (
    <GatedPage feature="search">
      <SearchClient />
    </GatedPage>
  );
}
