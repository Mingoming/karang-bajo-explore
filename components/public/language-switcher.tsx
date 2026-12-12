"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  getEquivalentPublicRoute,
  matchPublicDetail,
  getPublicRoute,
} from "@/config/public-routes";
import type { PublicDictionary } from "@/lib/i18n/dictionaries";
import type { PublicLocale } from "@/lib/i18n/locale";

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
  const currentFlagSrc =
    locale === "id"
      ? "/icons/flags/indonesia.svg"
      : "/icons/flags/united-kingdom.svg";
  const targetFlagSrc =
    targetLocale === "id"
      ? "/icons/flags/indonesia.svg"
      : "/icons/flags/united-kingdom.svg";

  const targetFlag = (
    <Image
      src={targetFlagSrc}
      alt=""
      aria-hidden="true"
      width={24}
      height={16}
      className="h-4 w-6 shrink-0"
    />
  );
  const targetClass =
    "inline-flex min-h-10 min-w-10 items-center justify-center rounded-full px-2 hover:bg-emerald-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-emerald-700";
  return (
    <nav aria-label={dictionary.languageSwitcher.label} className="shrink-0">
      <ul className="flex items-center gap-1 rounded-full border border-emerald-900/15 bg-white p-1 text-base text-emerald-950">
        <li>
          <span
            aria-current="page"
            aria-label={currentLabel}
            title={`${currentLabel} (${dictionary.languageSwitcher.current})`}
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full bg-emerald-100 px-2"
          >
            <Image
              src={currentFlagSrc}
              alt=""
              aria-hidden="true"
              width={24}
              height={16}
              className="h-4 w-6 shrink-0"
            />
          </span>
        </li>
        <li>
          {detail && collection ? (
            <>
              <button
                type="button"
                aria-label={targetLabel}
                title={targetLabel}
                lang="en"
                aria-haspopup="dialog"
                className={targetClass}
                onClick={() => setChecking(true)}
              >
                {targetFlag}
              </button>
              {checking && (
                <EnglishDetailDialog
                  pathname={pathname}
                  equivalent={equivalent}
                  collection={collection}
                  label={dictionary.navigation[detail.key]}
                  copy={dictionary.languageSwitcher}
                  onClose={() => setChecking(false)}
                  onNavigate={onNavigate}
                />
              )}
            </>
          ) : (
            <a
              href={equivalent}
              hrefLang={targetLocale}
              lang={targetLocale}
              aria-label={targetLabel}
              title={targetLabel}
              onClick={onNavigate}
              className={targetClass}
            >
              {targetFlag}
            </a>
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
  onClose,
  onNavigate,
}: {
  pathname: string;
  equivalent: string;
  collection: string;
  label: string;
  copy: PublicDictionary["languageSwitcher"];
  onClose: () => void;
  onNavigate?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<"checking" | "missing" | "failed">(
    "checking",
  );

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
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
        if (!active || !dialog.open) return;
        if (result === "ready") {
          dialog.close();
          onNavigate?.();
          window.location.assign(equivalent);
        } else {
          setStatus(result === "not-found" ? "missing" : "failed");
        }
      } catch {
        if (active && dialog.open) setStatus("failed");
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
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={copy.en}
      aria-describedby="english-detail-status"
      className="m-auto w-[min(24rem,90vw)] rounded-2xl bg-white p-5 text-slate-950 shadow-xl backdrop:bg-black/40"
    >
      <p id="english-detail-status" role="status">
        {copy[status]}
      </p>
      <form method="dialog" className="mt-4 flex flex-col gap-2">
        <button className="min-h-11 rounded-lg border border-emerald-900 px-3 text-emerald-950">
          {copy.stay}
        </button>
        {status !== "checking" && (
          <a
            href={collection}
            hrefLang="en"
            onClick={onNavigate}
            className="rounded-lg bg-emerald-900 px-3 py-3 text-center text-white"
          >
            {copy.openList.replace("{category}", label)}
          </a>
        )}
      </form>
    </dialog>
  );
}
