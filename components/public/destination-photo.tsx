import type { PublicDestinationImage } from "@/features/public-destinations/model";

import { DestinationImage } from "./destination-image";
import styles from "./guide.module.css";

export function DestinationPhoto({
  photo,
  name,
  slug,
  sizes,
  priority = false,
}: Readonly<{
  photo: PublicDestinationImage;
  name: string;
  /** Selects a hand-tuned crop in guide.module.css; others are centred. */
  slug: string;
  sizes: string;
  priority?: boolean;
}>) {
  return (
    <figure className={styles.photo} data-crop={slug}>
      <div className={styles.clip}>
        <DestinationImage
          src={photo.signedUrl}
          alt={photo.altText.trim().length > 1 ? photo.altText : name}
          sizes={sizes}
          highPriority={priority}
          className={styles.window}
        />
      </div>
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </figure>
  );
}
