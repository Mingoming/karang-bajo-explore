import Link from "next/link";
import { useId } from "react";

import type { PublicDestination } from "@/features/public-destinations/model";

import { DestinationPhoto } from "./destination-photo";
import styles from "./guide.module.css";

export function DestinationCard({
  destination,
  href,
  highPriority = false,
}: Readonly<{
  destination: PublicDestination;
  href: string;
  highPriority?: boolean;
}>) {
  const photo = destination.primaryImage?.signedUrl
    ? destination.primaryImage
    : null;
  // Chrome does not name a link from <article> content, so point at the row title.
  const titleId = useId();
  return (
    <Link href={href} className={styles.row} aria-labelledby={titleId}>
      <article>
        {photo && (
          <DestinationPhoto
            photo={photo}
            name={destination.name}
            slug={destination.slug}
            sizes="(max-width: 767px) 100vw, 40vw"
            priority={highPriority}
          />
        )}
        <div>
          <p>{destination.categoryName}</p>
          <h2 id={titleId}>{destination.name}</h2>
          <p>{destination.summary}</p>
        </div>
      </article>
    </Link>
  );
}
