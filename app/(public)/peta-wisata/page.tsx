import Link from "next/link";

import styles from "@/components/public/explore.module.css";
import { EmptyPanel, PageHero } from "@/components/public/page-parts";
import { getPublishedPublicMapData } from "@/features/public-map/data";
import { PublicMap } from "@/features/public-map/public-map";
import { cn } from "@/lib/utils";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { pill } from "@/components/public/pill";

const dictionary = PUBLIC_DICTIONARIES.id;
const copy = dictionary.pages;

export const metadata = buildPublicMetadata({
  title: "Peta Wisata",
  description:
    "Lihat persebaran destinasi, rumah adat, homestay, dan UMKM yang telah diterbitkan di Desa Karang Bajo.",
});

export default async function TourismMapPage() {
  const result = await getPublishedPublicMapData();

  if (result.kind === "error") {
    throw new Error("PUBLIC_TOURISM_MAP_UNAVAILABLE");
  }

  return (
    <div className={styles.page}>
      <PageHero
        eyebrow="Peta Wisata"
        title={copy.tourismMap.title}
        lead={copy.tourismMap.lead}
      />
      <div className={cn(styles.wrap, styles.mapPage)}>
        {result.items.length > 0 ? (
          <PublicMap
            markers={result.markers}
            destinationCategories={result.destinationCategories}
          />
        ) : (
          <EmptyPanel
            title="Belum ada lokasi untuk ditampilkan"
            description="Lokasi akan tampil di sini setelah diterbitkan."
          >
            <Link href="/kontak" className={pill()}>
              Kontak desa
            </Link>
          </EmptyPanel>
        )}
      </div>
    </div>
  );
}
