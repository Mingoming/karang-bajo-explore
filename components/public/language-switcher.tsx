"use client";

import styles from "./explore.module.css";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { useEffect, useState } from "react";

import {
  getEquivalentPublicRoute,
  matchPublicDetail,
  getPublicRoute,
} from "@/config/public-routes";
import type { PublicDictionary } from "@/lib/i18n/dictionaries";
import type { PublicLocale } from "@/lib/i18n/locale";

import { publicFonts } from "./public-fonts";

type SwitcherProps = Readonly<{
  locale: PublicLocale;
  dictionary: PublicDictionary;
  onNavigate?: () => void;
}>;

export function LanguageSwitcher(props: SwitcherProps) {
  const pathname = usePathname();
  // Reset availability when the shared layout navigates to another slug.
  return <SwitcherLinks key={pathname} pathname={pathname} {...props} />;
}

function SwitcherLinks({
  pathname,
  locale,
  dictionary,
  onNavigate,
}: SwitcherProps & { pathname: string }) {
  const equivalent = getEquivalentPublicRoute(pathname, locale);
  const detail = locale === "id" ? matchPublicDetail(pathname, locale) : null;
  const collection = detail && getPublicRoute(detail.key, "en");
  const [checking, setChecking] = useState(false);
  if (!equivalent) return null;

  const targetLocale: PublicLocale = locale === "id" ? "en" : "id";
  const currentLabel = dictionary.languageSwitcher[locale];
  const targetLabel = dictionary.languageSwitcher[targetLocale];
  return (
    <nav aria-label={dictionary.languageSwitcher.label} className="shrink-0">
      <ul
        className={cn(
          styles.languages,
          // Keep ID left and EN right on both sites.
          locale === "en" && "flex-row-reverse",
        )}
      >
        <li>
          <span
            aria-current="page"
            aria-label={currentLabel}
            title={`${currentLabel} (${dictionary.languageSwitcher.current})`}
          >
            {locale.toUpperCase()}
          </span>
        </li>
        <li>
          {detail && collection ? (
            <Dialog open={checking} onOpenChange={setChecking}>
              <DialogTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={targetLabel}
                  title={targetLabel}
                  lang="en"
                >
                  {targetLocale.toUpperCase()}
                </Button>
              </DialogTrigger>
              {checking && (
                <EnglishDetailDialog
                  pathname={pathname}
                  equivalent={equivalent}
                  collection={collection}
                  label={dictionary.navigation[detail.key]}
                  copy={dictionary.languageSwitcher}
                  onNavigate={onNavigate}
                />
              )}
            </Dialog>
          ) : (
            <Button asChild variant="ghost" size="icon">
              <a
                href={equivalent}
                hrefLang={targetLocale}
                lang={targetLocale}
                aria-label={targetLabel}
                title={targetLabel}
                onClick={onNavigate}
              >
                {targetLocale.toUpperCase()}
              </a>
            </Button>
          )}
        </li>
      </ul>
    </nav>
  );
}

function EnglishDetailDialog({
  pathname,
  equivalent,
  collection,
  label,
  copy,
  onNavigate,
}: {
  pathname: string;
  equivalent: string;
  collection: string;
  label: string;
  copy: PublicDictionary["languageSwitcher"];
  onNavigate?: () => void;
}) {
  const [status, setStatus] = useState<"checking" | "missing" | "failed">(
    "checking",
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    let active = true;
    async function check() {
      try {
        const response = await fetch(
          `/api/english-detail?path=${encodeURIComponent(pathname)}`,
          {
            signal: controller.signal,
          },
        );
        const result = response.ok ? await response.json() : null;
        if (!active) return;
        if (result === "ready") {
          onNavigate?.();
          window.location.assign(equivalent);
        } else {
          setStatus(result === "not-found" ? "missing" : "failed");
        }
      } catch {
        if (active) setStatus("failed");
      } finally {
        clearTimeout(timer);
      }
    }
    void check();
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [pathname, equivalent, onNavigate]);

  return (
    <DialogContent
      showCloseButton={false}
      className={cn(publicFonts, "font-guide")}
    >
      <DialogHeader>
        <DialogTitle>{copy.label}</DialogTitle>
        <DialogDescription role="status">{copy[status]}</DialogDescription>
      </DialogHeader>
      <DialogClose asChild>
        <Button variant="outline">{copy.stay}</Button>
      </DialogClose>
      {status !== "checking" && (
        <Button asChild>
          <a href={collection} hrefLang="en" onClick={onNavigate}>
            {copy.openList.replace("{category}", label)}
          </a>
        </Button>
      )}
    </DialogContent>
  );
}
