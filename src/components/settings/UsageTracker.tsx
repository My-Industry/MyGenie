"use client";
import { useEffect } from "react";
import { addUsage, dayKey, LIMIT } from "./usage";

const STEP = 15;

/** Counts time while the tab is visible and reminds once a day when the chosen limit is passed. */
export function UsageTracker() {
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const seconds = addUsage(STEP);
      const limit = Number(localStorage.getItem(LIMIT) ?? 0);
      if (limit && seconds >= limit * 60 && localStorage.getItem("mg_reminded") !== dayKey()) {
        localStorage.setItem("mg_reminded", dayKey());
        window.alert(`Time for a break? You have spent ${limit} minutes on MyGenie today.`);
      }
    }, STEP * 1000);
    return () => clearInterval(timer);
  }, []);
  return null;
}
