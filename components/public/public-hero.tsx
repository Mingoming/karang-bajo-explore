import Link from "next/link";
import { getPublicRoute } from "@/config/public-routes";
import type { PublicDestination } from "@/features/public-destinations/model";
import type { PublicDictionary } from "@/lib/i18n/dictionaries";
import type { PublicLocale } from "@/lib/i18n/locale";
import { DestinationImage } from "./destination-image";
import styles from "./guide.module.css";

export function PublicHero({
  locale,
  dictionary,
  hasMap,
  destinations,
}: Readonly<{
  locale: PublicLocale;
  hasMap: boolean;
  dictionary: PublicDictionary;
  destinations: readonly PublicDestination[];
}>) {
  const copy = dictionary.home.hero;
  const featured =
    destinations.find(
      (item) => item.slug === "kampung-adat-karang-bajo" && item.primaryImage,
    ) ?? destinations.find((item) => item.primaryImage);
  const href = getPublicRoute("destinations", locale);
  const photo = featured?.primaryImage;
  return (
    <>
      <section className={styles.hero}>
        <div>
          <p className={styles.kicker}>{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p className={styles.intro}>{copy.description}</p>
          {href && destinations.length > 0 && (
            <Link className={styles.action} href={href}>
              {copy.primaryAction} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
        {featured && photo && href && (
          <figure>
            <DestinationImage
              src={photo.signedUrl}
              alt={
                photo.altText.trim().length > 1 ? photo.altText : featured.name
              }
              highPriority
              sizes="(max-width: 767px) 100vw, 55vw"
              className={styles.heroPhoto}
            />
            <figcaption>{photo.caption || featured.name}</figcaption>
          </figure>
        )}
      </section>
      <nav
        className={styles.shortcuts}
        aria-label={
          locale === "id" ? "Pintasan kunjungan" : "Visitor shortcuts"
        }
      >
        {featured && href && (
          <Link href={`${href}/${encodeURIComponent(featured.slug)}`}>
            {locale === "id" ? "Panduan kunjungan" : "Visitor guide"}{" "}
            <span aria-hidden="true">↗</span>
          </Link>
        )}
        {hasMap && (
          <Link href={getPublicRoute("tourismMap", locale)!}>
            {dictionary.navigation.tourismMap} <span aria-hidden="true">↗</span>
          </Link>
        )}
        <Link href={getPublicRoute("contact", locale)!}>
          {dictionary.navigation.contact} <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </>
  );
}
