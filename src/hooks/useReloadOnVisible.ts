"use client";

import { useEffect } from "react";

export function useReloadOnVisible(reload: () => void) {
  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === "visible") reload();
    }

    window.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      window.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [reload]);
}
