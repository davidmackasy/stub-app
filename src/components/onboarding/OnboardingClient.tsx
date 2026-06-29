"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Rollie } from "@/components/mascot/Rollie";
import { markOnboardingComplete } from "@/lib/onboarding";

const SCREENS = [
  {
    title: "Screenshot any receipt",
    body: "Payment confirmation, transfer notification, or paper receipt — Stub turns it into a clean record. No typing.",
    stamping: true,
  },
  {
    title: "No bank linking. Ever.",
    body: "Your screenshots stay private on this device. Stub never connects to bank accounts or financial institutions.",
    stamping: false,
  },
  {
    title: "Tax-ready anytime",
    body: "Export a statement with every line backed by its original receipt proof — ready when you need it.",
    stamping: false,
  },
];

export function OnboardingClient() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const screen = SCREENS[step];
  const isLast = step === SCREENS.length - 1;

  function finish() {
    markOnboardingComplete();
    router.replace("/");
  }

  return (
    <div className="flex min-h-dvh flex-col bg-paper px-6 pb-8 pt-[max(2rem,env(safe-area-inset-top))]">
      <div className="mb-8 flex items-center justify-between">
        <span className="text-sm text-clay">Stub</span>
        <span className="font-mono text-xs text-clay">
          {step + 1}/{SCREENS.length}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-center">
        <div className="overflow-visible rounded-2xl bg-paper-elevated p-6 pb-10 shadow-ambient">
          <div className="mb-4 flex items-center justify-center gap-3">
            <div className="rounded-xl border border-hairline bg-paper p-2 shadow-contact">
              <Rollie size={48} stamping={screen.stamping} ariaHidden={false} />
            </div>
            <div>
              <p className="text-sm text-ink">Meet Rollie</p>
              <p className="text-xs text-clay">Your receipt assistant</p>
            </div>
          </div>
          <div className="tape-divider mb-6" />
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`flex items-center gap-3 py-3 ${step === 0 ? "animate-print-in" : ""}`}
              style={step === 0 ? { animationDelay: `${i * 150}ms` } : undefined}
            >
              <div className="category-tile flex h-10 w-10 items-center justify-center rounded-xl shadow-contact">
                <span aria-hidden>{i === 0 ? "🍽" : i === 1 ? "💻" : "✈"}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="h-2 w-24 rounded bg-hairline" />
                <div className="mt-2 h-2 w-16 rounded bg-hairline/70" />
              </div>
              <span className="font-mono text-xs text-receipt">$—</span>
            </div>
          ))}
          <div className="tape-divider mt-2" />
        </div>

        <div className="mt-8 text-center">
          <h1 className="text-2xl tracking-tight text-ink">{screen.title}</h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-clay">
            {screen.body}
          </p>
        </div>
      </div>

      <div className="mt-8 flex justify-center gap-2">
        {SCREENS.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all ${
              i === step ? "w-6 bg-receipt" : "w-1.5 bg-hairline"
            }`}
          />
        ))}
      </div>

      <div className="mt-6">
        {!isLast ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="touch-target w-full rounded-xl bg-receipt py-3.5 text-sm text-paper shadow-receipt"
          >
            Next
          </button>
        ) : (
          <button
            type="button"
            onClick={finish}
            className="touch-target w-full rounded-xl bg-receipt py-3.5 text-sm text-paper shadow-receipt"
          >
            Get started
          </button>
        )}
      </div>
    </div>
  );
}
