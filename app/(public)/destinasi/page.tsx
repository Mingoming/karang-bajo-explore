import Link from "next/link";

import styles from "@/components/public/explore.module.css";
import {
  AskBand,
  EmptyPanel,
  ItemCard,
  PageHero,
} from "@/components/public/page-parts";
import { Button } from "@/components/ui/button";
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getPublishedDestinations } from "@/features/public-destinations/data";
import { formatDestinationPrice } from "@/features/public-destinations/model";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { pill } from "@/components/public/pill";

const dictionary = PUBLIC_DICTIONARIES.id;
const copy = dictionary.pages;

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

  const lead = destinations.find((item) => item.primaryImage);

  return (
    <div className={styles.page}>
      <PageHero
        eyebrow="Destinasi"
        title={copy.destinations.title}
        lead={copy.destinations.lead}
        photo={
          lead && {
            media: lead.primaryImage,
            name: lead.name,
            slug: lead.slug,
          }
        }
      />
      <section className={styles.wrap} aria-label="Daftar destinasi">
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
        {destinations.length === 0 ? (
          <div className={styles.items}>
            <EmptyPanel
              title={
                selectedCategory
                  ? "Tidak ada destinasi dalam kategori ini"
                  : "Belum ada destinasi yang dipublikasikan"
              }
              description="Peta wisata dan kontak desa tetap bisa dipakai."
            >
              <Link href="/peta-wisata" className={pill()}>
                Lihat peta
              </Link>
              <Link href="/kontak" className={pill("outline")}>
                Kontak desa
              </Link>
            </EmptyPanel>
          </div>
        ) : (
          <div className={styles.items}>
            {destinations.map((destination) => (
              <ItemCard
                key={destination.id}
                href={`/destinasi/${encodeURIComponent(destination.slug)}`}
                image={destination.primaryImage}
                slug={destination.slug}
                status={destination.categoryName}
                meta={formatDestinationPrice(destination.entranceFee)}
                title={destination.name}
                text={destination.summary}
              />
            ))}
          </div>
        )}
      </section>
      <AskBand dictionary={dictionary}>
        <OfficialContactCta guide fallbackOnError />
      </AskBand>
    </div>
  );
}
