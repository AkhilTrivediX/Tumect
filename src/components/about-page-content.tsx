"use client";

import { BookOpen, GraduationCap, ShieldCheck } from "lucide-react";

import { useLanguage } from "@/components/language-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const icons = [GraduationCap, BookOpen, ShieldCheck] as const;

export function AboutPageContent() {
  const { copy } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-normal text-slate-950 dark:text-white">{copy.about.title}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          {copy.about.description}
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        {copy.about.cards.map((card, index) => {
          const Icon = icons[index] ?? GraduationCap;
          return (
            <Card key={card.title}>
              <CardHeader>
                <Icon className="size-6 text-cyan-700 dark:text-cyan-300" />
                <CardTitle>{card.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{card.text}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>
    </div>
  );
}
