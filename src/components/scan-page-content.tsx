"use client";

import { use } from "react";

import { useLanguage } from "@/components/language-provider";
import { ScanWorkspace } from "@/components/scan-workspace";
import { BodyPartId } from "@/lib/tumect-data";

export function ScanPageContent({
  searchParams,
}: {
  searchParams: Promise<{ body?: string }>;
}) {
  const params = use(searchParams);
  const { copy } = useLanguage();
  const body = params.body;
  const allowed: BodyPartId[] = ["brain", "liver", "lung", "kidney", "bone"];
  const initialBodyPart = allowed.includes(body as BodyPartId) ? (body as BodyPartId) : "brain";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-normal text-slate-950 dark:text-white">{copy.scan.pageTitle}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          {copy.scan.pageDescription}
        </p>
      </div>
      <ScanWorkspace initialBodyPart={initialBodyPart} />
    </div>
  );
}
