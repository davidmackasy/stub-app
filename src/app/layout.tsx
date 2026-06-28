import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/AppShell";
import { OnboardingRedirect } from "@/components/OnboardingRedirect";
import { SettingsInit } from "@/components/SettingsInit";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stub — Snap it. Log it. Tax-ready.",
  description:
    "Screenshot-first spend logging. Snap a receipt, log it, forget about it until tax time.",
  applicationName: "Stub",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Stub",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <SettingsInit />
        <OnboardingRedirect />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
