"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";
import { PageHeader } from "@/components/PageHeader";
import { isActive } from "@/lib/features";
import {
  currentImageId,
  getCaptureSession,
  queuePosition,
} from "@/lib/capture-session";
import { getImage } from "@/lib/db/entries";
import { parseReceiptImage } from "@/lib/parse";
import type { ParsedReceipt } from "@/lib/parse";

type ReviewClientProps = {
  fullUi?: boolean;
};

export function ReviewClient({ fullUi = false }: ReviewClientProps) {
  const router = useRouter();
  const session = getCaptureSession();
  const imageId = currentImageId();
  const [parsing, setParsing] = useState(true);
  const [parsed, setParsed] = useState<ParsedReceipt | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const showReview = fullUi || isActive("review") || !!session;

  useEffect(() => {
    if (!showReview || !imageId) return;

    let objectUrl: string | null = null;
    let cancelled = false;

    async function load() {
      try {
        const blob = await getImage(imageId!);
        if (cancelled || !blob) {
          setError("Image not found.");
          setParsing(false);
          return;
        }

        objectUrl = URL.createObjectURL(blob);
        setImageUrl(objectUrl);

        const result = await parseReceiptImage(blob);
        if (!cancelled) {
          setParsed(result);
          setParsing(false);
        }
      } catch {
        if (!cancelled) {
          setError("Parsing failed. Please try again.");
          setParsing(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [showReview, imageId]);

  if (!showReview) {
    return <ComingSoon feature="review" />;
  }

  if (!session || !imageId) {
    return (
      <>
        <PageHeader
          feature="review"
          title="Review"
          subtitle="Confirm parsed fields before saving"
        />
        <div className="px-4 py-8 text-center text-sm text-stub-muted-foreground">
          No receipt to review.{" "}
          <button
            type="button"
            className="text-stub-accent underline"
            onClick={() => router.push("/capture")}
          >
            Capture one
          </button>
        </div>
      </>
    );
  }

  const position = queuePosition();

  return (
    <>
      <PageHeader
        feature="review"
        title="Review"
        subtitle={
          position && position.total > 1
            ? `Receipt ${position.current} of ${position.total}`
            : "Confirm parsed fields before saving"
        }
      />
      <div className="px-4 py-6">
        {parsing && (
          <div className="flex flex-col items-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-stub-accent border-t-transparent" />
            <p className="mt-4 text-sm text-stub-muted-foreground">
              Parsing receipt…
            </p>
          </div>
        )}

        {error && (
          <p className="text-center text-sm text-stub-destructive" role="alert">
            {error}
          </p>
        )}

        {!parsing && parsed && imageUrl && fullUi && (
          <p className="text-sm text-stub-muted-foreground">
            Review form loads here after activation.
          </p>
        )}

        {!parsing && parsed && imageUrl && !fullUi && (
          <div className="space-y-4">
            <img
              src={imageUrl}
              alt="Receipt"
              className="max-h-48 w-full rounded-xl object-contain bg-stub-muted"
            />
            <p className="text-sm text-stub-muted-foreground">
              Parsed {parsed.merchant.value} — activate review to edit and save.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
