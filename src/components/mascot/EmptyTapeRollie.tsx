import { Rollie } from "./Rollie";

type EmptyTapeRollieProps = {
  tagline?: string;
};

/** Rollie peeking from behind an empty receipt tape. */
export function EmptyTapeRollie({ tagline = "Ready when you are" }: EmptyTapeRollieProps) {
  return (
    <div className="relative mx-auto mb-8 max-w-xs pb-6">
      <div className="overflow-hidden rounded-xl border border-hairline bg-paper-elevated px-4 py-3 shadow-contact">
        <div className="tape-divider mb-3" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-2 py-2.5 opacity-40">
            <div className="h-8 w-8 rounded-lg bg-hairline/80" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="h-2 w-20 rounded bg-hairline" />
              <div className="h-2 w-12 rounded bg-hairline/70" />
            </div>
            <div className="h-2 w-8 rounded bg-hairline" />
          </div>
        ))}
        <div className="tape-divider mt-1" />
      </div>
      <div className="absolute -bottom-2 right-4 flex flex-col items-center pb-2">
        <div className="rounded-xl border border-hairline bg-paper p-1 shadow-contact">
          <Rollie size={44} ariaHidden={false} />
        </div>
        <p className="mt-2 text-xs text-clay">{tagline}</p>
      </div>
    </div>
  );
}
