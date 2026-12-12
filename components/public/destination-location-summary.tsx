import Link from "next/link";
import type { ReactNode } from "react";
import type { PublicDestination } from "@/features/public-destinations/model";
import {
  getPublicMapNavigationUrl,
  isValidPublicMapCoordinate,
} from "@/features/public-map/model";
import styles from "./guide.module.css";

export type DestinationLocationSummaryCopy = Readonly<{
  sectionId: string;
  eyebrow: string;
  heading: string;
  description: (destination: PublicDestination) => ReactNode;
  mapHref: string;
  mapLabel: string;
  googleMapsLabel: string;
  googleMapsAccessibleLabel: string;
}>;

export function DestinationLocationSummary({
  destination,
  copy,
}: Readonly<{
  destination: PublicDestination;
  copy?: DestinationLocationSummaryCopy;
}>) {
  const valid = isValidPublicMapCoordinate(
    destination.latitude,
    destination.longitude,
  );
  const directions = valid
    ? getPublicMapNavigationUrl(destination)
    : destination.googleMapsUrl;
  return (
    <section
      id={copy?.sectionId ?? "lokasi-destinasi"}
      aria-label={copy?.eyebrow ?? "Lokasi"}
    >
      <div className={styles.directions}>
        {directions && (
          <a
            href={directions}
            className={styles.action}
            target="_blank"
            rel="noopener noreferrer"
          >
            {copy?.googleMapsLabel ?? "Buka Google Maps"}{" "}
            <span aria-hidden="true">↗</span>
            <span className="sr-only">
              {copy?.googleMapsAccessibleLabel ?? "di tab baru"}
            </span>
          </a>
        )}
        <Link href={copy?.mapHref ?? "/peta-wisata"}>
          {copy?.mapLabel ?? "Lihat peta wisata"}
        </Link>
      </div>
      {valid && (
        <details className={styles.coordinates}>
          <summary>{copy?.heading ?? "Koordinat"}</summary>
          {copy
            ? copy.description(destination)
            : `${destination.latitude}, ${destination.longitude}`}
        </details>
      )}
    </section>
  );
}
