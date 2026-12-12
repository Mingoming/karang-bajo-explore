import Image from "next/image";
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
      <div className={styles.bar}>
        <Link
          href={getPublicRoute("home", locale) ?? "/"}
          aria-label={dictionary.shell.homeAriaLabel}
          className={styles.brand}
        >
          <Image
            src="/guide/wordmark-terang.svg"
            alt="Karang Bajo Explore"
            width={160}
            height={48}
            priority
          />
        </Link>
        <div className="hidden lg:block">
          <PublicNavigationLinks locale={locale} dictionary={dictionary} />
        </div>
        <LanguageSwitcher locale={locale} dictionary={dictionary} />
        <PublicMobileNavigation locale={locale} dictionary={dictionary} />
      </div>
    </header>
  );
}
