import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { PublicDestination } from "@/features/public-destinations/model";
import {
  getPublicMapNavigationUrl,
  isValidPublicMapCoordinate,
} from "@/features/public-map/model";
import styles from "./explore.module.css";
import { pill } from "./pill";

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
      <div className={styles.actions}>
        {directions && (
          <a
            href={directions}
            target="_blank"
            rel="noopener noreferrer"
            className={pill()}
          >
            {copy?.googleMapsLabel ?? "Buka Google Maps"}{" "}
              <span className="sr-only">
                {copy?.googleMapsAccessibleLabel ?? "di tab baru"}
              </span>
          </a>
        )}
        <Link
          href={copy?.mapHref ?? "/peta-wisata"}
          className={pill("outline")}
        >
          {copy?.mapLabel ?? "Lihat peta"}
        </Link>
      </div>
      {valid && (
        <Collapsible className={styles.coordinates}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="group px-0">
              <ChevronDown
                data-icon="inline-start"
                aria-hidden="true"
                className="group-aria-expanded:rotate-180"
              />
              {copy?.heading ?? "Koordinat"}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            {copy
              ? copy.description(destination)
              : `${destination.latitude}, ${destination.longitude}`}
          </CollapsibleContent>
        </Collapsible>
      )}
    </section>
  );
}
