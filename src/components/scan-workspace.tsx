"use client";

/* eslint-disable @next/next/no-img-element */

import { ChangeEvent, DragEvent, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Download, FileImage, Loader2, Save, UploadCloud } from "lucide-react";

import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { runPrototypeInference } from "@/lib/inference";
import { saveScanHistory } from "@/lib/history";
import { exportScanReport } from "@/lib/report-export";
import {
  getBodyPartLabel,
  getBodyPartModality,
  getRiskLabel,
  translateFindingLabel,
} from "@/lib/i18n";
import { bodyParts, BodyPartId, ScanFinding } from "@/lib/tumect-data";
import { cn, formatPercent } from "@/lib/utils";

const acceptedTypes = ["image/jpeg", "image/png", "image/webp", "image/bmp"];

const sampleScans: Record<BodyPartId, { label: string; url: string; fileName: string }> = {
  brain: {
    label: "Brain example",
    url: "/examples/brain-glioma-sample.png",
    fileName: "brain-glioma-sample.png",
  },
  liver: {
    label: "Liver example",
    url: "/examples/liver-tumor-sample.png",
    fileName: "liver-tumor-sample.png",
  },
  lung: {
    label: "Lung example",
    url: "/examples/lung-nodule-sample.png",
    fileName: "lung-nodule-sample.png",
  },
  kidney: {
    label: "Kidney example",
    url: "/examples/kidney-tumor-sample.png",
    fileName: "kidney-tumor-sample.png",
  },
  bone: {
    label: "Bone example",
    url: "/examples/bone-malignant-sample.jpeg",
    fileName: "bone-malignant-sample.jpeg",
  },
};

export function ScanWorkspace({ initialBodyPart = "brain" }: { initialBodyPart?: BodyPartId }) {
  const { copy, language } = useLanguage();
  const [bodyPart, setBodyPart] = useState<BodyPartId>(initialBodyPart);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [finding, setFinding] = useState<ScanFinding | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [exporting, setExporting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedPart = useMemo(
    () => bodyParts.find((part) => part.id === bodyPart) ?? bodyParts[0],
    [bodyPart],
  );

  function resetResultState() {
    setFinding(null);
    setSaved(false);
    setError(null);
  }

  function prepareFile(nextFile: File | null) {
    resetResultState();

    if (!nextFile) {
      return;
    }

    if (!acceptedTypes.includes(nextFile.type)) {
      setError(copy.scan.invalidFile);
      return;
    }

    if (nextFile.size > 5 * 1024 * 1024) {
      setError(copy.scan.fileTooLarge);
      return;
    }

    setFile(nextFile);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(URL.createObjectURL(nextFile));
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] ?? null;
    prepareFile(nextFile);
  }

  function onDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setDragActive(false);
    const nextFile = event.dataTransfer.files?.[0] ?? null;
    prepareFile(nextFile);
  }

  async function loadSample() {
    const sample = sampleScans[bodyPart];
    if (!sample) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(sample.url);
      const blob = await response.blob();
      const sampleFile = new File([blob], sample.fileName, { type: blob.type || "image/png" });
      prepareFile(sampleFile);
    } catch {
      setError(copy.scan.loadSampleError);
    } finally {
      setLoading(false);
    }
  }

  async function analyzeScan() {
    if (!file) {
      setError(copy.scan.uploadBeforeRun);
      return;
    }

    setLoading(true);
    setError(null);
    setSaved(false);

    try {
      const result = await runPrototypeInference(file, bodyPart);
      setFinding(result);
    } catch (scanError) {
      setError(scanError instanceof Error ? scanError.message : copy.scan.analyzeError);
    } finally {
      setLoading(false);
    }
  }

  async function saveResult() {
    if (!file || !finding) {
      return;
    }

    const imageUrl = await readFileAsDataUrl(file);
    saveScanHistory({
      id: crypto.randomUUID(),
      bodyPart,
      bodyPartLabel: getBodyPartLabel(bodyPart, language),
      fileName: file.name,
      imageUrl,
      createdAt: new Date().toISOString(),
      finding,
    });
    setSaved(true);
  }

  async function exportResult() {
    if (!file || !finding) {
      return;
    }

    setExporting(true);
    try {
      const imageUrl = await readFileAsDataUrl(file);
      await exportScanReport(
        {
          bodyPartLabel: getBodyPartLabel(bodyPart, "en"),
          fileName: file.name,
          imageUrl,
          createdAt: new Date().toISOString(),
          finding,
        },
        language,
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <section className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>{copy.scan.categoryTitle}</CardTitle>
            <CardDescription>{copy.scan.categoryDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {bodyParts.map((part) => {
                const Icon = part.icon;
                const active = part.id === bodyPart;

                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => {
                      setBodyPart(part.id);
                      resetResultState();
                    }}
                    className={cn(
                      "rounded-lg border p-4 text-left transition hover:border-cyan-300 hover:bg-cyan-50 dark:hover:border-cyan-800 dark:hover:bg-cyan-950",
                      active
                        ? "border-cyan-500 bg-cyan-50 ring-2 ring-cyan-100 dark:border-cyan-400 dark:bg-cyan-950 dark:ring-cyan-900"
                        : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950",
                    )}
                    >
                    <div className="flex items-center gap-3">
                      <Icon className="size-5 text-cyan-700 dark:text-cyan-300" />
                      <div>
                        <p className="font-medium text-slate-950 dark:text-white">
                          {getBodyPartLabel(part.id, language)}
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {getBodyPartModality(part.id, language)}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{copy.scan.uploadTitle}</CardTitle>
            <CardDescription>{copy.scan.uploadDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              className={cn(
                "flex min-h-52 w-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-cyan-400 hover:bg-cyan-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-cyan-700 dark:hover:bg-cyan-950",
                dragActive && "border-cyan-500 bg-cyan-50 dark:border-cyan-500 dark:bg-cyan-950",
              )}
            >
              <UploadCloud className="size-9 text-cyan-700 dark:text-cyan-300" />
              <p className="mt-3 font-medium">{copy.scan.chooseScanImage}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{copy.scan.uploadHint}</p>
            </button>

            <div className="mt-4 flex flex-wrap gap-3">
              <Button variant="outline" onClick={loadSample} disabled={loading}>
                <FileImage className="size-4" />
                {copy.scan.tryExamplePrefix}{" "}
                {copy.scan.exampleLabels[bodyPart] ?? sampleScans[bodyPart]?.label ?? "example"}
              </Button>
            </div>

            {file && (
              <div className="mt-4 flex items-center gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <FileImage className="size-5 text-cyan-700 dark:text-cyan-300" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 flex gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-100">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {error}
              </div>
            )}

            <Button className="mt-4 w-full" onClick={analyzeScan} disabled={loading}>
              {loading ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
              {loading ? copy.scan.analyzing : copy.scan.analyzeButton}
            </Button>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>{copy.common.scanPreview}</CardTitle>
            <CardDescription>
              {copy.common.selectedCategory}: {getBodyPartLabel(selectedPart.id, language)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
              {previewUrl ? (
                // User-selected medical images are local blob URLs, so Next Image optimization is not useful here.
                <img src={previewUrl} alt="Uploaded scan preview" className="h-full w-full object-contain" />
              ) : (
                <div className="text-center text-sm text-slate-500 dark:text-slate-400">
                  <ScanPlaceholder />
                  <p className="mt-3">{copy.scan.previewPlaceholder}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <ResultPanel
          finding={finding}
          bodyPart={getBodyPartLabel(selectedPart.id, language)}
          saved={saved}
          onSave={saveResult}
          onExport={exportResult}
          exporting={exporting}
        />
      </section>
    </div>
  );
}

function ResultPanel({
  finding,
  bodyPart,
  saved,
  onSave,
  onExport,
  exporting,
}: {
  finding: ScanFinding | null;
  bodyPart: string;
  saved: boolean;
  onSave: () => void;
  onExport: () => void;
  exporting: boolean;
}) {
  const { copy, language } = useLanguage();

  if (!finding) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{copy.common.aiResult}</CardTitle>
          <CardDescription>{copy.scan.resultWaitingDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-dashed border-slate-200 p-6 text-sm leading-6 text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {copy.scan.resultWaitingText}
          </div>
        </CardContent>
      </Card>
    );
  }

  const tone = finding.risk === "High" ? "rose" : finding.risk === "Low" ? "teal" : "amber";

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>{copy.common.aiResult}</CardTitle>
            <CardDescription>
              {bodyPart} {copy.scan.resultDescriptionSuffix}
            </CardDescription>
          </div>
          <Badge tone={tone}>{getRiskLabel(finding.risk, language)}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{copy.common.predictedCategory}</p>
          <p className="mt-1 text-2xl font-semibold capitalize text-slate-950 dark:text-white">
            {translateFindingLabel(finding.label, language)}
          </p>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium">{copy.common.confidence}</span>
            <span>{formatPercent(finding.confidence)}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={cn(
                "h-full rounded-full",
                finding.risk === "High"
                  ? "bg-rose-500"
                  : finding.risk === "Low"
                    ? "bg-teal-500"
                    : "bg-amber-500",
              )}
              style={{ width: formatPercent(finding.confidence) }}
            />
          </div>
        </div>

        <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{finding.explanation}</p>

        <div>
          <p className="text-sm font-semibold">{copy.common.recommendedNextSteps}</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {finding.nextSteps.map((step) => (
              <li key={step} className="flex gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-teal-600 dark:text-teal-300" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Button onClick={onSave} variant={saved ? "success" : "default"} className="w-full">
            <Save className="size-4" />
            {saved ? copy.scan.savedToHistory : copy.scan.saveResult}
          </Button>
          <Button onClick={onExport} variant="outline" className="w-full" disabled={exporting}>
            {exporting ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
            {copy.common.exportReport}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ScanPlaceholder() {
  return (
    <div className="mx-auto grid size-24 grid-cols-4 gap-1 rounded-lg bg-slate-200 p-2 dark:bg-slate-800">
      {Array.from({ length: 16 }).map((_, index) => (
        <span
          key={index}
          className={cn(
            "rounded-sm bg-slate-300 dark:bg-slate-700",
            index === 5 || index === 6 || index === 9 ? "bg-cyan-400 dark:bg-cyan-500" : "",
          )}
        />
      ))}
    </div>
  );
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not save scan preview."));
    reader.readAsDataURL(file);
  });
}
