"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FieldLabel, FormInput } from "@/components/review/ReviewFields";
import { HeroCard } from "@/components/ui/HeroCard";
import {
  ProtectionBlock,
  entryToProtectionForm,
  protectionFormToEntryFields,
} from "@/components/protections/ProtectionBlock";
import { ProtectionBadges } from "@/components/protections/ProtectionBadges";
import { PROTECTION_DISCLAIMER, entryHasProtection, formatProtectionDate, shouldOfferProtections } from "@/lib/protections";
import {
  addEntryToCollection,
  getAllCollections,
  removeEntryFromCollection,
} from "@/lib/db/collections";
import { rememberMerchantCategory } from "@/lib/db/merchant-rules";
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
import type { Collection, SpendEntry } from "@/lib/types";

type EntryDetailClientProps = {
  id: string;
};

export function EntryDetailClient({ id }: EntryDetailClientProps) {
  const router = useRouter();
  const [entry, setEntry] = useState<SpendEntry | null>(null);
  const [editing, setEditing] = useState(false);
  const [editingProtections, setEditingProtections] = useState(false);
  const [protectionDraft, setProtectionDraft] = useState<ReturnType<typeof entryToProtectionForm> | null>(null);
  const [editFocus, setEditFocus] = useState<"tax" | "notes" | "payment" | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [allCollections, setAllCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const imageUrl = useImageUrl(entry?.sourceImageRef ?? null);

  useEffect(() => {
    Promise.all([getEntry(id), getAllCategories(), getAllCollections()]).then(
      ([e, cats, cols]) => {
        setEntry(e ?? null);
        setCategories(cats.map((c) => c.name));
        setAllCollections(cols);
        setLoading(false);
      }
    );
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
      <div className="py-8 text-center">
        <p className="text-sm text-clay">Entry not found.</p>
        <Link href="/history" className="mt-4 inline-block text-sm text-receipt underline">
          Back to history
        </Link>
      </div>
    );
  }

  async function handleSave(updated: SpendEntry) {
    setSaving(true);
    await putEntry(updated);
    await rememberMerchantCategory(updated.merchant, updated.category);
    setEntry(updated);
    setEditing(false);
    setEditFocus(null);
    setSaving(false);
  }

  async function toggleCollection(collectionId: string) {
    if (!entry) return;
    const inCollection = entry.collectionIds?.includes(collectionId);
    if (inCollection) {
      await removeEntryFromCollection(entry.id, collectionId);
    } else {
      await addEntryToCollection(entry.id, collectionId);
    }
    const updated = await getEntry(entry.id);
    if (updated) setEntry(updated);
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

  function startEdit(focus?: "tax" | "notes" | "payment") {
    setEditFocus(focus ?? null);
    setEditing(true);
  }

  const showProtectionTracking =
    entryHasProtection(entry) && shouldOfferProtections(entry.category, entry.merchant);

  return (
    <div className="py-6 pb-8 lg:py-8">
      <HeroCard
        label={entry.merchant}
        amount={formatMoney(entry.total, entry.currency)}
        subtitle={formatDate(entry.purchasedAt)}
        showAccountantLine={false}
      />

      {entry.isTaxDeductible && (
        <p className="mt-3 inline-flex rounded-lg bg-sage/10 px-3 py-1.5 text-xs text-sage">
          Likely deductible — review
        </p>
      )}

      {showProtectionTracking && <ProtectionBadges entry={entry} />}

      {showProtectionTracking && !editingProtections && !editing && (
        <Link
          href={`/protection/${entry.id}`}
          className="mt-4 flex items-center justify-between rounded-xl border border-hairline bg-paper-elevated px-4 py-3 text-sm shadow-contact"
        >
          <span className="text-ink">Open protection tracking</span>
          <span className="text-receipt">→</span>
        </Link>
      )}

      {imageUrl && (
        <div className="mt-6 rounded-2xl border border-hairline bg-paper-elevated p-4 shadow-contact">
          <p className="mb-3 text-xs uppercase tracking-wide text-clay">Receipt proof</p>
          <img
            src={imageUrl}
            alt="Source receipt"
            className="max-h-[480px] w-full rounded-xl bg-paper object-contain"
          />
        </div>
      )}

      {editingProtections && protectionDraft ? (
        <div className="mt-6">
          <ProtectionBlock
            category={entry.category}
            merchant={entry.merchant}
            purchasedAt={entry.purchasedAt.slice(0, 10)}
            value={protectionDraft}
            onChange={setProtectionDraft}
          />
          <div className="mt-3 flex gap-3">
            <button
              type="button"
              onClick={async () => {
                const updated = { ...entry, ...protectionFormToEntryFields(protectionDraft) };
                await putEntry(updated);
                setEntry(updated);
                setEditingProtections(false);
                setProtectionDraft(null);
              }}
              className="flex-1 rounded-xl bg-receipt py-3 text-sm text-paper shadow-receipt"
            >
              Save protections
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingProtections(false);
                setProtectionDraft(null);
              }}
              className="flex-1 rounded-xl border border-hairline py-3 text-sm text-clay"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : editing ? (
        <div className="mt-6">
          <EditForm
            entry={entry}
            categories={categories}
            saving={saving}
            focusField={editFocus}
            onCancel={() => {
              setEditing(false);
              setEditFocus(null);
            }}
            onSave={handleSave}
          />
        </div>
      ) : (
        <>
          <ViewFields
            entry={entry}
            onAddTax={() => startEdit("tax")}
            onAddNote={() => startEdit("notes")}
            onAddPayment={() => startEdit("payment")}
            onEditProtections={
              showProtectionTracking
                ? () => {
                    setProtectionDraft(entryToProtectionForm(entry));
                    setEditingProtections(true);
                  }
                : undefined
            }
            showProtections={showProtectionTracking}
          />

          {allCollections.length > 0 && (
            <div className="mt-6 rounded-2xl bg-paper-elevated p-4 shadow-contact">
              <p className="text-xs uppercase tracking-wide text-clay">Collections</p>
              <ul className="mt-3 space-y-2">
                {allCollections.map((col) => {
                  const checked = entry.collectionIds?.includes(col.id) ?? false;
                  return (
                    <li key={col.id}>
                      <label className="flex cursor-pointer items-center gap-3 text-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCollection(col.id)}
                          className="accent-receipt"
                        />
                        <span className="text-ink">{col.name}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              <Link href="/collections" className="mt-3 inline-block text-xs text-receipt">
                Manage collections →
              </Link>
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 gap-3">
            <ActionButton icon="edit" label="Edit" onClick={() => startEdit()} variant="secondary" />
            <ActionButton icon="duplicate" label="Duplicate" onClick={handleDuplicate} variant="secondary" />
            <ActionButton
              icon="flag"
              label={entry.isTaxDeductible ? "Unflag" : "Flag for review"}
              onClick={toggleDeductible}
              variant={entry.isTaxDeductible ? "sage" : "secondary"}
            />
            <ActionButton icon="delete" label="Delete" onClick={handleDelete} variant="destructive" />
          </div>
        </>
      )}
    </div>
  );
}

type ViewFieldsProps = {
  entry: SpendEntry;
  onAddTax: () => void;
  onAddNote: () => void;
  onAddPayment: () => void;
  onEditProtections?: () => void;
  showProtections: boolean;
};

function ViewFields({
  entry,
  onAddTax,
  onAddNote,
  onAddPayment,
  onEditProtections,
  showProtections,
}: ViewFieldsProps) {
  return (
    <>
    <dl className="mt-6 divide-y divide-hairline rounded-2xl bg-paper-elevated shadow-contact">
      <DetailRow label="Category" value={entry.category} />
      <DetailRow
        label="Tax"
        value={
          entry.taxAmount != null ? (
            <span className="font-mono text-receipt">{formatMoney(entry.taxAmount, entry.currency)}</span>
          ) : (
            <AddFieldButton label="Add tax" onClick={onAddTax} />
          )
        }
      />
      <DetailRow
        label="Payment"
        value={
          entry.paymentMethod ? (
            entry.paymentMethod
          ) : (
            <AddFieldButton label="Add payment" onClick={onAddPayment} />
          )
        }
      />
      <DetailRow
        label="Notes"
        value={
          entry.notes ? (
            <span className="max-w-[200px] text-right text-sm">{entry.notes}</span>
          ) : (
            <AddFieldButton label="Add note" onClick={onAddNote} />
          )
        }
      />
    </dl>

    {showProtections && onEditProtections && (
    <div className="mt-4 rounded-2xl bg-paper-elevated p-4 shadow-contact">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs uppercase tracking-wide text-clay">Protections</p>
        <button
          type="button"
          onClick={onEditProtections}
          className="text-xs text-receipt"
        >
          Edit
        </button>
      </div>
      <p className="mt-1 text-[10px] text-clay">{PROTECTION_DISCLAIMER}</p>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-clay">Returnable until</dt>
          <dd className="text-ink">
            {entry.returnableUntil
              ? formatProtectionDate(entry.returnableUntil)
              : "Not set"}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-clay">Under warranty until</dt>
          <dd className="text-ink">
            {entry.warrantyUntil ? formatProtectionDate(entry.warrantyUntil) : "Not set"}
          </dd>
        </div>
      </dl>
    </div>
    )}
    </>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5 text-sm">
      <dt className="text-clay">{label}</dt>
      <dd className="text-ink">{value}</dd>
    </div>
  );
}

function AddFieldButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-sm text-receipt underline decoration-receipt/40 underline-offset-2"
    >
      {label}
    </button>
  );
}

type ActionButtonProps = {
  icon: "edit" | "duplicate" | "flag" | "delete";
  label: string;
  onClick: () => void;
  variant?: "secondary" | "destructive" | "sage";
};

function ActionButton({ icon, label, onClick, variant = "secondary" }: ActionButtonProps) {
  const styles = {
    secondary: "border-hairline bg-paper-elevated text-ink shadow-contact",
    destructive: "border-receipt/30 bg-receipt/5 text-receipt shadow-contact",
    sage: "border-sage/30 bg-sage/10 text-sage shadow-contact",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`touch-target flex min-h-[52px] flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-xs ${styles[variant]}`}
    >
      <ActionIcon name={icon} />
      {label}
    </button>
  );
}

function ActionIcon({ name }: { name: ActionButtonProps["icon"] }) {
  const paths: Record<ActionButtonProps["icon"], React.ReactNode> = {
    edit: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"
      />
    ),
    duplicate: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125H4.125A1.125 1.125 0 013 20.625V7.875c0-.621.504-1.125 1.125-1.125h3.375M15.75 3h3.375c.621 0 1.125.504 1.125 1.125v3.375M9.75 8.25h6.375c.621 0 1.125.504 1.125 1.125v9.375c0 .621-.504 1.125-1.125 1.125H9.75A1.125 1.125 0 018.625 18V9.375c0-.621.504-1.125 1.125-1.125z"
      />
    ),
    flag: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 3v18M3 3h2.25l1.5 3L9 3h9v12H9l-1.5 3H3"
      />
    ),
    delete: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
      />
    ),
  };

  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      {paths[name]}
    </svg>
  );
}

type EditFormProps = {
  entry: SpendEntry;
  categories: string[];
  saving: boolean;
  focusField: "tax" | "notes" | "payment" | null;
  onCancel: () => void;
  onSave: (entry: SpendEntry) => void;
};

function EditForm({ entry, categories, saving, focusField, onCancel, onSave }: EditFormProps) {
  const [merchant, setMerchant] = useState(entry.merchant);
  const [purchasedAt, setPurchasedAt] = useState(entry.purchasedAt.slice(0, 10));
  const [total, setTotal] = useState(entry.total.toFixed(2));
  const [taxAmount, setTaxAmount] = useState(entry.taxAmount?.toFixed(2) ?? "");
  const [category, setCategory] = useState(entry.category);
  const [paymentMethod, setPaymentMethod] = useState(entry.paymentMethod ?? "");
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
      paymentMethod: paymentMethod.trim() || null,
      notes: notes.trim() || null,
    });
  }

  return (
    <div className="space-y-4 rounded-2xl bg-paper-elevated p-5 shadow-contact">
      <div>
        <FieldLabel htmlFor="edit-merchant" label="Merchant" />
        <FormInput id="edit-merchant" value={merchant} onChange={setMerchant} />
      </div>
      <div>
        <FieldLabel htmlFor="edit-date" label="Purchase date" />
        <FormInput id="edit-date" type="date" mono value={purchasedAt} onChange={setPurchasedAt} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel htmlFor="edit-total" label="Total" />
          <FormInput id="edit-total" mono value={total} onChange={setTotal} />
        </div>
        <div>
          <FieldLabel htmlFor="edit-tax" label="Tax" />
          <FormInput
            id="edit-tax"
            mono
            value={taxAmount}
            onChange={setTaxAmount}
            placeholder="Optional"
          />
        </div>
      </div>
      <div>
        <FieldLabel htmlFor="edit-category" label="Category" />
        <select
          id="edit-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-xl border border-hairline bg-paper px-3 py-3 text-sm shadow-contact"
        >
          {[...new Set([...categories, category])].map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div>
        <FieldLabel htmlFor="edit-payment" label="Payment method" />
        <FormInput
          id="edit-payment"
          value={paymentMethod}
          onChange={setPaymentMethod}
          placeholder="Visa, Cash, etc."
        />
      </div>
      <div>
        <FieldLabel htmlFor="edit-notes" label="Notes" />
        <textarea
          id="edit-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          autoFocus={focusField === "notes"}
          className="w-full rounded-xl border border-hairline bg-paper px-3 py-3 text-sm shadow-contact outline-none focus:border-receipt"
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
          className="flex-1 rounded-xl border border-hairline py-3 text-sm text-clay"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
