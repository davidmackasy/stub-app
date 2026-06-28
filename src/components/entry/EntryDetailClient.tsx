"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { FieldLabel, FormInput } from "@/components/review/ReviewFields";
import { useImageUrl } from "@/hooks/useImageUrl";
import {
  deleteEntry,
  getAllCategories,
  getEntry,
  putEntry,
  storeImage,
} from "@/lib/db/entries";
import { formatDate, formatMoney } from "@/lib/format";
import { newId } from "@/lib/id";
import type { SpendEntry } from "@/lib/types";

type EntryDetailClientProps = {
  id: string;
};

export function EntryDetailClient({ id }: EntryDetailClientProps) {
  const router = useRouter();
  const [entry, setEntry] = useState<SpendEntry | null>(null);
  const [editing, setEditing] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const imageUrl = useImageUrl(entry?.sourceImageRef ?? null);

  useEffect(() => {
    Promise.all([getEntry(id), getAllCategories()]).then(([e, cats]) => {
      setEntry(e ?? null);
      setCategories(cats.map((c) => c.name));
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
      </div>
    );
  }

  if (!entry) {
    return (
      <>
        <PageHeader feature="entryDetail" title="Not found" />
        <div className="px-4 py-8 text-center text-sm text-clay">
          Entry not found.{" "}
          <Link href="/history" className="text-receipt underline">
            Back to history
          </Link>
        </div>
      </>
    );
  }

  async function handleSave(updated: SpendEntry) {
    setSaving(true);
    await putEntry(updated);
    setEntry(updated);
    setEditing(false);
    setSaving(false);
  }

  async function handleDelete() {
    if (!entry || !confirm("Delete this entry permanently?")) return;
    await deleteEntry(entry.id);
    router.push("/history");
  }

  async function handleDuplicate() {
    if (!entry) return;
    const newImageId = newId("img");
    if (entry.sourceImageRef) {
      const { getImage } = await import("@/lib/db/entries");
      const blob = await getImage(entry.sourceImageRef);
      if (blob) await storeImage(newImageId, blob);
    }

    const copy: SpendEntry = {
      ...entry,
      id: newId("entry"),
      createdAt: new Date().toISOString(),
      sourceImageRef: entry.sourceImageRef ? newImageId : entry.sourceImageRef,
      status: "confirmed",
    };
    await putEntry(copy);
    router.push(`/entry/${copy.id}`);
  }

  async function toggleDeductible() {
    if (!entry) return;
    const updated = {
      ...entry,
      isTaxDeductible: entry.isTaxDeductible === true ? false : true,
    };
    await putEntry(updated);
    setEntry(updated);
  }

  return (
    <>
      <PageHeader
        feature="entryDetail"
        title={entry.merchant}
        subtitle={`${formatDate(entry.purchasedAt)} · ${formatMoney(entry.total, entry.currency)}`}
      />

      <div className="py-6 pb-8 lg:py-8">
        {imageUrl && (
          <img
            src={imageUrl}
            alt="Source receipt"
            className="mb-5 max-h-72 w-full rounded-2xl bg-paper-elevated object-contain shadow-ambient"
          />
        )}

        {editing ? (
          <EditForm
            entry={entry}
            categories={categories}
            saving={saving}
            onCancel={() => setEditing(false)}
            onSave={handleSave}
          />
        ) : (
          <ViewFields entry={entry} />
        )}

        {!editing && (
          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="touch-target w-full rounded-xl border border-hairline py-3 font-medium"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={handleDuplicate}
              className="touch-target w-full rounded-xl border border-hairline py-3 font-medium"
            >
              Duplicate
            </button>
            <button
              type="button"
              onClick={toggleDeductible}
              className={`touch-target w-full rounded-xl border py-3 font-medium ${
                entry.isTaxDeductible
                  ? "border-sage bg-sage/10 text-sage"
                  : "border-hairline"
              }`}
            >
              {entry.isTaxDeductible
                ? "Likely deductible — review ✓"
                : "Flag for tax review"}
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="touch-target w-full rounded-xl border border-receipt/40 py-3 font-medium text-receipt"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function ViewFields({ entry }: { entry: SpendEntry }) {
  const rows = [
    ["Category", entry.category],
    ["Tax", entry.taxAmount != null ? formatMoney(entry.taxAmount, entry.currency) : "—"],
    ["Payment", entry.paymentMethod ?? "—"],
    ["Notes", entry.notes ?? "—"],
    ["Status", entry.status],
    [
      "Tax deductible",
      entry.isTaxDeductible === null ? "—" : entry.isTaxDeductible ? "Yes" : "No",
    ],
  ];

  return (
    <dl className="divide-y divide-hairline rounded-xl border border-hairline bg-paper-elevated">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between px-4 py-3 text-sm">
          <dt className="text-clay">{label}</dt>
          <dd className={`${label === "Total" || label === "Tax" ? "font-mono text-receipt" : ""}`}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

type EditFormProps = {
  entry: SpendEntry;
  categories: string[];
  saving: boolean;
  onCancel: () => void;
  onSave: (entry: SpendEntry) => void;
};

function EditForm({ entry, categories, saving, onCancel, onSave }: EditFormProps) {
  const [merchant, setMerchant] = useState(entry.merchant);
  const [purchasedAt, setPurchasedAt] = useState(entry.purchasedAt.slice(0, 10));
  const [total, setTotal] = useState(entry.total.toFixed(2));
  const [taxAmount, setTaxAmount] = useState(entry.taxAmount?.toFixed(2) ?? "");
  const [category, setCategory] = useState(entry.category);
  const [notes, setNotes] = useState(entry.notes ?? "");

  function submit() {
    const parsedTotal = parseFloat(total);
    const parsedTax = taxAmount ? parseFloat(taxAmount) : null;
    const date = new Date(purchasedAt);
    if (Number.isNaN(parsedTotal) || Number.isNaN(date.getTime())) return;

    onSave({
      ...entry,
      merchant: merchant.trim(),
      purchasedAt: date.toISOString(),
      total: parsedTotal,
      taxAmount: parsedTax !== null && !Number.isNaN(parsedTax) ? parsedTax : null,
      category,
      notes: notes.trim() || null,
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <FieldLabel htmlFor="edit-merchant" label="Merchant" />
        <FormInput id="edit-merchant" value={merchant} onChange={setMerchant} />
      </div>
      <div>
        <FieldLabel htmlFor="edit-date" label="Purchase date" />
        <FormInput id="edit-date" type="date" value={purchasedAt} onChange={setPurchasedAt} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel htmlFor="edit-total" label="Total" />
          <FormInput id="edit-total" value={total} onChange={setTotal} />
        </div>
        <div>
          <FieldLabel htmlFor="edit-tax" label="Tax" />
          <FormInput id="edit-tax" value={taxAmount} onChange={setTaxAmount} />
        </div>
      </div>
      <div>
        <FieldLabel htmlFor="edit-category" label="Category" />
        <select
          id="edit-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-lg border border-hairline bg-paper px-3 py-2.5 text-sm"
        >
          {[...new Set([...categories, category])].map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div>
        <FieldLabel htmlFor="edit-notes" label="Notes" />
        <textarea
          id="edit-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-hairline bg-paper px-3 py-2.5 text-sm"
        />
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={submit}
          className="flex-1 rounded-xl bg-receipt py-3 text-sm text-paper shadow-receipt"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-xl border border-hairline py-3 font-medium"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
