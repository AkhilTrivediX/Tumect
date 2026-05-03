"use client";

import * as ort from "onnxruntime-web";

import { BodyPartId, ScanFinding } from "@/lib/tumect-data";

type ModelConfig = {
  modelUrl: string;
  classes: string[];
  mean: number[];
  std: number[];
  imageSize: number;
  resolveFinding: (label: string, confidence: number) => ScanFinding;
};

const modelConfigs: Partial<Record<BodyPartId, ModelConfig>> = {
  brain: {
    modelUrl: "/models/brain_mri/tumect-brain-mri-v2.onnx",
    classes: ["glioma", "meningioma", "pituitary"],
    mean: [0.485, 0.456, 0.406],
    std: [0.229, 0.224, 0.225],
    imageSize: 224,
    resolveFinding: (label, confidence) => ({
      label: label === "pituitary" ? "pituitary tumor" : label,
      confidence,
      risk: label === "glioma" ? "High" : "Moderate",
      explanation: getBrainExplanation(label, confidence),
      nextSteps: [
        "Review this AI result with a qualified radiologist.",
        "Compare with clinical symptoms and previous scans before drawing conclusions.",
        "Use this output as project decision support, not as a medical diagnosis.",
      ],
    }),
  },
  bone: {
    modelUrl: "/models/bone_xray/tumect-bone-xray.onnx",
    classes: ["benign_tumor", "malignant_tumor", "normal"],
    mean: [0.485, 0.456, 0.406],
    std: [0.229, 0.224, 0.225],
    imageSize: 224,
    resolveFinding: (label, confidence) => ({
      label:
        label === "benign_tumor"
          ? "benign bone tumor"
          : label === "malignant_tumor"
            ? "malignant bone tumor"
            : "normal bone scan",
      confidence,
      risk: label === "malignant_tumor" ? "High" : label === "benign_tumor" ? "Moderate" : "Low",
      explanation: getBoneExplanation(label, confidence),
      nextSteps:
        label === "normal"
          ? [
              "Store the result in history for project testing.",
              "Review with a radiologist if pain, swelling, or symptoms are present.",
              "Use this result as educational decision support only.",
            ]
          : [
              "Consult an orthopedic oncologist or radiologist for confirmation.",
              "Compare with imaging history and clinical findings.",
              "Treat this output as an AI indication, not a diagnosis.",
      ],
    }),
  },
  liver: {
    modelUrl: "/models/liver_ct/tumect-liver-ct.onnx",
    classes: ["no_tumor", "tumor"],
    mean: [0.485, 0.456, 0.406],
    std: [0.229, 0.224, 0.225],
    imageSize: 224,
    resolveFinding: (label, confidence) => ({
      label: label === "tumor" ? "liver tumor pattern" : "no clear liver tumor pattern",
      confidence,
      risk: label === "tumor" ? "High" : "Low",
      explanation: getLiverExplanation(label, confidence),
      nextSteps:
        label === "tumor"
          ? [
              "Review the result with a radiologist and compare it with the original CT or MRI series.",
              "Use follow-up imaging and clinical findings before any conclusion.",
              "Treat this output as AI decision support, not as a diagnosis.",
            ]
          : [
              "Store the result in history for testing and report screenshots.",
              "Review with a specialist if symptoms, lab findings, or prior lesions are present.",
              "Use this output only as educational support.",
            ],
    }),
  },
  lung: {
    modelUrl: "/models/lung_ct/tumect-lung-ct.onnx",
    classes: ["no_tumor", "nodule_or_tumor"],
    mean: [0.485, 0.456, 0.406],
    std: [0.229, 0.224, 0.225],
    imageSize: 224,
    resolveFinding: (label, confidence) => ({
      label: label === "nodule_or_tumor" ? "lung nodule or tumor pattern" : "no clear lung mass pattern",
      confidence,
      risk: label === "nodule_or_tumor" ? "High" : "Low",
      explanation: getLungExplanation(label, confidence),
      nextSteps:
        label === "nodule_or_tumor"
          ? [
              "Review the flagged slice together with the full CT study and a radiologist's opinion.",
              "Compare against prior chest imaging and current symptoms.",
              "Use this as a screening-style AI output, not a diagnosis.",
            ]
          : [
              "Save the result for testing evidence if needed.",
              "Continue clinical review if cough, weight loss, or suspicious history is present.",
              "Use this output only as educational support.",
            ],
    }),
  },
  kidney: {
    modelUrl: "/models/kidney_ct/tumect-kidney-ct-v2.onnx",
    classes: ["no_tumor", "tumor"],
    mean: [0.485, 0.456, 0.406],
    std: [0.229, 0.224, 0.225],
    imageSize: 224,
    resolveFinding: (label, confidence) => ({
      label: label === "tumor" ? "kidney tumor pattern" : "no clear kidney tumor pattern",
      confidence,
      risk: label === "tumor" ? "High" : "Low",
      explanation: getKidneyExplanation(label, confidence),
      nextSteps:
        label === "tumor"
          ? [
              "Review the flagged kidney slice with a radiologist and compare it with the full CT study.",
              "Use clinical findings and any prior abdominal imaging before any conclusion.",
              "Treat this as AI decision support, not as a diagnosis.",
            ]
          : [
              "Save the result in history for project testing.",
              "Continue medical review if symptoms or prior renal findings are present.",
              "Use this result only as educational support.",
            ],
    }),
  },
};

const sessionCache = new Map<string, Promise<ort.InferenceSession>>();

export async function runOnnxInference(file: File, bodyPart: BodyPartId): Promise<ScanFinding> {
  const config = modelConfigs[bodyPart];
  if (!config) {
    throw new Error(`No ONNX model configured for ${bodyPart}.`);
  }

  const [session, tensor] = await Promise.all([loadSession(config.modelUrl), imageToTensor(file, config)]);
  const inputName = session.inputNames[0] ?? "image";
  const output = await session.run({ [inputName]: tensor });
  const outputName = session.outputNames[0] ?? Object.keys(output)[0];
  const logits = Array.from(output[outputName].data as Float32Array);
  const scores = softmax(logits);
  const bestIndex = scores.reduce((best, value, index) => (value > scores[best] ? index : best), 0);
  const label = config.classes[bestIndex] ?? config.classes[0];

  return config.resolveFinding(label, scores[bestIndex] ?? 0);
}

function loadSession(modelUrl: string) {
  const cached = sessionCache.get(modelUrl);
  if (cached) {
    return cached;
  }

  ort.env.wasm.wasmPaths = "/ort/";
  ort.env.wasm.numThreads = 1;
  const session = ort.InferenceSession.create(modelUrl, {
    executionProviders: ["wasm"],
    graphOptimizationLevel: "all",
  });
  sessionCache.set(modelUrl, session);
  return session;
}

function imageToTensor(file: File, config: ModelConfig): Promise<ort.Tensor> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const image = new Image();

    reader.onload = () => {
      image.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = config.imageSize;
        canvas.height = config.imageSize;
        const context = canvas.getContext("2d", { willReadFrequently: true });

        if (!context) {
          reject(new Error("Could not prepare the image for the model."));
          return;
        }

        context.drawImage(image, 0, 0, config.imageSize, config.imageSize);
        const pixels = context.getImageData(0, 0, config.imageSize, config.imageSize).data;
        const planeSize = config.imageSize * config.imageSize;
        const input = new Float32Array(3 * planeSize);

        for (let i = 0; i < planeSize; i += 1) {
          const pixelOffset = i * 4;
          input[i] = pixels[pixelOffset] / 255;
          input[planeSize + i] = pixels[pixelOffset + 1] / 255;
          input[planeSize * 2 + i] = pixels[pixelOffset + 2] / 255;
        }

        for (let channel = 0; channel < 3; channel += 1) {
          const offset = channel * planeSize;
          for (let i = 0; i < planeSize; i += 1) {
            input[offset + i] = (input[offset + i] - config.mean[channel]) / config.std[channel];
          }
        }

        resolve(new ort.Tensor("float32", input, [1, 3, config.imageSize, config.imageSize]));
      };

      image.onerror = () => reject(new Error("Unsupported or damaged image file."));
      image.src = String(reader.result);
    };

    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

function softmax(values: number[]) {
  const max = Math.max(...values);
  const exps = values.map((value) => Math.exp(value - max));
  const sum = exps.reduce((total, value) => total + value, 0);
  return exps.map((value) => value / sum);
}

function getBrainExplanation(label: string, confidence: number) {
  const percent = Math.round(confidence * 100);

  if (label === "glioma") {
    return `The trained Tumect Brain MRI v2 model found the closest match to glioma with ${percent}% confidence.`;
  }

  if (label === "meningioma") {
    return `The trained Tumect Brain MRI v2 model found the closest match to meningioma with ${percent}% confidence.`;
  }

  return `The trained Tumect Brain MRI v2 model found the closest match to pituitary tumor with ${percent}% confidence.`;
}

function getBoneExplanation(label: string, confidence: number) {
  const percent = Math.round(confidence * 100);

  if (label === "malignant_tumor") {
    return `The trained Tumect Bone X-ray model found the strongest match to malignant bone tumor with ${percent}% confidence.`;
  }

  if (label === "benign_tumor") {
    return `The trained Tumect Bone X-ray model found the strongest match to benign bone tumor with ${percent}% confidence.`;
  }

  return `The trained Tumect Bone X-ray model found the closest match to normal bone scan with ${percent}% confidence.`;
}

function getLiverExplanation(label: string, confidence: number) {
  const percent = Math.round(confidence * 100);

  if (label === "tumor") {
    return `The trained Tumect Liver CT model found the strongest match to a tumor-containing liver slice with ${percent}% confidence.`;
  }

  return `The trained Tumect Liver CT model found the closest match to a non-tumor liver slice with ${percent}% confidence.`;
}

function getLungExplanation(label: string, confidence: number) {
  const percent = Math.round(confidence * 100);

  if (label === "nodule_or_tumor") {
    return `The trained Tumect Lung CT model found the strongest match to a nodule or tumor-containing slice with ${percent}% confidence.`;
  }

  return `The trained Tumect Lung CT model found the closest match to a non-tumor chest slice with ${percent}% confidence.`;
}

function getKidneyExplanation(label: string, confidence: number) {
  const percent = Math.round(confidence * 100);

  if (label === "tumor") {
    return `The improved Tumect Kidney CT v2 model found the strongest match to a tumor-containing kidney slice with ${percent}% confidence.`;
  }

  return `The improved Tumect Kidney CT v2 model found the closest match to a non-tumor kidney slice with ${percent}% confidence.`;
}
