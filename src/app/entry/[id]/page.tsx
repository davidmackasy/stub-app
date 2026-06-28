import { GatedPage } from "@/components/GatedPage";
import { EntryDetailClient } from "@/components/entry/EntryDetailClient";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EntryDetailPage({ params }: Props) {
  const { id } = await params;

  return (
    <GatedPage feature="entryDetail">
      <EntryDetailClient id={id} />
    </GatedPage>
  );
}
