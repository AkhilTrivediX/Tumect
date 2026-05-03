import { ArrowRight, Code2, Database, FileCheck2, Workflow } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Methodology",
};

const workflow = [
  "Collect brain MRI dataset",
  "Clean and split images",
  "Train baseline CNN",
  "Improve with transfer learning",
  "Add liver, lung, and bone models",
  "Export lightweight models",
  "Integrate with Next.js app",
  "Test UI, model, and PWA",
];

const modules = [
  {
    title: "Frontend",
    text: "Next.js app with dashboard, scan upload, result card, history, model metrics, and responsive theme toggling UI.",
    icon: Code2,
  },
  {
    title: "AI pipeline",
    text: "Separate body-part pipelines using preprocessing, augmentation, transfer learning, CT slice generation, and model evaluation.",
    icon: Workflow,
  },
  {
    title: "Data layer",
    text: "Local browser history for saved demo results, designed to be replaceable with a database later.",
    icon: Database,
  },
  {
    title: "Report support",
    text: "Progress notes and experiment logs are maintained separately so the final report can be written in university format.",
    icon: FileCheck2,
  },
];

export default function MethodologyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-normal text-slate-950 dark:text-white">Methodology</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          Tumect is developed as a practical computer-aided scan analysis prototype with a clear separation between
          user interface, model pipeline, and reporting evidence.
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {modules.map((module) => {
          const Icon = module.icon;
          return (
            <Card key={module.title}>
              <CardHeader>
                <Icon className="size-6 text-cyan-700 dark:text-cyan-300" />
                <CardTitle>{module.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{module.text}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Development workflow</CardTitle>
            <Badge tone="cyan">Student project timeline</Badge>
          </div>
          <CardDescription>Useful for Chapter 3 and Chapter 4 diagrams in the final report.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {workflow.map((step, index) => (
              <div key={step} className="flex items-center gap-3">
                <div className="flex min-h-16 min-w-40 flex-1 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium dark:border-slate-800 dark:bg-slate-950 lg:flex-none">
                  {step}
                </div>
                {index < workflow.length - 1 && <ArrowRight className="hidden size-4 shrink-0 text-slate-400 lg:block" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Testing coverage</CardTitle>
          <CardDescription>Acceptance points planned for the final project demonstration.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-3">
            <TestBox title="Functional testing" text="Upload, validate image format, run scan, show result, save history, and clear history." />
            <TestBox title="Model testing" text="Train/test split, precision, recall, F1-score, confusion matrix, and confidence threshold review." />
            <TestBox title="UI testing" text="Desktop, tablet, mobile layout, light/dark theme, and installable PWA behavior." />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TestBox({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
      <p className="font-medium">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{text}</p>
    </div>
  );
}
