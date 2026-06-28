import { GatedPage } from "@/components/GatedPage";
import { CaptureClient } from "@/components/capture/CaptureClient";

export default function CapturePage() {
  return (
    <GatedPage feature="capture">
      <CaptureClient />
    </GatedPage>
  );
}
