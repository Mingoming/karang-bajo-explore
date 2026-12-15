import { buildPublicMetadata } from "@/features/seo/public-metadata";

import Link from "next/link";

import styles from "@/components/public/guide.module.css";
import { Button } from "@/components/ui/button";
import { getPublishedPublicMapData } from "@/features/public-map/data";
import { PublicMap } from "@/features/public-map/public-map";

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
    <div className={styles.guide}>
      <header className={styles.title}>
        <h1>Peta wisata</h1>
        <p>
          Titik tempat di Karang Bajo. Semua lokasinya juga tercantum di bawah
          peta.
        </p>
      </header>
      <div className={styles.mapPage}>
        {result.items.length > 0 ? (
          <PublicMap
            markers={result.markers}
            destinationCategories={result.destinationCategories}
          />
        ) : (
          <div className={styles.empty} role="status">
            <h2>Belum ada lokasi untuk ditampilkan</h2>
            <p>Lokasi akan tampil di sini setelah diterbitkan.</p>
            <Button asChild size="lg">
              <Link href="/kontak">Kontak desa</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
