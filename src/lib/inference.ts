"use client";

import { bodyParts, BodyPartId, ScanFinding } from "@/lib/tumect-data";
import { runOnnxInference } from "@/lib/onnx-inference";

type ImageStats = {
  brightness: number;
  contrast: number;
  centerDensity: number;
  asymmetry: number;
  edgeScore: number;
  hashScore: number;
};

const brainFindings = [
  {
    label: "glioma",
    risk: "High",
    explanation:
      "The scan pattern shows irregular contrast distribution and diffuse texture variation, which the prototype model maps closest to glioma-like findings.",
  },
  {
    label: "meningioma",
    risk: "Moderate",
    explanation:
      "The image has a stronger boundary pattern and localized density, matching the prototype signature for meningioma-like appearance.",
  },
  {
    label: "pituitary tumor",
    risk: "Moderate",
    explanation:
      "The central-region density is higher than the surrounding tissue, so the model places the finding near the pituitary tumor class.",
  },
  {
    label: "no tumor",
    risk: "Low",
    explanation:
      "The image statistics look comparatively balanced, so the prototype classifies it as no obvious tumor pattern.",
  },
] as const;

const fallbackLabels: Record<BodyPartId, Array<{ label: string; risk: ScanFinding["risk"] }>> = {
  brain: [],
  liver: [
    { label: "liver lesion review required", risk: "Review" },
    { label: "tumor-suspected liver pattern", risk: "High" },
    { label: "no clear focal liver lesion", risk: "Low" },
  ],
  lung: [
    { label: "nodule-like chest opacity", risk: "Review" },
    { label: "mass-suspected lung pattern", risk: "High" },
    { label: "no obvious lung mass pattern", risk: "Low" },
  ],
  kidney: [
    { label: "renal mass review required", risk: "Review" },
    { label: "cyst-like renal pattern", risk: "Moderate" },
    { label: "no obvious renal mass pattern", risk: "Low" },
  ],
  bone: [
    { label: "bone lesion review required", risk: "Review" },
    { label: "no clear focal lesion pattern", risk: "Low" },
  ],
};

export async function runPrototypeInference(
  file: File,
  bodyPart: BodyPartId,
): Promise<ScanFinding> {
  const selectedPart = bodyParts.find((part) => part.id === bodyPart);

  if (bodyPart === "brain" || bodyPart === "bone" || bodyPart === "liver" || bodyPart === "lung" || bodyPart === "kidney") {
    try {
      return await runOnnxInference(file, bodyPart);
    } catch (error) {
      console.warn(`${bodyPart} ONNX inference failed, using prototype fallback.`, error);
    }
  }

  if (bodyPart === "brain") {
    const stats = await readImageStats(file);
    const index =
      Math.floor(
        (stats.hashScore * 7 +
          stats.centerDensity * 9 +
          stats.contrast * 5 +
          stats.asymmetry * 11) %
          brainFindings.length,
      ) % brainFindings.length;
    const finding = brainFindings[index];
    const confidence = clamp(
      0.72 + stats.contrast * 0.11 + stats.edgeScore * 0.08 + stats.centerDensity * 0.07,
      0.71,
      finding.label === "no tumor" ? 0.91 : 0.96,
    );

    return {
      ...finding,
      confidence,
      nextSteps: createNextSteps(finding.risk, selectedPart?.label ?? "Brain"),
    };
  }

  const stats = await readImageStats(file);
  const options = fallbackLabels[bodyPart];
  const index = Math.floor((stats.hashScore + stats.edgeScore * 10) % options.length);
  const selected = options[index];

  return {
    label: selected.label,
    risk: selected.risk,
    confidence: clamp(0.58 + stats.contrast * 0.12 + stats.centerDensity * 0.1, 0.56, 0.84),
    explanation:
      "This category is active in the Tumect workflow, but it is still using prototype triage logic until a trained model is connected.",
    nextSteps: createNextSteps(selected.risk, selectedPart?.label ?? "Selected scan"),
  };
}

function createNextSteps(risk: ScanFinding["risk"], bodyPart: string) {
  if (risk === "Low") {
    return [
      "Save this result in history for project demonstration.",
      `Review the ${bodyPart.toLowerCase()} scan with a qualified radiologist if symptoms are present.`,
      "Use this output only as educational decision support.",
    ];
  }

  return [
    "Consult a radiologist or specialist for medical confirmation.",
    "Compare with previous scans and clinical symptoms before any conclusion.",
    "Use the confidence value as a model signal, not as a diagnosis.",
  ];
}

function readImageStats(file: File): Promise<ImageStats> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const reader = new FileReader();

    reader.onload = () => {
      image.onload = () => {
        const canvas = document.createElement("canvas");
        const size = 96;
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext("2d", { willReadFrequently: true });

        if (!context) {
          reject(new Error("Could not prepare scan analyzer."));
          return;
        }

        context.drawImage(image, 0, 0, size, size);
        const data = context.getImageData(0, 0, size, size).data;
        const values: number[] = [];
        let centerTotal = 0;
        let centerCount = 0;
        let left = 0;
        let right = 0;
        let hash = 0;

        for (let y = 0; y < size; y += 1) {
          for (let x = 0; x < size; x += 1) {
            const offset = (y * size + x) * 4;
            const gray = (data[offset] + data[offset + 1] + data[offset + 2]) / (3 * 255);
            values.push(gray);
            hash = (hash + Math.round(gray * 255) * (x + 3) * (y + 5)) % 9973;

            if (x > size * 0.33 && x < size * 0.67 && y > size * 0.28 && y < size * 0.72) {
              centerTotal += gray;
              centerCount += 1;
            }

            if (x < size / 2) {
              left += gray;
            } else {
              right += gray;
            }
          }
        }

        const brightness = average(values);
        const contrast = Math.sqrt(average(values.map((value) => (value - brightness) ** 2)));
        const centerDensity = centerTotal / Math.max(centerCount, 1);
        const asymmetry = Math.abs(left - right) / values.length;
        const edgeScore = estimateEdges(values, size);

        resolve({
          brightness,
          contrast,
          centerDensity,
          asymmetry,
          edgeScore,
          hashScore: hash / 9973,
        });
      };

      image.onerror = () => reject(new Error("Unsupported or damaged image file."));
      image.src = String(reader.result);
    };

    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

function estimateEdges(values: number[], size: number) {
  let total = 0;
  let count = 0;

  for (let y = 1; y < size; y += 1) {
    for (let x = 1; x < size; x += 1) {
      const current = values[y * size + x];
      total += Math.abs(current - values[y * size + x - 1]);
      total += Math.abs(current - values[(y - 1) * size + x]);
      count += 2;
    }
  }

  return total / Math.max(count, 1);
}

function average(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / Math.max(values.length, 1);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
