import Link from "next/link";

import { Button } from "@/components/ui/button";
import { getPublicRoute } from "@/config/public-routes";
import type { PublicDestination } from "@/features/public-destinations/model";
import type { PublicDictionary } from "@/lib/i18n/dictionaries";
import type { PublicLocale } from "@/lib/i18n/locale";

import { DestinationPhoto } from "./destination-photo";
import styles from "./guide.module.css";

function findFeaturedDestination(destinations: readonly PublicDestination[]) {
  return (
    destinations.find(
      (item) =>
        item.slug === "kampung-adat-karang-bajo" &&
        item.primaryImage?.signedUrl,
    ) ?? destinations.find((item) => item.primaryImage?.signedUrl)
  );
}

export function PublicHero({
  locale,
  dictionary,
  destinations,
}: Readonly<{
  locale: PublicLocale;
  dictionary: PublicDictionary;
  destinations: readonly PublicDestination[];
}>) {
  const copy = dictionary.home.hero;
  const featured = findFeaturedDestination(destinations);
  const destinationsHref = getPublicRoute("destinations", locale);
  const mapHref = getPublicRoute("tourismMap", locale);
  return (
    <section className={styles.hero}>
      <h1>{copy.title}</h1>
      {featured?.primaryImage && (
        <DestinationPhoto
          photo={featured.primaryImage}
          name={featured.name}
          slug={featured.slug}
          sizes="100vw"
          priority
        />
      )}
      <div className={styles.bar}>
        <p>{copy.description}</p>
        <div className={styles.actions}>
          {destinationsHref && destinations.length > 0 && (
            <Button asChild size="lg">
              <Link href={destinationsHref}>{copy.primaryAction}</Link>
            </Button>
          )}
          {mapHref && (
            <Button asChild variant="link" className="px-0 font-bold">
              <Link href={mapHref}>{copy.mapAction}</Link>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
