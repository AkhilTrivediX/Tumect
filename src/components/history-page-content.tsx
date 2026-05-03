"use client";

import { useLanguage } from "@/components/language-provider";
import { HistoryTable } from "@/components/history-table";

export function HistoryPageContent() {
  const { copy } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-normal text-slate-950 dark:text-white">{copy.history.pageTitle}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          {copy.history.pageDescription}
        </p>
      </div>
      <HistoryTable />
    </div>
  );
}
