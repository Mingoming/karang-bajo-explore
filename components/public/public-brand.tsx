import Image from "next/image";
import Link from "next/link";

import { getPublicRoute } from "@/config/public-routes";
import { SITE_CONFIG } from "@/config/site";
import type { PublicLocale } from "@/lib/i18n/locale";

import styles from "./explore.module.css";

export function PublicBrand({
  locale,
  label,
}: Readonly<{ locale: PublicLocale; label: string }>) {
  return (
    <Link
      href={getPublicRoute("home", locale) ?? "/"}
      aria-label={label}
      className={styles.brand}
    >
      <Image src={SITE_CONFIG.temporaryLogoPath} alt="" width={36} height={36} />
      Karang Bajo
    </Link>
  );
}
