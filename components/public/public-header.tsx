import Link from "next/link";
import { getPublicRoute } from "@/config/public-routes";
import type { PublicDictionary } from "@/lib/i18n/dictionaries";
import type { PublicLocale } from "@/lib/i18n/locale";

import { LanguageSwitcher } from "./language-switcher";
import { PublicMobileNavigation } from "./public-mobile-navigation";
import { PublicNavigationLinks } from "./public-navigation-links";
import styles from "./guide.module.css";

export function PublicHeader({
  locale,
  dictionary,
}: Readonly<{ locale: PublicLocale; dictionary: PublicDictionary }>) {
  return (
    <header className={styles.masthead}>
      <div>
        <PublicMobileNavigation locale={locale} dictionary={dictionary} />
        <Link
          href={getPublicRoute("home", locale) ?? "/"}
          aria-label={dictionary.shell.homeAriaLabel}
          className={styles.brand}
        >
          Karang Bajo Explore
        </Link>
        <div className="hidden lg:block">
          <PublicNavigationLinks locale={locale} dictionary={dictionary} />
        </div>
        <LanguageSwitcher locale={locale} dictionary={dictionary} />
      </div>
    </header>
  );
}
