"use client";

import { useEffect, useState } from "react";
import { Bookmark, FolderHeart, ShieldAlert } from "lucide-react";

import { useLanguage } from "@/components/language-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getScanHistory } from "@/lib/history";
import { getBodyPartLabel } from "@/lib/i18n";
import { ScanHistoryItem } from "@/lib/tumect-data";

export function HistoryInsights() {
  const { copy, language } = useLanguage();
  const [items, setItems] = useState<ScanHistoryItem[]>([]);

  useEffect(() => {
    const refresh = () => setItems(getScanHistory());
    refresh();
    window.addEventListener("tumect-history-updated", refresh);
    return () => window.removeEventListener("tumect-history-updated", refresh);
  }, []);

  const starred = items.filter((item) => item.starred).length;
  const highRisk = items.filter((item) => item.finding.risk === "High").length;
  const recentBodyAreas =
    Array.from(new Set(items.slice(0, 5).map((item) => item.bodyPart)))
      .map((bodyPart) => getBodyPartLabel(bodyPart, language))
      .join(", ") || copy.history.insights.noRecentAreas;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <InsightCard
        title={copy.history.insights.savedResults}
        value={String(items.length)}
        note={copy.history.insights.savedResultsNote}
        icon={FolderHeart}
      />
      <InsightCard
        title={copy.history.insights.importantItems}
        value={String(starred)}
        note={copy.history.insights.importantItemsNote}
        icon={Bookmark}
      />
      <InsightCard
        title={copy.history.insights.recentAreas}
        value={recentBodyAreas}
        note={`${highRisk} ${highRisk === 1 ? copy.history.highPrioritySuffixSingle : copy.history.highPrioritySuffixPlural}`}
        icon={ShieldAlert}
      />
    </div>
  );
}

function InsightCard({
  title,
  value,
  note,
  icon: Icon,
}: {
  title: string;
  value: string;
  note: string;
  icon: typeof FolderHeart;
}) {
  return (
    <Card>
      <CardHeader>
        <Icon className="size-5 text-cyan-700 dark:text-cyan-300" />
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-lg font-semibold text-slate-950 dark:text-white">{value}</p>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{note}</p>
      </CardContent>
    </Card>
  );
}
