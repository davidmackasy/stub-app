import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { OnboardingRedirect } from "@/components/OnboardingRedirect";
import { SettingsInit } from "@/components/SettingsInit";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Stub — Snap it. Log it. Tax-ready.",
  description:
    "Screenshot-first spend logging. Snap a receipt, log it, forget about it until tax time.",
  applicationName: "Stub",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Stub",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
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
    <html lang="en" className={`${inter.variable} ${ibmPlexMono.variable}`}>
      <body>
        <SettingsInit />
        <OnboardingRedirect />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
