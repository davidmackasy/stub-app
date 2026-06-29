import type { SpendEntry } from "@/lib/types";
import { getReturnStatus, getWarrantyStatus } from "@/lib/protections";

type ProtectionBadgesProps = {
  entry: SpendEntry;
};

export function ProtectionBadges({ entry }: ProtectionBadgesProps) {
  const ret = getReturnStatus(entry);
  const war = getWarrantyStatus(entry);

  if (ret.status === "none" && war.status === "none") return null;

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {ret.status !== "none" && (
        <span
          className={`inline-flex rounded-lg px-3 py-1.5 text-xs ${
            ret.status === "closed"
              ? "bg-hairline/40 text-clay"
              : ret.status === "closing_soon"
                ? "bg-receipt/10 text-receipt"
                : "bg-sage/10 text-sage"
          }`}
        >
          {ret.label}
        </span>
      )}
      {war.status !== "none" && war.status !== "closed" && (
        <span
          className={`inline-flex rounded-lg px-3 py-1.5 text-xs ${
            war.status === "closing_soon" ? "bg-receipt/10 text-receipt" : "bg-sage/10 text-sage"
          }`}
        >
          {war.label}
        </span>
      )}
      {war.status === "closed" && (
        <span className="inline-flex rounded-lg bg-hairline/40 px-3 py-1.5 text-xs text-clay">
          {war.label}
        </span>
      )}
    </div>
  );
}
