"use client";

import { Languages } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { AppLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const languages: AppLanguage[] = ["en", "hi"];

export function LanguageToggle() {
  const { language, setLanguage, copy } = useLanguage();

  return (
    <div className="hidden items-center gap-1 rounded-md border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-950 sm:flex">
      <div className="flex items-center gap-1 px-2 text-slate-500 dark:text-slate-400">
        <Languages className="size-4" />
        <span className="text-xs font-medium">{copy.languageLabel}</span>
      </div>
      {languages.map((value) => (
        <Button
          key={value}
          type="button"
          size="sm"
          variant={language === value ? "secondary" : "ghost"}
          className={cn("h-8 rounded-sm px-3", language !== value && "text-slate-500")}
          onClick={() => setLanguage(value)}
        >
          {copy.languageNames[value]}
        </Button>
      ))}
    </div>
  );
}
