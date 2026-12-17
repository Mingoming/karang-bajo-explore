import Link from "next/link";

import styles from "@/components/public/explore.module.css";
import { EmptyPanel, PageHero } from "@/components/public/page-parts";
import { PublicShell } from "@/components/public/public-shell";
import { PUBLIC_ENGLISH_CONTACT_PATH } from "@/config/public-routes";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { ENGLISH_TOURISM_MAP_PAGE_COPY } from "@/features/public-map/copy";
import { getPublishedEnglishTourismMapData } from "@/features/public-map/english-data";
import { PublicMap } from "@/features/public-map/public-map";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import { pill } from "@/components/public/pill";

const copy = PUBLIC_DICTIONARIES.en.pages;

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
      <div className={styles.page}>
        <PageHero
          eyebrow={ENGLISH_TOURISM_MAP_PAGE_COPY.title}
          title={copy.tourismMap.title}
          lead={copy.tourismMap.lead}
        />
        <div className={cn(styles.wrap, styles.mapPage)}>
          {result.items.length > 0 ? (
            <PublicMap
              markers={result.markers}
              destinationCategories={result.destinationCategories}
              locale="en"
            />
          ) : (
            <EmptyPanel
              title={ENGLISH_TOURISM_MAP_PAGE_COPY.emptyTitle}
              description={ENGLISH_TOURISM_MAP_PAGE_COPY.emptyDescription}
            >
              <Link href={PUBLIC_ENGLISH_CONTACT_PATH} className={pill()}>
                {copy.contactVillage}
              </Link>
            </EmptyPanel>
          )}
        </div>
      </div>
    </PublicShell>
  );
}
