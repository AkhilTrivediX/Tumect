import { Database, Gauge, Microscope, Timer } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { confusionMatrix, improvementRows, modelMetrics } from "@/lib/tumect-data";
import { formatPercent } from "@/lib/utils";

export const metadata = {
  title: "Model",
};

const metricCards = [
  { label: "Accuracy", value: formatPercent(modelMetrics.finalAccuracy), icon: Gauge },
  { label: "Precision", value: formatPercent(modelMetrics.precision), icon: Microscope },
  { label: "Recall", value: formatPercent(modelMetrics.recall), icon: Database },
  { label: "Latency", value: modelMetrics.latency, icon: Timer },
];

export default function ModelPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-normal text-slate-950 dark:text-white">Model performance</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          Brain MRI remains the headline model path, with additional connected ONNX models now handling liver CT,
          lung CT, and bone X-ray inside the same web interface.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardDescription>{metric.label}</CardDescription>
                  <Icon className="size-4 text-cyan-600 dark:text-cyan-300" />
                </div>
                <CardTitle className="text-2xl">{metric.value}</CardTitle>
              </CardHeader>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>{modelMetrics.version}</CardTitle>
              <Badge tone="teal">Brain MRI</Badge>
            </div>
            <CardDescription>Training stages planned for the final report improvement table.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="py-3 pr-4 font-medium">Stage</th>
                    <th className="py-3 pr-4 font-medium">Goal</th>
                    <th className="py-3 pr-4 font-medium">Accuracy</th>
                    <th className="py-3 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {improvementRows.map((row) => (
                    <tr key={row.stage} className="border-b border-slate-100 last:border-0 dark:border-slate-900">
                      <td className="py-4 pr-4 font-medium">{row.stage}</td>
                      <td className="py-4 pr-4 text-slate-600 dark:text-slate-300">{row.goal}</td>
                      <td className="py-4 pr-4 font-semibold text-cyan-700 dark:text-cyan-300">{row.accuracy}</td>
                      <td className="py-4 text-slate-600 dark:text-slate-300">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Confusion matrix</CardTitle>
            <CardDescription>Rows are actual classes and columns are predicted classes.</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className="grid gap-1 text-center text-xs"
              style={{ gridTemplateColumns: `110px repeat(${modelMetrics.classes.length}, minmax(46px, 1fr))` }}
            >
              <span />
              {modelMetrics.classes.map((label) => (
                <span key={label} className="truncate rounded-md bg-slate-100 px-2 py-2 font-medium dark:bg-slate-900">
                  {label}
                </span>
              ))}
              {confusionMatrix.map((row, rowIndex) => (
                <MatrixRow key={modelMetrics.classes[rowIndex]} label={modelMetrics.classes[rowIndex]} row={row} />
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Dataset and deployment notes</CardTitle>
          <CardDescription>Kept concise so the content can be expanded later in the report.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <InfoBox title="Dataset" text="Brain MRI images grouped into glioma, meningioma, and pituitary tumor classes for the current exported model." />
          <InfoBox title="Preprocessing" text="Resize to 224 x 224, normalize pixels, apply augmentation, and keep a held-out test split." />
          <InfoBox title="Deployment" text="Brain, liver, lung, and bone models are loaded directly in the browser through ONNX Runtime Web." />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Connected categories</CardTitle>
          <CardDescription>Current model connection status inside the web app.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <InfoBox title="Brain MRI" text="Real trained ONNX model connected in the browser. Current classes: glioma, meningioma, pituitary tumor." />
          <InfoBox title="Liver CT" text="Real trained ONNX model connected in the browser. Current classes: tumor and no_tumor." />
          <InfoBox title="Lung CT" text="Real trained ONNX model connected in the browser. Current classes: nodule_or_tumor and no_tumor." />
          <InfoBox title="Bone X-ray" text="Real trained ONNX model connected in the browser. Current classes: benign tumor, malignant tumor, normal." />
          <InfoBox title="Kidney CT" text="Real trained ONNX model connected in the browser. Current classes: no_tumor and tumor, improved with KiTS19 ROI cropping." />
        </CardContent>
      </Card>
    </div>
  );
}

function MatrixRow({ label, row }: { label: string; row: number[] }) {
  const max = Math.max(...row);

  return (
    <>
      <span className="truncate rounded-md bg-slate-100 px-2 py-3 text-left font-medium dark:bg-slate-900">{label}</span>
      {row.map((value, index) => (
        <span
          key={`${label}-${index}`}
          className="rounded-md px-2 py-3 font-semibold text-slate-950 dark:text-white"
          style={{
            backgroundColor: `rgba(8, 145, 178, ${0.12 + (value / max) * 0.35})`,
          }}
        >
          {value}
        </span>
      ))}
    </>
  );
}

function InfoBox({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
      <p className="font-medium">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{text}</p>
    </div>
  );
}
