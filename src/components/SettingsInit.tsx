"use client";

import { useEffect } from "react";
import { initSettings } from "@/lib/settings";

export function SettingsInit() {
  useEffect(() => {
    initSettings();
  }, []);

  return null;
}
