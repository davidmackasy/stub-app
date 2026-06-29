"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ProtectionTimeBar } from "@/components/protections/ProtectionTimeBar";
import {
  ProtectionBlock,
  entryToProtectionForm,
  protectionFormToEntryFields,
} from "@/components/protections/ProtectionBlock";
import { getCategoryGradient, getCategoryIcon } from "@/lib/category-icons";
import { getEntry, putEntry } from "@/lib/db/entries";
import { formatMoney } from "@/lib/format";
import {
  PROTECTION_DISCLAIMER,
  buildReturnTimeBar,
  buildWarrantyTimeBar,
  entryHasProtection,
  shouldOfferProtections,
  type ProtectionFormState,
} from "@/lib/protections";
import type { SpendEntry } from "@/lib/types";

type ProtectionDetailClientProps = {
  id: string;
};

export function ProtectionDetailClient({ id }: ProtectionDetailClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [entry, setEntry] = useState<SpendEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(searchParams.get("edit") === "1");
  const [draft, setDraft] = useState<ProtectionFormState | null>(null);

  const load = useCallback(async () => {
    const e = await getEntry(id);
    setEntry(e ?? null);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
      </div>
    );
  }

  if (!entry || !entryHasProtection(entry) || !shouldOfferProtections(entry.category, entry.merchant)) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm text-clay">No protection tracking for this item.</p>
        <Link href="/protections" className="mt-4 inline-block text-sm text-receipt">
          ← Back to Protections
        </Link>
      </div>
    );
  }

  const warrantyBar = buildWarrantyTimeBar(entry);
  const returnBar = buildReturnTimeBar(entry);

  async function saveEdits() {
    if (!entry || !draft) return;
    const updated = { ...entry, ...protectionFormToEntryFields(draft) };
    await putEntry(updated);
    setEntry(updated);
    setEditing(false);
    setDraft(null);
    router.replace(`/protection/${id}`);
  }

  return (
    <div className="py-6 pb-8 lg:py-8">
      <Link href="/protections" className="text-sm text-receipt">
        ← Protections
      </Link>

      <header className="mt-4 flex items-start gap-4">
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl shadow-contact ${getCategoryGradient(entry.category)}`}
        >
          {getCategoryIcon(entry.category)}
        </div>
        <div className="min-w-0">
          <h1 className="text-xl tracking-tight text-ink">{entry.merchant}</h1>
          <p className="mt-1 text-sm text-clay">
            {entry.category} ·{" "}
            <span className="font-mono text-ink">{formatMoney(entry.total, entry.currency)}</span>
          </p>
        </div>
      </header>

      {editing && draft ? (
        <div className="mt-6 space-y-4">
          <ProtectionBlock
            category={entry.category}
            purchasedAt={entry.purchasedAt.slice(0, 10)}
            value={draft}
            onChange={setDraft}
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={saveEdits}
              className="flex-1 rounded-xl bg-receipt py-3 text-sm text-paper shadow-receipt"
            >
              Save dates
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setDraft(null);
              }}
              className="flex-1 rounded-xl border border-hairline py-3 text-sm text-clay"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {warrantyBar && <ProtectionTimeBar model={warrantyBar} />}
          {returnBar && <ProtectionTimeBar model={returnBar} />}
        </div>
      )}

      <p className="mt-6 text-xs text-clay">{PROTECTION_DISCLAIMER}</p>

      {!editing && (
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setDraft(entryToProtectionForm(entry));
              setEditing(true);
            }}
            className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl border border-hairline bg-paper-elevated px-3 py-3 text-xs text-ink shadow-contact"
          >
            <EditIcon />
            Edit dates
          </button>
          <Link
            href={`/entry/${entry.id}`}
            className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl border border-hairline bg-paper-elevated px-3 py-3 text-xs text-ink shadow-contact"
          >
            <ReceiptIcon />
            View receipt
          </Link>
        </div>
      )}
    </div>
  );
}

function EditIcon() {
  return (
    <svg className="h-5 w-5 text-clay" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 0 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" />
    </svg>
  );
}

function ReceiptIcon() {
  return (
    <svg className="h-5 w-5 text-clay" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125V5.625a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
    </svg>
  );
}
