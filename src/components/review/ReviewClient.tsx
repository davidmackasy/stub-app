"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
import { deleteImage, getAllCategories, getImage, putEntry } from "@/lib/db/entries";
import { newId } from "@/lib/id";
import { parseReceiptImage } from "@/lib/parse";
import type { ParsedReceipt } from "@/lib/parse";
import {
  createManualParsedReceipt,
  isLowQualityParse,
  parsedToForm,
} from "@/lib/parse/helpers";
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
  const [parseFailed, setParseFailed] = useState(false);
  const [lowQuality, setLowQuality] = useState(false);
  const [parseAttempt, setParseAttempt] = useState(0);

  const showReview = isActive("review") || !!session;

  useEffect(() => {
    getAllCategories().then((cats) => setCategories(cats.map((c) => c.name)));
  }, []);

  const runParse = useCallback(async (signal: { cancelled: boolean }) => {
    if (!imageId) return;

    setParsing(true);
    setParseFailed(false);
    setLowQuality(false);
    setError(null);

    try {
      const blob = await getImage(imageId);
      if (signal.cancelled) return;

      if (!blob) {
        setError("Image not found.");
        setParsing(false);
        return;
      }

      const settings = await getSettings();

      try {
        const result = await parseReceiptImage(blob, settings.defaultCategory);
        if (signal.cancelled) return;

        setParsed(result);
        setForm(parsedToForm(result));
        setLowQuality(isLowQualityParse(result));
        setParseFailed(false);
      } catch {
        if (signal.cancelled) return;
        const fallback = createManualParsedReceipt(settings.defaultCategory);
        setParsed(fallback);
        setForm(parsedToForm(fallback));
        setParseFailed(true);
      }
    } catch {
      if (!signal.cancelled) setError("Could not load image.");
    } finally {
      if (!signal.cancelled) setParsing(false);
    }
  }, [imageId]);

  useEffect(() => {
    if (!showReview || !imageId) return;

    let objectUrl: string | null = null;
    const signal = { cancelled: false };

    async function loadImage() {
      const blob = await getImage(imageId!);
      if (signal.cancelled || !blob) return;
      objectUrl = URL.createObjectURL(blob);
      setImageUrl(objectUrl);
    }

    loadImage();
    runParse(signal);

    return () => {
      signal.cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [showReview, imageId, parseAttempt, runParse]);

  if (!showReview) return <ComingSoon feature="review" />;

  if (!session || !imageId) {
    return (
      <div className="py-8">
        <PageHeader feature="review" title="Review" subtitle="Confirm before saving" />
        <div className="mt-8 rounded-2xl bg-paper-elevated px-6 py-10 text-center shadow-contact">
          <p className="text-sm text-clay">No receipt to review.</p>
          <Link href="/capture" className="mt-4 inline-block text-sm text-receipt">
            Add screenshot
          </Link>
        </div>
      </div>
    );
  }

  const position = queuePosition();
  const showForm = !parsing && form && parsed && imageUrl;

  async function handleDiscard() {
    if (!imageId) return;
    await deleteImage(imageId);
    const next = advanceQueue();
    if (next) window.location.reload();
    else router.push("/");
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
      if (next) window.location.reload();
      else {
        clearCaptureSession();
        router.push("/");
      }
    } catch {
      setError("Could not save entry.");
      setSaving(false);
    }
  }

  return (
    <div className="py-6 lg:py-8">
      <PageHeader
        feature="review"
        title="Review"
        subtitle={
          position && position.total > 1
            ? `Receipt ${position.current} of ${position.total}`
            : "Check each field before saving"
        }
      />

      <div className="mt-6 min-h-[320px] lg:grid lg:grid-cols-2 lg:gap-8">
        <div>
          {imageUrl && (
            <img
              src={imageUrl}
              alt="Receipt source"
              className="w-full rounded-2xl bg-paper-elevated object-contain shadow-ambient"
            />
          )}
        </div>

        <div>
          {parsing && (
            <div className="flex min-h-[280px] flex-col items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
              <p className="mt-4 text-sm text-clay">Parsing receipt…</p>
            </div>
          )}

          {!parsing && error && !showForm && (
            <div className="rounded-2xl border border-receipt/30 bg-receipt/5 px-4 py-8 text-center">
              <p className="text-sm text-receipt" role="alert">
                {error}
              </p>
              <button
                type="button"
                onClick={() => router.push("/capture")}
                className="touch-target mt-4 rounded-xl border border-hairline px-6 py-3 text-sm"
              >
                Back to Capture
              </button>
            </div>
          )}

          {showForm && (
            <div className="space-y-4 rounded-2xl bg-paper-elevated p-5 shadow-contact">
              {parseFailed && (
                <div className="rounded-xl border border-receipt/30 bg-receipt/5 px-4 py-3" role="alert">
                  <p className="text-sm text-receipt">Parsing failed</p>
                  <p className="mt-1 text-sm text-clay">Fill in fields manually or retry.</p>
                  <button
                    type="button"
                    onClick={() => setParseAttempt((n) => n + 1)}
                    className="touch-target mt-3 rounded-lg border border-hairline px-4 py-2 text-sm"
                  >
                    Retry parsing
                  </button>
                </div>
              )}

              {!parseFailed && lowQuality && (
                <div className="rounded-xl border border-sage/30 bg-sage/10 px-4 py-3" role="status">
                  <p className="text-sm text-sage">Low read quality — verify each field</p>
                </div>
              )}

              <div>
                <FieldLabel htmlFor="merchant" label="Merchant" confidence={parsed.merchant.confidence} />
                <FormInput
                  id="merchant"
                  value={form.merchant}
                  onChange={(v) => setForm({ ...form, merchant: v })}
                  lowConfidence={parsed.merchant.confidence === "low"}
                />
              </div>

              <div>
                <FieldLabel htmlFor="purchasedAt" label="Purchase date" confidence={parsed.purchasedAt.confidence} />
                <FormInput
                  id="purchasedAt"
                  type="date"
                  mono
                  value={form.purchasedAt}
                  onChange={(v) => setForm({ ...form, purchasedAt: v })}
                  lowConfidence={parsed.purchasedAt.confidence === "low"}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel htmlFor="total" label="Total" confidence={parsed.total.confidence} />
                  <FormInput
                    id="total"
                    type="number"
                    mono
                    value={form.total}
                    onChange={(v) => setForm({ ...form, total: v })}
                    lowConfidence={parsed.total.confidence === "low"}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="taxAmount" label="Tax" confidence={parsed.taxAmount.confidence} />
                  <FormInput
                    id="taxAmount"
                    type="number"
                    mono
                    value={form.taxAmount}
                    onChange={(v) => setForm({ ...form, taxAmount: v })}
                    lowConfidence={parsed.taxAmount.confidence === "low"}
                  />
                </div>
              </div>

              <div>
                <FieldLabel htmlFor="category" label="Category" confidence={parsed.category.confidence} />
                <select
                  id="category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className={`w-full min-h-[44px] rounded-xl border bg-paper-elevated px-3 py-2.5 text-sm shadow-contact outline-none focus:border-receipt ${
                    parsed.category.confidence === "low" ? "border-receipt/40" : "border-hairline"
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
                <p className="text-sm text-receipt" role="alert">
                  {error}
                </p>
              )}

              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className="touch-target rounded-xl bg-receipt py-3.5 text-sm text-paper shadow-receipt disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Confirm & save"}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleDiscard}
                  className="touch-target rounded-xl border border-hairline py-3.5 text-sm text-clay"
                >
                  Discard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
