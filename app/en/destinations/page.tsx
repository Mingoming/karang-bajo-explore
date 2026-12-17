import Link from "next/link";

import styles from "@/components/public/explore.module.css";
import {
  AskBand,
  EmptyPanel,
  ItemCard,
  PageHero,
} from "@/components/public/page-parts";
import { PublicShell } from "@/components/public/public-shell";
import { Button } from "@/components/ui/button";
import {
  PUBLIC_ENGLISH_CONTACT_PATH,
  PUBLIC_ENGLISH_DESTINATIONS_PATH,
  PUBLIC_ENGLISH_TOURISM_MAP_PATH,
} from "@/config/public-routes";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { getPublishedEnglishDestinations } from "@/features/public-destinations/english-data";
import {
  ENGLISH_DESTINATION_COPY,
  formatEnglishDestinationPrice,
} from "@/features/public-destinations/english-model";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { pill } from "@/components/public/pill";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = dictionary.pages;

export const metadata = buildPublicMetadata({
  title: ENGLISH_DESTINATION_COPY.list.metadataTitle,
  description: ENGLISH_DESTINATION_COPY.list.metadataDescription,
  openGraphLocale: "en_US",
});

function categoryParam(name: string) {
  return name.toLowerCase().replace(/\s+/g, "-");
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

  const lead = destinations.find((item) => item.primaryImage);

  return (
    <PublicShell locale="en" englishContactData={contactResult}>
      <div className={styles.page}>
        <PageHero
          eyebrow={ENGLISH_DESTINATION_COPY.list.title}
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
        <section
          className={styles.wrap}
          aria-label={ENGLISH_DESTINATION_COPY.list.sectionTitle}
        >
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
          <div className={styles.items}>
            {destinations.length === 0 ? (
              <EmptyPanel
                title={ENGLISH_DESTINATION_COPY.list.emptyTitle}
                description={ENGLISH_DESTINATION_COPY.list.emptyDescription}
              >
                <Link href={PUBLIC_ENGLISH_TOURISM_MAP_PATH} className={pill()}>
                  {copy.seeMap}
                </Link>
                <Link
                  href={PUBLIC_ENGLISH_CONTACT_PATH}
                  className={pill("outline")}
                >
                  {copy.contactVillage}
                </Link>
              </EmptyPanel>
            ) : (
              destinations.map((destination) => (
                <ItemCard
                  key={destination.id}
                  href={`${PUBLIC_ENGLISH_DESTINATIONS_PATH}/${encodeURIComponent(destination.slug)}`}
                  image={destination.primaryImage}
                  slug={destination.slug}
                  status={destination.categoryName}
                  meta={formatEnglishDestinationPrice(destination.entranceFee)}
                  title={destination.name}
                  text={destination.summary}
                />
              ))
            )}
          </div>
        </section>
        <AskBand dictionary={dictionary}>
          <EnglishOfficialContactCta
            guide
            whatsappHref={
              contactResult.kind === "ready"
                ? contactResult.data.whatsappHref
                : null
            }
            copy={dictionary.home.contact}
          />
        </AskBand>
      </div>
    </PublicShell>
  );
}
