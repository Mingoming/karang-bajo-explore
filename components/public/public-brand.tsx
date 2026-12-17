import Image from "next/image";
import Link from "next/link";

import { getPublicRoute } from "@/config/public-routes";
import { SITE_CONFIG } from "@/config/site";
import type { PublicLocale } from "@/lib/i18n/locale";

import styles from "./explore.module.css";

export function PublicBrand({
  locale,
  onDark = false,
}: Readonly<{ locale: PublicLocale; onDark?: boolean }>) {
  return (
    <Link
      href={getPublicRoute("home", locale) ?? "/"}
      className={styles.brand}
    >
      <Image
        src={
          onDark ? "/images/logo/lorong-terang.svg" : "/images/logo/lorong.svg"
        }
        alt={SITE_CONFIG.name}
        width={218}
        height={48}
        loading={onDark ? "lazy" : "eager"}
      />
    </Link>
  );
}
