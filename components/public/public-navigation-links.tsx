"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  getPublicNavigation,
  isPublicNavigationItemActive,
} from "@/config/public-navigation";
import type { PublicDictionary } from "@/lib/i18n/dictionaries";
import type { PublicLocale } from "@/lib/i18n/locale";
import styles from "./guide.module.css";

export function PublicNavigationLinks({
  locale,
  dictionary,
}: Readonly<{ locale: PublicLocale; dictionary: PublicDictionary }>) {
  const pathname = usePathname();
  const labels: Partial<typeof dictionary.navigation> =
    locale === "id"
      ? {
          profile: "Desa",
          tourismPackages: "Paket",
          culturalEvents: "Agenda",
          tourismMap: "Peta",
        }
      : {
          profile: "Village",
          tourismPackages: "Tours",
          umkm: "Businesses",
          traditionalHouses: "Houses",
          culturalEvents: "Events",
          tourismMap: "Map",
        };
  return (
    <nav aria-label={dictionary.navigation.label}>
      <ul className={styles.links}>
        {getPublicNavigation(locale, dictionary)
          .filter((item) => item.key !== "home")
          .map((item) => (
            <li key={item.href} data-route={item.key}>
              <Link
                href={item.href}
                aria-current={
                  isPublicNavigationItemActive(pathname, item.href)
                    ? "page"
                    : undefined
                }
              >
                {labels[item.key] ?? item.label}
              </Link>
            </li>
          ))}
      </ul>
    </nav>
  );
}
