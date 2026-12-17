import { createHash } from "node:crypto";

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

/**
 * Replacing a photo keeps its id but stores a new file, so the version changes
 * the URL. It is a hash because the storage path stays private.
 */
function getPhotoUrl({ entityType, id, storagePath }: SignedPublicMedia) {
  const version = createHash("sha256")
    .update(storagePath)
    .digest("hex")
    .slice(0, 12);
  return `/api/photo/${entityType}/${id}?v=${version}`;
}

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
      src={photo ? getPhotoUrl(photo) : null}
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
