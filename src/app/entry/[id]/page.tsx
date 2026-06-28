import { GatedPage } from "@/components/GatedPage";
import { PageHeader } from "@/components/PageHeader";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EntryDetailPage({ params }: Props) {
  const { id } = await params;

  return (
    <GatedPage feature="entryDetail">
      <PageHeader feature="entryDetail" title="Entry" subtitle={`ID: ${id}`} />
      <div className="px-4 py-6">
        <p className="text-sm text-stub-muted-foreground">
          Full entry detail — screenshot, fields, notes, actions.
        </p>
      </div>
    </GatedPage>
  );
}
