import type { TimeBarModel } from "@/lib/protections/time-bar";

type ProtectionTimeBarProps = {
  model: TimeBarModel;
};

export function ProtectionTimeBar({ model }: ProtectionTimeBarProps) {
  const active = model.status === "active";

  return (
    <div className="rounded-2xl border border-hairline bg-paper-elevated p-4 shadow-contact">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <WindowIcon kind={model.kind} active={active} />
          <p className="text-sm text-ink">{model.title}</p>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-wide ${
            active ? "bg-sage/15 text-sage" : "bg-hairline/60 text-clay"
          }`}
        >
          {model.statusLabel}
        </span>
      </div>

      <p className="mt-4 font-mono text-3xl tracking-tight text-ink">{model.headline}</p>
      <p className="mt-1 text-sm text-clay">{model.subline}</p>

      <div className="mt-5">
        <div className="h-2 overflow-hidden rounded-full bg-hairline/50">
          <div
            className={`h-full rounded-full transition-all ${
              active ? "bg-sage" : "bg-clay/40"
            }`}
            style={{ width: `${model.elapsedPercent}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between gap-2 text-[11px]">
          <div>
            <p className="font-mono text-ink">{model.purchaseLabel}</p>
            <p className="text-clay">bought</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-ink">{model.deadlineLabel}</p>
            <p className="text-clay">{model.deadlineCaption}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function WindowIcon({ kind, active }: { kind: "return" | "warranty"; active: boolean }) {
  const stroke = active ? "stroke-sage" : "stroke-clay";
  if (kind === "warranty") {
    return (
      <svg className={`h-5 w-5 ${stroke}`} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} aria-hidden>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
        />
      </svg>
    );
  }
  return (
    <svg className={`h-5 w-5 ${stroke}`} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182"
      />
    </svg>
  );
}
