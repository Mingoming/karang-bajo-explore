import { Button } from "@/components/ui/button";
import type { PublicDestination } from "@/features/public-destinations/model";
import {
  buildPublicMapMarkers,
  createPublicMapItem,
  getPublicMapNavigationUrl,
} from "@/features/public-map/model";
import { PublicMapEmbed } from "@/features/public-map/public-map-embed";
import { getPublicDictionary } from "@/lib/i18n/dictionaries";
import type { PublicLocale } from "@/lib/i18n/locale";

import styles from "./guide.module.css";

export function DestinationMap({
  destination,
  locale,
  href,
  heading,
  description,
}: Readonly<{
  destination: PublicDestination;
  locale: PublicLocale;
  href: `/${string}`;
  heading: string;
  description: string;
}>) {
  const item = createPublicMapItem({
    id: destination.id,
    entityType: "destination",
    title: destination.name,
    slug: destination.slug,
    href,
    categorySlug: null,
    categoryName: destination.categoryName,
    summary: null,
    latitude: destination.latitude,
    longitude: destination.longitude,
    googleMapsUrl: destination.googleMapsUrl,
    thumbnailUrl: null,
  });
  if (!item) return null;
  const copy = getPublicDictionary(locale).home.hero;
  return (
    <section className={styles.map}>
      <div className={styles.mapText}>
        <h2>{heading}</h2>
        <p>{description}</p>
        <Button asChild variant="outline" size="lg">
          <a
            href={getPublicMapNavigationUrl(item)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {copy.directionsAction}
            <span className="sr-only">{copy.newTab}</span>
          </a>
        </Button>
      </div>
      <PublicMapEmbed markers={buildPublicMapMarkers([item])} locale={locale} />
    </section>
  );
}
