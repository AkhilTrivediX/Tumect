"use client";

import { ScanHistoryItem } from "@/lib/tumect-data";

const STORAGE_KEY = "tumect.scan.history";

export function getScanHistory(): ScanHistoryItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ScanHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function saveScanHistory(item: ScanHistoryItem) {
  const current = getScanHistory();
  const next = [{ ...item, note: item.note ?? "", starred: item.starred ?? false }, ...current].slice(0, 30);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("tumect-history-updated"));
}

export function clearScanHistory() {
  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("tumect-history-updated"));
}

export function updateScanHistory(id: string, updates: Partial<ScanHistoryItem>) {
  const next = getScanHistory().map((item) => (item.id === id ? { ...item, ...updates } : item));
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("tumect-history-updated"));
}

export function deleteScanHistoryItem(id: string) {
  const next = getScanHistory().filter((item) => item.id !== id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("tumect-history-updated"));
}
