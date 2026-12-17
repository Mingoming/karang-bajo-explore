import type { SignedPublicMedia } from "@/features/public-media/model";

import { AfterLead } from "./after-lead";
import { DestinationImage } from "./destination-image";
import styles from "./explore.module.css";

/** Crop centres for photos whose subject is off centre; others use the middle. */
const FOCUS: Readonly<Record<string, string>> = {
  "kampung-adat-karang-bajo": "50% 60%",
  "masjid-kuno-bayan-beleq": "60% 82%",
  "sungai-lokok-bajo": "50% 46%",
  cihuy: "50% 100%",
};

/** Fills its positioned parent. Use name="" when the photo is only a backdrop. */
export function PhotoFrame({
  photo,
  name,
  slug,
  sizes,
  priority = false,
}: Readonly<{
  photo: SignedPublicMedia | null;
  name: string;
  slug: string;
  sizes: string;
  priority?: boolean;
}>) {
  const alt = photo && photo.altText.trim().length > 1 ? photo.altText : name;
  const image = (
    <DestinationImage
      src={photo ? `/api/photo/${photo.entityType}/${photo.id}` : null}
      alt={name && alt}
      sizes={sizes}
      highPriority={priority}
    />
  );
  return (
    <div
      className={styles.photo}
      style={{ "--focus": FOCUS[slug] } as React.CSSProperties}
    >
      {priority ? image : <AfterLead>{image}</AfterLead>}
    </div>
  );
}
