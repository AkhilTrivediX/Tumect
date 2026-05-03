"use client";

import { FileImage, FolderOpen, HeartPulse, ScanLine, ShieldAlert, Sparkles } from "lucide-react";
import Link from "next/link";

import { useLanguage } from "@/components/language-provider";
import { HistoryInsights } from "@/components/history-insights";
import { HistorySummary } from "@/components/history-summary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AppLanguage, getBodyPartLabel, getBodyPartShortNote } from "@/lib/i18n";
import { BodyPartId } from "@/lib/tumect-data";

const quickHelpIcons = [ScanLine, Sparkles, HeartPulse] as const;

export function HomePageContent() {
  const { copy, language } = useLanguage();
  const bodyActions = getBodyActions(language);

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="cyan">{copy.home.badgePrimary}</Badge>
              <Badge tone="teal">{copy.home.badgeSecondary}</Badge>
            </div>
            <div className="mt-5 max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-normal text-slate-950 dark:text-white sm:text-4xl">
                {copy.home.title}
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">{copy.home.description}</p>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild>
                <Link href="/scan">
                  <ScanLine className="size-4" />
                  {copy.common.startScan}
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/history">
                  <FolderOpen className="size-4" />
                  {copy.common.openHistory}
                </Link>
              </Button>
            </div>
          </div>
          <div className="border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900 lg:border-l lg:border-t-0 lg:p-6">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {bodyActions.map((item) => (
                  <FriendlyTile
                    key={item.title}
                    title={item.title}
                    note={item.note}
                    position={item.position}
                    href={item.href}
                  />
                ))}
                <QuickHistoryTile />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>{copy.home.gettingStartedTitle}</CardTitle>
            <CardDescription>{copy.home.gettingStartedDescription}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <InfoList title={copy.home.acceptedScansTitle} icon={FileImage} items={copy.home.uploadNotes} />
            <InfoList title={copy.home.actionsTitle} icon={ScanLine} items={copy.home.useCases} />
          </CardContent>
        </Card>

        <HistorySummary />
      </section>

      <HistoryInsights />

      <section className="grid gap-4 md:grid-cols-3">
        {copy.home.quickHelp.map((item, index) => {
          const Icon = quickHelpIcons[index] ?? ScanLine;
          return (
            <Card key={item.title}>
              <CardHeader>
                <Icon className="size-5 text-cyan-700 dark:text-cyan-300" />
                <CardTitle>{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{item.text}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-950 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100">
        <div className="flex gap-3">
          <ShieldAlert className="mt-1 size-5 shrink-0" />
          <p className="text-sm leading-6">{copy.home.safety}</p>
        </div>
      </section>
    </div>
  );
}

function FriendlyTile({
  title,
  note,
  position,
  href,
}: {
  title: string;
  note: string;
  position: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="overflow-hidden rounded-lg border border-slate-200 bg-white transition hover:border-cyan-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-cyan-700"
    >
      <div
        className="aspect-square bg-cover bg-no-repeat"
        style={{
          backgroundImage: "url('/images/wellness/home-collage.png')",
          backgroundSize: "300% 200%",
          backgroundPosition: position,
        }}
      />
      <div className="px-3 py-3">
        <p className="text-sm font-medium text-slate-950 dark:text-white">{title}</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{note}</p>
      </div>
    </Link>
  );
}

function QuickHistoryTile() {
  const { copy } = useLanguage();

  return (
    <Link
      href="/history"
      className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-3 transition hover:border-cyan-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-cyan-700"
    >
      <div className="flex aspect-square items-center justify-center rounded-md bg-slate-100 text-cyan-700 dark:bg-slate-900 dark:text-cyan-300">
        <FolderOpen className="size-8" />
      </div>
      <div className="mt-3">
        <p className="text-sm font-medium text-slate-950 dark:text-white">{copy.home.historyTile.title}</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{copy.home.historyTile.note}</p>
      </div>
    </Link>
  );
}

function InfoList({
  title,
  items,
  icon: Icon,
}: {
  title: string;
  items: readonly string[];
  icon: typeof FileImage;
}) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <Icon className="size-4 text-cyan-700 dark:text-cyan-300" />
        <p className="font-medium text-slate-950 dark:text-white">{title}</p>
      </div>
      <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
        {items.map((item) => (
          <li key={item} className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function getBodyActions(language: AppLanguage) {
  const positions: Record<BodyPartId, string> = {
    brain: "0% 0%",
    liver: "50% 0%",
    lung: "100% 0%",
    kidney: "0% 100%",
    bone: "50% 100%",
  };

  return (Object.keys(positions) as BodyPartId[]).map((id) => ({
    title: getBodyPartLabel(id, language),
    note: getBodyPartShortNote(id, language),
    href: `/scan?body=${id}`,
    position: positions[id],
  }));
}
