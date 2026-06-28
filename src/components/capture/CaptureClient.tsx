"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { startCaptureQueue } from "@/lib/capture-session";
import { storeImage } from "@/lib/db/entries";
import { validateImageFiles } from "@/lib/image-validation";
import { newId } from "@/lib/id";

export function CaptureClient() {
  const router = useRouter();
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    setBusy(true);
    setError(null);

    try {
      const { valid, errors } = validateImageFiles(Array.from(files));

      if (valid.length === 0) {
        setError(errors[0] ?? "Please select a valid image file.");
        return;
      }

      const imageIds: string[] = [];
      for (const file of valid) {
        const id = newId("img");
        await storeImage(id, file);
        imageIds.push(id);
      }

      startCaptureQueue(imageIds);
      router.push("/review");

      if (errors.length > 0) {
        sessionStorage.setItem(
          "stub-capture-warnings",
          `${errors.length} file(s) skipped: ${errors.join(" ")}`
        );
      }
    } catch {
      setError("Could not process images. Please try again.");
    } finally {
      setBusy(false);
      if (cameraRef.current) cameraRef.current.value = "";
      if (galleryRef.current) galleryRef.current.value = "";
    }
  }

  return (
    <>
      <PageHeader
        feature="capture"
        title="Capture"
        subtitle="Snap a receipt or upload a screenshot"
      />

      <div className="px-4 py-6">
        <div className="rounded-2xl border border-stub-border bg-stub-card p-6 text-center">
          <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-stub-muted">
            <span className="text-4xl" aria-hidden>
              📷
            </span>
          </div>
          <h2 className="text-lg font-semibold">Snap your first receipt</h2>
          <p className="mt-2 text-sm text-stub-muted-foreground">
            Take a photo or upload screenshots from your gallery. Select multiple
            to queue them for review.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => cameraRef.current?.click()}
            className="touch-target flex w-full items-center justify-center gap-2 rounded-xl bg-stub-accent px-4 py-4 text-base font-semibold text-stub-accent-foreground transition active:scale-[0.98] disabled:opacity-60"
          >
            {busy ? "Processing…" : "Take photo"}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => galleryRef.current?.click()}
            className="touch-target flex w-full items-center justify-center gap-2 rounded-xl border border-stub-border bg-stub-card px-4 py-4 text-base font-medium transition active:scale-[0.98] disabled:opacity-60"
          >
            Upload from gallery
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-stub-muted-foreground">
          JPEG, PNG, or WebP · max 15 MB each
        </p>

        {error && (
          <p className="mt-4 text-center text-sm text-stub-destructive" role="alert">
            {error}
          </p>
        )}

        <input
          ref={cameraRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          capture="environment"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <input
          ref={galleryRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
    </>
  );
}
