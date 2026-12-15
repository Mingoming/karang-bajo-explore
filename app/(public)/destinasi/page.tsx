import { buildPublicMetadata } from "@/features/seo/public-metadata";
import Link from "next/link";

import { DestinationCard } from "@/components/public/destination-card";
import styles from "@/components/public/guide.module.css";
import { Button } from "@/components/ui/button";
import { getPublishedDestinations } from "@/features/public-destinations/data";

export const metadata = buildPublicMetadata({
  title: "Destinasi",
  description:
    "Jelajahi destinasi wisata alam, budaya, dan religi yang telah diterbitkan di Desa Karang Bajo.",
});

type DestinationListPageProps = {
  searchParams: Promise<{ kategori?: string | string[] }>;
};

export default async function DestinationListPage({
  searchParams,
}: DestinationListPageProps) {
  const result = await getPublishedDestinations();
  if (result.kind === "error") {
    throw new Error("PUBLIC_DESTINATION_LIST_UNAVAILABLE");
  }

  const query = await searchParams;
  const selectedCategory = Array.isArray(query.kategori)
    ? query.kategori[0]
    : query.kategori;
  const destinations = selectedCategory
    ? result.destinations.filter(
        (destination) =>
          result.categories.find(
            (category) => category.id === destination.categoryId,
          )?.slug === selectedCategory,
      )
    : result.destinations;

  // Category links only help once at least two categories have places.
  const usedCategories = result.categories.filter((category) =>
    result.destinations.some(
      (destination) => destination.categoryId === category.id,
    ),
  );

  return (
    <div className={styles.guide}>
      <header className={styles.title}>
        <h1>Destinasi</h1>
        <p>Tempat yang bisa dikunjungi di Desa Karang Bajo, Bayan.</p>
      </header>
      {usedCategories.length > 1 && (
        <nav aria-label="Kategori destinasi" className={styles.filters}>
          <Button
            asChild
            variant={selectedCategory ? "outline" : "default"}
            size="lg"
          >
            <Link
              href="/destinasi"
              aria-current={!selectedCategory ? "page" : undefined}
            >
              Semua
            </Link>
          </Button>
          {usedCategories.map((category) => {
            const active = selectedCategory === category.slug;
            return (
              <Button
                key={category.id}
                asChild
                variant={active ? "default" : "outline"}
                size="lg"
              >
                <Link
                  href={`/destinasi?kategori=${category.slug}`}
                  aria-current={active ? "page" : undefined}
                >
                  {category.name}
                </Link>
              </Button>
            );
          })}
        </nav>
      )}
      <section className={styles.list} aria-label="Daftar destinasi">
        {destinations.length === 0 ? (
          <div className={styles.empty} role="status">
            <h2>
              {selectedCategory
                ? "Tidak ada destinasi dalam kategori ini"
                : "Belum ada destinasi yang dipublikasikan"}
            </h2>
            <p>Peta wisata dan kontak desa tetap bisa dipakai.</p>
            <div className={styles.actions}>
              <Button asChild size="lg">
                <Link href="/peta-wisata">Lihat peta</Link>
              </Button>
              <Button asChild variant="link" className="px-0 font-bold">
                <Link href="/kontak">Kontak desa</Link>
              </Button>
            </div>
          </div>
        ) : (
          destinations.map((destination, index) => (
            <DestinationCard
              key={destination.id}
              destination={destination}
              href={`/destinasi/${encodeURIComponent(destination.slug)}`}
              highPriority={index === 0}
            />
          ))
        )}
      </section>
    </div>
  );
}
