"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";

import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getScanHistory } from "@/lib/history";
import { getBodyPartLabel, translateFindingLabel } from "@/lib/i18n";
import { ScanHistoryItem } from "@/lib/tumect-data";
import { formatDate, formatPercent } from "@/lib/utils";

export function HistorySummary() {
  const { copy, language } = useLanguage();
  const [items, setItems] = useState<ScanHistoryItem[]>([]);

  useEffect(() => {
    const refresh = () => setItems(getScanHistory());
    refresh();
    window.addEventListener("tumect-history-updated", refresh);
    return () => window.removeEventListener("tumect-history-updated", refresh);
  }, []);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>{copy.history.recentPredictions}</CardTitle>
          <Link href="/history" className="text-sm font-medium text-cyan-700 dark:text-cyan-300">
            {copy.common.viewAll}
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 p-6 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {copy.history.emptySummary}
          </div>
        ) : (
          <div className="space-y-3">
            {items.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-800"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {item.starred ? <Star className="size-3.5 fill-amber-400 text-amber-400" /> : null}
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {translateFindingLabel(item.finding.label, language)}
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {getBodyPartLabel(item.bodyPart, language)} - {formatDate(item.createdAt, language)}
                  </p>
                </div>
                <Badge tone={item.finding.risk === "High" ? "rose" : item.finding.risk === "Low" ? "teal" : "amber"}>
                  {formatPercent(item.finding.confidence)}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
