"use client";

import { jsPDF } from "jspdf";

import { AppLanguage, getDictionary, getRiskLabel, translateFindingLabel } from "@/lib/i18n";
import { ScanFinding } from "@/lib/tumect-data";
import { formatDate, formatPercent } from "@/lib/utils";

type ExportReportInput = {
  bodyPartLabel: string;
  fileName: string;
  createdAt: string;
  imageUrl?: string;
  note?: string;
  finding: ScanFinding;
};

export async function exportScanReport(input: ExportReportInput, language: AppLanguage) {
  const reportLanguage: AppLanguage = language === "hi" ? "en" : language;
  const copy = getDictionary(reportLanguage);
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const left = 48;
  const right = 547;
  let y = 54;

  doc.setFillColor(8, 145, 178);
  doc.roundedRect(left, y - 10, right - left, 72, 14, 14, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(copy.report.title, left + 18, y + 18);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(copy.report.subtitle, left + 18, y + 38);

  y += 92;
  doc.setTextColor(15, 23, 42);
  drawField(doc, copy.report.bodyArea, input.bodyPartLabel, left, y, 220);
  drawField(doc, copy.report.createdAt, formatDate(input.createdAt, reportLanguage), left + 240, y, 180);
  y += 54;
  drawField(doc, copy.report.fileName, input.fileName, left, y, right - left);
  y += 54;
  drawField(doc, copy.report.finding, translateFindingLabel(input.finding.label, reportLanguage), left, y, 260);
  drawField(doc, copy.report.confidence, formatPercent(input.finding.confidence), left + 280, y, 120);
  y += 54;
  drawField(doc, copy.report.risk, getRiskLabel(input.finding.risk, reportLanguage), left, y, 180);
  y += 64;

  if (input.imageUrl) {
    try {
      const imageDataUrl = await ensureDataUrl(input.imageUrl);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(left, y, 152, 152, 12, 12);
      doc.addImage(imageDataUrl, "JPEG", left + 8, y + 8, 136, 136, undefined, "FAST");
    } catch {
      // Skip image if it cannot be embedded.
    }
  }

  const textStartX = input.imageUrl ? left + 172 : left;
  const textWidth = input.imageUrl ? right - textStartX : right - left;
  y += 8;
  drawParagraph(doc, copy.report.explanation, input.finding.explanation, textStartX, y, textWidth);
  y += input.imageUrl ? 168 : 88;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(copy.report.nextSteps, left, y);
  y += 20;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  input.finding.nextSteps.forEach((step) => {
    const lines = doc.splitTextToSize(step, right - left - 18);
    doc.text("•", left, y);
    doc.text(lines, left + 14, y);
    y += lines.length * 14 + 8;
  });

  if (input.note?.trim()) {
    y += 8;
    drawParagraph(doc, copy.report.note, input.note.trim(), left, y, right - left);
    y += 68;
  }

  doc.setDrawColor(226, 232, 240);
  doc.line(left, 760, right, 760);
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(10);
  doc.text(copy.report.disclaimer, left, 780, { maxWidth: right - left });

  const safeName = input.fileName.replace(/\.[^/.]+$/, "").replace(/[^a-z0-9-_]+/gi, "-");
  doc.save(`tumect-report-${safeName}.pdf`);
}

function drawField(doc: jsPDF, label: string, value: string, x: number, y: number, width: number) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(label, x, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  const lines = doc.splitTextToSize(value, width);
  doc.text(lines, x, y + 18);
}

function drawParagraph(doc: jsPDF, label: string, value: string, x: number, y: number, width: number) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(label, x, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(51, 65, 85);
  const lines = doc.splitTextToSize(value, width);
  doc.text(lines, x, y + 18);
}

async function ensureDataUrl(imageUrl: string) {
  if (imageUrl.startsWith("data:")) {
    return imageUrl;
  }

  const response = await fetch(imageUrl);
  const blob = await response.blob();

  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not prepare image for export."));
    reader.readAsDataURL(blob);
  });
}
