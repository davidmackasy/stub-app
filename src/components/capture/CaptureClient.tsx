"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { MAX_BATCH_RECEIPTS } from "@/lib/batch-limits";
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
  const [dragOver, setDragOver] = useState(false);

  async function processFiles(files: File[]) {
    if (files.length === 0) return;

    setBusy(true);
    setError(null);

    try {
      const { valid, errors } = validateImageFiles(files);
      if (valid.length === 0) {
        setError(errors[0] ?? "Please select a valid image file.");
        return;
      }

      if (valid.length > MAX_BATCH_RECEIPTS) {
        setError(`Batch Snap supports up to ${MAX_BATCH_RECEIPTS} receipts at once. Extra files were skipped.`);
      }

      const batch = valid.slice(0, MAX_BATCH_RECEIPTS);
      const imageIds: string[] = [];
      for (const file of batch) {
        const id = newId("img");
        await storeImage(id, file);
        imageIds.push(id);
      }

      startCaptureQueue(imageIds);
      router.push("/review");
    } catch {
      setError("Could not process images. Please try again.");
    } finally {
      setBusy(false);
      if (cameraRef.current) cameraRef.current.value = "";
      if (galleryRef.current) galleryRef.current.value = "";
    }
  }

  function handleFiles(files: FileList | null) {
    if (!files) return;
    processFiles(Array.from(files));
  }

  return (
    <div className="py-6 lg:py-8">
      <PageHeader
        feature="capture"
        title="Batch Snap"
        subtitle={`Photograph or upload up to ${MAX_BATCH_RECEIPTS} receipts — each prints into your tape`}
      />

      <div
        className={`mt-6 rounded-2xl border-2 border-dashed bg-paper-elevated p-8 text-center shadow-contact transition-colors ${
          dragOver ? "border-receipt bg-receipt/5" : "border-hairline"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          processFiles(Array.from(e.dataTransfer.files));
        }}
      >
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F7E8DF] to-[#EFD5C8] shadow-contact">
          <span className="text-3xl" aria-hidden>
            📷
          </span>
        </div>
        <p className="mt-5 text-lg text-ink">Drop screenshot here</p>
        <p className="mt-2 text-sm text-clay">JPEG, PNG, or WebP · max 15 MB each</p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            disabled={busy}
            onClick={() => cameraRef.current?.click()}
            className="touch-target rounded-xl bg-receipt px-6 py-3.5 text-sm text-paper shadow-receipt disabled:opacity-60"
          >
            {busy ? "Processing…" : "Take photo"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => galleryRef.current?.click()}
            className="touch-target rounded-xl border border-hairline bg-paper px-6 py-3.5 text-sm text-ink shadow-contact disabled:opacity-60"
          >
            Choose file
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-receipt/30 bg-receipt/5 px-4 py-3 text-sm text-receipt" role="alert">
          {error}
        </div>
      )}

      {!error && !busy && (
        <p className="mt-4 text-center text-xs text-clay">
          Batch Snap — select up to {MAX_BATCH_RECEIPTS} screenshots; they&apos;ll parse one by one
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
  );
}
