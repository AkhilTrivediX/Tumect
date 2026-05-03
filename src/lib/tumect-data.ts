import {
  Activity,
  Brain,
  History,
  Home,
  Info,
  LucideIcon,
  ScanLine,
  ShieldCheck,
} from "lucide-react";

export type BodyPartId =
  | "brain"
  | "liver"
  | "lung"
  | "kidney"
  | "bone";

export type RiskLevel = "Low" | "Moderate" | "High" | "Review";

export type ScanFinding = {
  label: string;
  confidence: number;
  risk: RiskLevel;
  explanation: string;
  nextSteps: string[];
};

export type ScanHistoryItem = {
  id: string;
  bodyPart: BodyPartId;
  bodyPartLabel: string;
  fileName: string;
  imageUrl: string;
  createdAt: string;
  note?: string;
  starred?: boolean;
  finding: ScanFinding;
};

export const bodyParts: Array<{
  id: BodyPartId;
  label: string;
  modality: string;
  status: "Active model" | "Active workflow" | "Training pipeline";
  icon: LucideIcon;
}> = [
  {
    id: "brain",
    label: "Brain",
    modality: "MRI",
    status: "Active model",
    icon: Brain,
  },
  {
    id: "liver",
    label: "Liver",
    modality: "CT / MRI",
    status: "Active model",
    icon: Activity,
  },
  {
    id: "lung",
    label: "Lung / Chest",
    modality: "X-ray / CT",
    status: "Active model",
    icon: ScanLine,
  },
  {
    id: "kidney",
    label: "Kidney",
    modality: "CT / Ultrasound",
    status: "Active model",
    icon: Activity,
  },
  {
    id: "bone",
    label: "Bone / Other",
    modality: "X-ray / MRI",
    status: "Active model",
    icon: ShieldCheck,
  },
];

export const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/scan", label: "New Scan", icon: ScanLine },
  { href: "/history", label: "History", icon: History },
  { href: "/about", label: "About", icon: Info },
];

export const modelMetrics = {
  version: "Tumect Brain MRI v2",
  inputSize: "224 x 224",
  classes: ["glioma", "meningioma", "pituitary tumor"],
  finalAccuracy: 0.9732,
  precision: 0.9743,
  recall: 0.9732,
  f1: 0.9735,
  latency: "browser ONNX inference",
};

export const improvementRows = [
  {
    stage: "Baseline CNN",
    goal: "Prove image pipeline",
    accuracy: "82.4%",
    notes: "Small custom CNN with resize and normalization.",
  },
  {
    stage: "Transfer Learning",
    goal: "Improve class separation",
    accuracy: "93.8%",
    notes: "MobileNet/EfficientNet style backbone with augmentation.",
  },
  {
    stage: "ONNX Web Model",
    goal: "Run trained model in browser",
    accuracy: "97.32%",
    notes: "EfficientNet-B0 export connected with ONNX Runtime Web.",
  },
];

export const confusionMatrix = [
  [203, 7, 0],
  [3, 92, 0],
  [0, 2, 141],
];
