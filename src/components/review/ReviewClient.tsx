"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";
import { PageHeader } from "@/components/PageHeader";
import { FieldLabel, FormInput } from "@/components/review/ReviewFields";
import { isActive } from "@/lib/features";
import {
  advanceQueue,
  clearCaptureSession,
  currentImageId,
  getCaptureSession,
  queuePosition,
} from "@/lib/capture-session";
import { deleteImage, getAllCategories, putEntry } from "@/lib/db/entries";
import { newId } from "@/lib/id";
import { parseReceiptImage } from "@/lib/parse";
import type { ParsedReceipt } from "@/lib/parse";
import { getSettings } from "@/lib/settings";
import type { SpendEntry } from "@/lib/types";

type FormState = {
  merchant: string;
  purchasedAt: string;
  total: string;
  taxAmount: string;
  category: string;
};

export function ReviewClient() {
  const router = useRouter();
  const session = getCaptureSession();
  const imageId = currentImageId();
  const [parsing, setParsing] = useState(true);
  const [parsed, setParsed] = useState<ParsedReceipt | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const showReview = isActive("review") || !!session;

  useEffect(() => {
    getAllCategories().then((cats) => setCategories(cats.map((c) => c.name)));
  }, []);

  useEffect(() => {
    if (!showReview || !imageId) return;

    let objectUrl: string | null = null;
    let cancelled = false;

    async function load() {
      try {
        const { getImage } = await import("@/lib/db/entries");
        const blob = await getImage(imageId!);
        if (cancelled) return;

        if (!blob) {
          setError("Image not found.");
          setParsing(false);
          return;
        }

        objectUrl = URL.createObjectURL(blob);
        setImageUrl(objectUrl);

        const settings = await getSettings();
        const result = await parseReceiptImage(blob, settings.defaultCategory);
        if (cancelled) return;

        setParsed(result);
        setForm({
          merchant: result.merchant.value,
          purchasedAt: result.purchasedAt.value.slice(0, 10),
          total: result.total.value.toFixed(2),
          taxAmount: result.taxAmount.value?.toFixed(2) ?? "",
          category: result.category.value,
        });
        setParsing(false);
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

  async function handleDiscard() {
    if (!imageId) return;
    await deleteImage(imageId);
    const next = advanceQueue();
    if (next) {
      router.refresh();
      window.location.reload();
    } else {
      router.push("/capture");
    }
  }

  async function handleSave() {
    if (!form || !parsed || !imageId) return;

    setSaving(true);
    setError(null);

    try {
      const total = parseFloat(form.total);
      const taxAmount = form.taxAmount ? parseFloat(form.taxAmount) : null;

      if (Number.isNaN(total)) {
        setError("Enter a valid total amount.");
        setSaving(false);
        return;
      }

      const purchasedAt = new Date(form.purchasedAt);
      if (Number.isNaN(purchasedAt.getTime())) {
        setError("Enter a valid purchase date.");
        setSaving(false);
        return;
      }

      const settings = await getSettings();
      const cats = await getAllCategories();
      const matchedCat = cats.find((c) => c.name === form.category);

      const entry: SpendEntry = {
        id: newId("entry"),
        createdAt: new Date().toISOString(),
        purchasedAt: purchasedAt.toISOString(),
        merchant: form.merchant.trim() || "Unknown merchant",
        total,
        currency: settings.defaultCurrency,
        taxAmount: taxAmount !== null && !Number.isNaN(taxAmount) ? taxAmount : null,
        category: form.category,
        paymentMethod: null,
        notes: null,
        sourceImageRef: imageId,
        rawText: parsed.rawText,
        status: "confirmed",
        isTaxDeductible: matchedCat?.isDefaultDeductible ?? null,
      };

      await putEntry(entry);

      const next = advanceQueue();
      if (next) {
        window.location.reload();
      } else {
        clearCaptureSession();
        router.push("/capture");
      }
    } catch {
      setError("Could not save entry.");
      setSaving(false);
    }
  }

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

      <div className="px-4 pb-8">
        {parsing && (
          <div className="flex flex-col items-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-stub-accent border-t-transparent" />
            <p className="mt-4 text-sm text-stub-muted-foreground">Parsing receipt…</p>
          </div>
        )}

        {!parsing && form && parsed && imageUrl && (
          <div className="space-y-5">
            <img
              src={imageUrl}
              alt="Receipt source"
              className="max-h-56 w-full rounded-xl bg-stub-muted object-contain"
            />

            <div>
              <FieldLabel
                htmlFor="merchant"
                label="Merchant"
                confidence={parsed.merchant.confidence}
              />
              <FormInput
                id="merchant"
                value={form.merchant}
                onChange={(v) => setForm({ ...form, merchant: v })}
                lowConfidence={parsed.merchant.confidence === "low"}
              />
            </div>

            <div>
              <FieldLabel
                htmlFor="purchasedAt"
                label="Purchase date"
                confidence={parsed.purchasedAt.confidence}
              />
              <FormInput
                id="purchasedAt"
                type="date"
                value={form.purchasedAt}
                onChange={(v) => setForm({ ...form, purchasedAt: v })}
                lowConfidence={parsed.purchasedAt.confidence === "low"}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel
                  htmlFor="total"
                  label="Total"
                  confidence={parsed.total.confidence}
                />
                <FormInput
                  id="total"
                  type="number"
                  value={form.total}
                  onChange={(v) => setForm({ ...form, total: v })}
                  lowConfidence={parsed.total.confidence === "low"}
                />
              </div>
              <div>
                <FieldLabel
                  htmlFor="taxAmount"
                  label="Tax"
                  confidence={parsed.taxAmount.confidence}
                />
                <FormInput
                  id="taxAmount"
                  type="number"
                  value={form.taxAmount}
                  onChange={(v) => setForm({ ...form, taxAmount: v })}
                  lowConfidence={parsed.taxAmount.confidence === "low"}
                />
              </div>
            </div>

            <div>
              <FieldLabel
                htmlFor="category"
                label="Category"
                confidence={parsed.category.confidence}
              />
              <select
                id="category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={`w-full rounded-lg border bg-stub-background px-3 py-2.5 text-sm outline-none focus:border-stub-accent ${
                  parsed.category.confidence === "low"
                    ? "border-amber-500/50"
                    : "border-stub-border"
                }`}
              >
                {[...new Set([...categories, form.category])].map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <p className="text-sm text-stub-destructive" role="alert">
                {error}
              </p>
            )}

            <div className="flex flex-col gap-3 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="touch-target rounded-xl bg-stub-accent py-3.5 text-base font-semibold text-stub-accent-foreground disabled:opacity-60"
              >
                {saving ? "Saving…" : "Confirm & save"}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleDiscard}
                className="touch-target rounded-xl border border-stub-border py-3.5 text-base font-medium text-stub-muted-foreground"
              >
                Discard
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
