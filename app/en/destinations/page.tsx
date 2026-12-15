import { buildPublicMetadata } from "@/features/seo/public-metadata";

import { DestinationCard } from "@/components/public/destination-card";
import Link from "next/link";

import styles from "@/components/public/guide.module.css";
import { Button } from "@/components/ui/button";
import { PublicShell } from "@/components/public/public-shell";
import {
  PUBLIC_ENGLISH_CONTACT_PATH,
  PUBLIC_ENGLISH_DESTINATIONS_PATH,
  PUBLIC_ENGLISH_TOURISM_MAP_PATH,
} from "@/config/public-routes";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { ENGLISH_DESTINATION_COPY } from "@/features/public-destinations/english-model";
import type { PublicDestination as PublicEnglishDestination } from "@/features/public-destinations/model";
import { getPublishedEnglishDestinations } from "@/features/public-destinations/english-data";

export const metadata = buildPublicMetadata({
  title: ENGLISH_DESTINATION_COPY.list.metadataTitle,
  description: ENGLISH_DESTINATION_COPY.list.metadataDescription,
  openGraphLocale: "en_US",
});

function categoryParam(name: string) {
  return name.toLowerCase().replace(/\s+/g, "-");
}

function EnglishDestinationList({
  destinations,
}: Readonly<{ destinations: PublicEnglishDestination[] }>) {
  if (destinations.length === 0) {
    return (
      <div className={styles.empty} role="status">
        <h2>{ENGLISH_DESTINATION_COPY.list.emptyTitle}</h2>
        <p>{ENGLISH_DESTINATION_COPY.list.emptyDescription}</p>
        <div className={styles.actions}>
          <Button asChild size="lg">
            <Link href={PUBLIC_ENGLISH_TOURISM_MAP_PATH}>View map</Link>
          </Button>
          <Button asChild variant="link" className="px-0 font-bold">
            <Link href={PUBLIC_ENGLISH_CONTACT_PATH}>Contact the village</Link>
          </Button>
        </div>
      </div>
    );
  }

  return destinations.map((destination, index) => (
    <DestinationCard
      key={destination.id}
      destination={destination}
      highPriority={index === 0}
      href={`${PUBLIC_ENGLISH_DESTINATIONS_PATH}/${encodeURIComponent(destination.slug)}`}
    />
  ));
}

export default async function EnglishDestinationListPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ category?: string | string[] }> }>) {
  const [result, contactResult, query] = await Promise.all([
    getPublishedEnglishDestinations(),
    getEnglishPublicShellData(),
    searchParams,
  ]);
  if (result.kind === "error") {
    throw new Error("PUBLIC_ENGLISH_DESTINATION_LIST_UNAVAILABLE");
  }

  const selectedCategory = Array.isArray(query.category)
    ? query.category[0]
    : query.category;
  // Category links only help once at least two categories have places.
  const usedCategories = [
    ...new Set(result.destinations.map((item) => item.categoryName)),
  ];
  const destinations = selectedCategory
    ? result.destinations.filter(
        (item) => categoryParam(item.categoryName) === selectedCategory,
      )
    : result.destinations;

  return (
    <PublicShell locale="en" englishContactData={contactResult}>
      <div className={styles.guide}>
        <header className={styles.title}>
          <h1>{ENGLISH_DESTINATION_COPY.list.title}</h1>
          <p>{ENGLISH_DESTINATION_COPY.list.description}</p>
        </header>
        {usedCategories.length > 1 && (
          <nav aria-label="Destination categories" className={styles.filters}>
            <Button
              asChild
              variant={selectedCategory ? "outline" : "default"}
              size="lg"
            >
              <Link
                href={PUBLIC_ENGLISH_DESTINATIONS_PATH}
                aria-current={!selectedCategory ? "page" : undefined}
              >
                All
              </Link>
            </Button>
            {usedCategories.map((name) => {
              const active = selectedCategory === categoryParam(name);
              return (
                <Button
                  key={name}
                  asChild
                  variant={active ? "default" : "outline"}
                  size="lg"
                >
                  <Link
                    href={`${PUBLIC_ENGLISH_DESTINATIONS_PATH}?category=${categoryParam(name)}`}
                    aria-current={active ? "page" : undefined}
                  >
                    {name}
                  </Link>
                </Button>
              );
            })}
          </nav>
        )}
        <section
          className={styles.list}
          aria-label={ENGLISH_DESTINATION_COPY.list.sectionTitle}
        >
          <EnglishDestinationList destinations={destinations} />
        </section>
      </div>
    </PublicShell>
  );
}
