import Link from "next/link";

import { getPublicRoute } from "@/config/public-routes";
import type { PublicDictionary } from "@/lib/i18n/dictionaries";
import type { PublicLocale } from "@/lib/i18n/locale";

import styles from "./explore.module.css";
import { LanguageSwitcher } from "./language-switcher";
import { PublicBrand } from "./public-brand";
import { PublicMobileNavigation } from "./public-mobile-navigation";
import { PublicNavigationLinks } from "./public-navigation-links";
import { pill } from "./pill";

export function PublicHeader({
  locale,
  dictionary,
}: Readonly<{ locale: PublicLocale; dictionary: PublicDictionary }>) {
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <PublicBrand locale={locale} label={dictionary.shell.homeAriaLabel} />
        <div className={styles.links}>
          <PublicNavigationLinks locale={locale} dictionary={dictionary} />
        </div>
        <div className={styles.tools}>
          <LanguageSwitcher locale={locale} dictionary={dictionary} />
          <Link
            href={getPublicRoute("tourismPackages", locale) ?? "/"}
            className={pill()}
          >
            {dictionary.home.explore.plan}
          </Link>
          <PublicMobileNavigation locale={locale} dictionary={dictionary} />
        </div>
      </div>
    </header>
  );
}
