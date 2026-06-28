"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { startCaptureQueue } from "@/lib/capture-session";
import { storeImage } from "@/lib/db/entries";
import { newId } from "@/lib/id";
import { markOnboardingComplete } from "@/lib/onboarding";

const SLIDES = [
  {
    title: "Snap it",
    body: "Screenshot a receipt, order confirmation, or purchase — right from your phone.",
    emoji: "📸",
  },
  {
    title: "Log it",
    body: "Stub reads the screenshot and extracts merchant, date, total, and tax automatically.",
    emoji: "✨",
  },
  {
    title: "Tax-ready",
    body: "Everything stays organized until export time. No shoebox, no email digging.",
    emoji: "📋",
  },
];

async function createSampleReceiptBlob(): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 520;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 400, 520);
  ctx.fillStyle = "#111111";
  ctx.font = "bold 22px system-ui";
  ctx.fillText("Sample Coffee Shop", 40, 60);
  ctx.font = "14px system-ui";
  ctx.fillText("123 Main St", 40, 90);
  ctx.fillText(new Date().toLocaleDateString("en-CA"), 40, 120);
  ctx.fillText("Latte", 40, 180);
  ctx.fillText("$4.50", 300, 180);
  ctx.fillText("Muffin", 40, 210);
  ctx.fillText("$3.25", 300, 210);
  ctx.fillText("Subtotal", 40, 280);
  ctx.fillText("$7.75", 300, 280);
  ctx.fillText("HST", 40, 310);
  ctx.fillText("$1.01", 300, 310);
  ctx.font = "bold 16px system-ui";
  ctx.fillText("TOTAL", 40, 360);
  ctx.fillText("$8.76", 280, 360);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob!), "image/png");
  });
}

export function OnboardingClient() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);

  const slide = SLIDES[step];
  const isLast = step === SLIDES.length - 1;

  function finish() {
    markOnboardingComplete();
    router.replace("/capture");
  }

  async function finishWithSample() {
    setBusy(true);
    try {
      const blob = await createSampleReceiptBlob();
      const id = newId("img");
      await storeImage(id, blob);
      startCaptureQueue([id]);
      markOnboardingComplete();
      router.replace("/review");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        feature="onboarding"
        title="Welcome to Stub"
        subtitle={`Step ${step + 1} of ${SLIDES.length}`}
      />

      <div className="flex min-h-[60vh] flex-col px-6 pb-8 pt-4">
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <span className="text-6xl" aria-hidden>
            {slide.emoji}
          </span>
          <h2 className="mt-6 text-2xl font-bold">{slide.title}</h2>
          <p className="mt-3 max-w-sm text-stub-muted-foreground">{slide.body}</p>
        </div>

        {isLast && (
          <p className="mb-4 text-center text-xs text-stub-muted-foreground">
            Stub works best with camera access for snapping receipts on the go.
          </p>
        )}

        <div className="flex flex-col gap-3">
          {!isLast ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="touch-target rounded-xl bg-stub-accent py-3.5 font-semibold text-stub-accent-foreground"
            >
              Next
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={finishWithSample}
                className="touch-target rounded-xl bg-stub-accent py-3.5 font-semibold text-stub-accent-foreground disabled:opacity-60"
              >
                {busy ? "Loading sample…" : "Try with a sample receipt"}
              </button>
              <button
                type="button"
                onClick={finish}
                className="touch-target rounded-xl border border-stub-border py-3.5 font-medium"
              >
                Go to Capture
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
