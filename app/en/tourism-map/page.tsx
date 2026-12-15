import Link from "next/link";

import styles from "@/components/public/guide.module.css";
import { Button } from "@/components/ui/button";
import { PUBLIC_ENGLISH_CONTACT_PATH } from "@/config/public-routes";
import { PublicShell } from "@/components/public/public-shell";
import { ENGLISH_TOURISM_MAP_PAGE_COPY } from "@/features/public-map/copy";
import { getPublishedEnglishTourismMapData } from "@/features/public-map/english-data";
import { PublicMap } from "@/features/public-map/public-map";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";

export const metadata = buildPublicMetadata({
  title: ENGLISH_TOURISM_MAP_PAGE_COPY.metadataTitle,
  description: ENGLISH_TOURISM_MAP_PAGE_COPY.metadataDescription,
  openGraphLocale: "en_US",
});

export default async function EnglishTourismMapPage() {
  const [result, contactResult] = await Promise.all([
    getPublishedEnglishTourismMapData(),
    getEnglishPublicShellData(),
  ]);

  if (result.kind === "error") {
    throw new Error("PUBLIC_ENGLISH_TOURISM_MAP_UNAVAILABLE");
  }

  return (
    <PublicShell locale="en" englishContactData={contactResult}>
      <div className={styles.guide}>
        <header className={styles.title}>
          <h1>{ENGLISH_TOURISM_MAP_PAGE_COPY.title}</h1>
          <p>{ENGLISH_TOURISM_MAP_PAGE_COPY.description}</p>
        </header>
        <div className={styles.mapPage}>
          {result.items.length > 0 ? (
            <PublicMap
              markers={result.markers}
              destinationCategories={result.destinationCategories}
              locale="en"
            />
          ) : (
            <div className={styles.empty} role="status">
              <h2>{ENGLISH_TOURISM_MAP_PAGE_COPY.emptyTitle}</h2>
              <p>{ENGLISH_TOURISM_MAP_PAGE_COPY.emptyDescription}</p>
              <Button asChild size="lg">
                <Link href={PUBLIC_ENGLISH_CONTACT_PATH}>
                  Contact the village
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </PublicShell>
  );
}
