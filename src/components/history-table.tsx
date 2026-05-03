"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import { Download, Search, Star, Trash2 } from "lucide-react";

import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { clearScanHistory, deleteScanHistoryItem, getScanHistory, updateScanHistory } from "@/lib/history";
import { getBodyPartLabel, getRiskLabel, translateFindingLabel } from "@/lib/i18n";
import { exportScanReport } from "@/lib/report-export";
import { BodyPartId, ScanHistoryItem } from "@/lib/tumect-data";
import { formatDate, formatPercent } from "@/lib/utils";

export function HistoryTable() {
  const { copy, language } = useLanguage();
  const [items, setItems] = useState<ScanHistoryItem[]>([]);
  const [query, setQuery] = useState("");
  const [bodyPart, setBodyPart] = useState<BodyPartId | "all">("all");
  const [risk, setRisk] = useState<ScanHistoryItem["finding"]["risk"] | "all">("all");

  useEffect(() => {
    const refresh = () => setItems(getScanHistory());
    refresh();
    window.addEventListener("tumect-history-updated", refresh);
    return () => window.removeEventListener("tumect-history-updated", refresh);
  }, []);

  const filtered = items.filter((item) => {
    const matchesQuery =
      query.length === 0 ||
      item.finding.label.toLowerCase().includes(query.toLowerCase()) ||
      item.fileName.toLowerCase().includes(query.toLowerCase()) ||
      (item.note ?? "").toLowerCase().includes(query.toLowerCase());
    const matchesBodyPart = bodyPart === "all" || item.bodyPart === bodyPart;
    const matchesRisk = risk === "all" || item.finding.risk === risk;
    return matchesQuery && matchesBodyPart && matchesRisk;
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>{copy.history.tableTitle}</CardTitle>
            <CardDescription>{copy.history.tableDescription}</CardDescription>
          </div>
          <Button variant="outline" onClick={clearScanHistory} disabled={items.length === 0}>
            <Trash2 className="size-4" />
            {copy.common.clear}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-5 grid gap-3 lg:grid-cols-[1fr_180px_160px]">
          <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-950">
            <Search className="size-4 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.common.searchSavedScans}
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
          </label>
          <select
            value={bodyPart}
            onChange={(event) => setBodyPart(event.target.value as BodyPartId | "all")}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none dark:border-slate-800 dark:bg-slate-950"
          >
            <option value="all">{copy.common.allBodyAreas}</option>
            <option value="brain">{getBodyPartLabel("brain", language)}</option>
            <option value="liver">{getBodyPartLabel("liver", language)}</option>
            <option value="lung">{getBodyPartLabel("lung", language)}</option>
            <option value="kidney">{getBodyPartLabel("kidney", language)}</option>
            <option value="bone">{getBodyPartLabel("bone", language)}</option>
          </select>
          <select
            value={risk}
            onChange={(event) => setRisk(event.target.value as ScanHistoryItem["finding"]["risk"] | "all")}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none dark:border-slate-800 dark:bg-slate-950"
          >
            <option value="all">{copy.common.allRiskLevels}</option>
            <option value="Low">{getRiskLabel("Low", language)}</option>
            <option value="Moderate">{getRiskLabel("Moderate", language)}</option>
            <option value="High">{getRiskLabel("High", language)}</option>
            <option value="Review">{getRiskLabel("Review", language)}</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {items.length === 0 ? copy.common.noSavedResults : copy.common.noMatches}
          </div>
        ) : (
          <div className="grid gap-4">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="grid gap-4 rounded-lg border border-slate-200 p-4 dark:border-slate-800 md:grid-cols-[120px_1fr_auto]"
              >
                <div className="flex aspect-square items-center justify-center overflow-hidden rounded-md bg-slate-100 dark:bg-slate-900">
                  <img src={item.imageUrl} alt={`${item.bodyPartLabel} scan`} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={item.finding.risk === "High" ? "rose" : item.finding.risk === "Low" ? "teal" : "amber"}>
                      {getRiskLabel(item.finding.risk, language)}
                    </Badge>
                    <Badge tone="cyan">{getBodyPartLabel(item.bodyPart, language)}</Badge>
                    <button
                      type="button"
                      onClick={() => updateScanHistory(item.id, { starred: !item.starred })}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2 py-1 text-xs text-slate-600 transition hover:border-amber-300 hover:text-amber-700 dark:border-slate-800 dark:text-slate-300 dark:hover:border-amber-700 dark:hover:text-amber-300"
                    >
                      <Star className={`size-3.5 ${item.starred ? "fill-amber-400 text-amber-400" : ""}`} />
                      {item.starred ? copy.common.saved : copy.common.save}
                    </button>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold capitalize text-slate-950 dark:text-white">
                    {translateFindingLabel(item.finding.label, language)}
                  </h3>
                  <p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400">{item.fileName}</p>
                  <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {item.finding.explanation}
                  </p>
                  <textarea
                    value={item.note ?? ""}
                    onChange={(event) => updateScanHistory(item.id, { note: event.target.value })}
                    placeholder={copy.common.addNote}
                    className="mt-4 min-h-24 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none placeholder:text-slate-400 dark:border-slate-800 dark:bg-slate-950"
                  />
                </div>
                <div className="flex flex-col justify-between gap-3 text-left md:text-right">
                  <p className="text-2xl font-semibold">{formatPercent(item.finding.confidence)}</p>
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">{formatDate(item.createdAt, language)}</p>
                    <Button
                      variant="outline"
                      onClick={() =>
                        exportScanReport(
                          {
                            bodyPartLabel: getBodyPartLabel(item.bodyPart, "en"),
                            fileName: item.fileName,
                            imageUrl: item.imageUrl,
                            createdAt: item.createdAt,
                            note: item.note,
                            finding: item.finding,
                          },
                          language,
                        )
                      }
                    >
                      <Download className="size-4" />
                      {copy.common.exportReport}
                    </Button>
                    <Button variant="outline" onClick={() => deleteScanHistoryItem(item.id)}>
                      <Trash2 className="size-4" />
                      {copy.common.remove}
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
