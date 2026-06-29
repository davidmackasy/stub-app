import Link from "next/link";
import { EmptyTapeRollie } from "@/components/mascot/EmptyTapeRollie";

type EmptyStateProps = {
  emoji?: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  /** Show Rollie peeking from empty receipt tape */
  withRollie?: boolean;
  rollieTagline?: string;
};

export function EmptyState({
  emoji = "🧾",
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  withRollie = false,
  rollieTagline,
}: EmptyStateProps) {
  return (
    <div className="rounded-2xl bg-paper-elevated px-6 py-12 text-center shadow-contact">
      {withRollie ? (
        <EmptyTapeRollie tagline={rollieTagline} />
      ) : (
        <p className="text-4xl" aria-hidden>
          {emoji}
        </p>
      )}
      <p className={`text-lg text-ink ${withRollie ? "mt-8" : "mt-4"}`}>{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-clay">
        {description}
      </p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="touch-target mt-6 inline-flex min-h-[48px] items-center rounded-xl bg-receipt px-6 py-3 text-sm text-paper shadow-receipt"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionHref && (
        <button
          type="button"
          onClick={onAction}
          className="touch-target mt-6 inline-flex min-h-[48px] items-center rounded-xl bg-receipt px-6 py-3 text-sm text-paper shadow-receipt"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
