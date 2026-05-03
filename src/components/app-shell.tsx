"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Microscope } from "lucide-react";

import { LanguageToggle } from "@/components/language-toggle";
import { useLanguage } from "@/components/language-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { navItems } from "@/lib/tumect-data";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { copy } = useLanguage();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-slate-200 bg-white px-4 py-5 dark:border-slate-800 dark:bg-slate-950 lg:block">
        <BrandBlock />
        <nav className="mt-8 space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white",
                  active && "bg-cyan-50 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-100",
                )}
              >
                <Icon className="size-4" />
                {getNavLabel(item.href, copy)}
              </Link>
            );
          })}
        </nav>
        <div className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-950 dark:text-white">{copy.nav.more}</p>
          <div className="mt-3 space-y-1">
            <ShellLink href="/model" label={copy.nav.performance} pathname={pathname} icon={Microscope} />
            <ShellLink href="/methodology" label={copy.nav.methodology} pathname={pathname} icon={BookOpen} />
          </div>
        </div>
        <div className="absolute bottom-5 left-4 right-4 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
          <Badge tone="teal">{copy.shell.bottomBadge}</Badge>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {copy.shell.bottomText}
          </p>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
          <div className="flex min-h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <div className="flex size-10 items-center justify-center rounded-md bg-slate-950 text-sm font-bold text-white dark:bg-white dark:text-slate-950">
                T
              </div>
              <div>
                <p className="text-sm font-semibold">Tumect</p>
                <p className="text-xs text-slate-500">{copy.shell.mobileSubtitle}</p>
              </div>
            </div>
            <div className="hidden lg:block">
              <p className="text-sm text-slate-500 dark:text-slate-400">{copy.shell.workspace}</p>
            </div>
            <div className="flex items-center gap-2">
              <LanguageToggle />
              <Button asChild variant="secondary" className="hidden sm:inline-flex">
                <Link href="/scan">{copy.shell.uploadButton}</Link>
              </Button>
              <ThemeToggle />
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2 dark:border-slate-900 lg:hidden">
            {navItems.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex min-w-fit items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300",
                    active && "bg-cyan-50 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-100",
                  )}
                >
                  <Icon className="size-4" />
                  {getNavLabel(item.href, copy)}
                </Link>
              );
            })}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

function BrandBlock() {
  const { copy } = useLanguage();

  return (
    <Link href="/" className="flex items-center gap-3">
      <div className="flex size-11 items-center justify-center rounded-md bg-slate-950 text-base font-bold text-white dark:bg-white dark:text-slate-950">
        T
      </div>
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-semibold tracking-normal">Tumect</h1>
          <Badge tone="cyan">{copy.shell.pwa}</Badge>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{copy.shell.brandTag}</p>
      </div>
    </Link>
  );
}

function getNavLabel(href: string, copy: ReturnType<typeof useLanguage>["copy"]) {
  switch (href) {
    case "/":
      return copy.nav.home;
    case "/scan":
      return copy.nav.scan;
    case "/history":
      return copy.nav.history;
    case "/about":
      return copy.nav.about;
    default:
      return href;
  }
}

function ShellLink({
  href,
  label,
  pathname,
  icon: Icon,
}: {
  href: string;
  label: string;
  pathname: string;
  icon: typeof BookOpen;
}) {
  const active = pathname === href;

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white",
        active && "bg-cyan-50 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-100",
      )}
    >
      <Icon className="size-4" />
      {label}
    </Link>
  );
}
