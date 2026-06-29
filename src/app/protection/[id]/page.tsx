import { Suspense } from "react";
import { ProtectionDetailClient } from "@/components/protections/ProtectionDetailClient";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProtectionDetailPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
        </div>
      }
    >
      <ProtectionDetailClient id={id} />
    </Suspense>
  );
}
