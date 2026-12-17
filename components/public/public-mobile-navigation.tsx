"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Equal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  getGuideNavigation,
  isPublicNavigationItemActive,
  type PublicNavigationItem,
} from "@/config/public-navigation";
import type { PublicDictionary } from "@/lib/i18n/dictionaries";
import type { PublicLocale } from "@/lib/i18n/locale";

import styles from "./explore.module.css";
import { publicFonts } from "./public-fonts";

export function PublicMobileNavigation({
  locale,
  dictionary,
}: Readonly<{ locale: PublicLocale; dictionary: PublicDictionary }>) {
  const pathname = usePathname();
  const { home, priority, groups } = getGuideNavigation(locale, dictionary);
  const labels = dictionary.navigation;
  function links(items: PublicNavigationItem[], main = false) {
    return (
      <ul>
        {items.map((item) => (
          <li key={item.key}>
            <SheetClose asChild>
              <Link
                href={item.href}
                aria-current={
                  isPublicNavigationItemActive(pathname, item.href)
                    ? "page"
                    : undefined
                }
                className={cn(
                  "flex min-h-11 items-center px-2 font-medium hover:bg-muted focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring aria-[current=page]:text-ring",
                  main && "min-h-12 font-heading text-[30px] leading-none",
                )}
              >
                {item.label}
              </Link>
            </SheetClose>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={styles.menu}
          aria-label={labels.open}
        >
          <Equal aria-hidden="true" className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="top"
        showCloseButton={false}
        aria-describedby={undefined}
        className={cn(publicFonts, "max-h-dvh gap-0 rounded-b-[28px] bg-card font-guide text-base")}
      >
        <SheetHeader className="flex-row items-center justify-between border-b border-border px-5 py-3">
          <SheetTitle>{labels.mobileTitle}</SheetTitle>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" aria-label={labels.closeButton}>
              <X aria-hidden="true" />
            </Button>
          </SheetClose>
        </SheetHeader>
        <nav
          aria-label={labels.mobileLabel}
          className="min-h-0 flex-1 scroll-py-3 overflow-y-auto overscroll-contain px-4 py-3"
        >
          {links([...home, ...priority], true)}
          {groups.map((group) => (
            <section
              key={group.label}
              className="mt-3 border-t border-border pt-4"
            >
              <h3 className="px-2 pb-2 text-sm font-semibold text-muted-foreground">
                {group.label}
              </h3>
              {links(group.items)}
            </section>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
