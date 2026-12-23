import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DestinationLocationSummary } from "@/components/public/destination-location-summary";
import { DestinationMap } from "@/components/public/destination-map";
import styles from "@/components/public/explore.module.css";
import {
  AskBand,
  DetailHero,
  FactCards,
  ItemCard,
  MoreItems,
  PhotoGallery,
  Story,
  StorySection,
} from "@/components/public/page-parts";
import { pill } from "@/components/public/pill";
import { PublicShell } from "@/components/public/public-shell";
import {
  getPublicEnglishTraditionalHousePath,
  PUBLIC_ENGLISH_DESTINATIONS_PATH,
  PUBLIC_ENGLISH_TOURISM_MAP_PATH,
} from "@/config/public-routes";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import {
  getPublishedEnglishDestinationBySlug,
  getPublishedEnglishDestinationMetadata,
  getPublishedEnglishDestinations,
} from "@/features/public-destinations/english-data";
import {
  ENGLISH_DESTINATION_COPY,
  formatEnglishDestinationPrice,
} from "@/features/public-destinations/english-model";
import { getPublishedEnglishTraditionalHouses } from "@/features/public-traditional-houses/english-data";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = dictionary.pages;

type EnglishDestinationDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: EnglishDestinationDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const destination = await getPublishedEnglishDestinationMetadata(slug);

  if (!destination) {
    return buildPublicMetadata({
      title: ENGLISH_DESTINATION_COPY.detail.metadataUnavailableTitle,
      description:
        ENGLISH_DESTINATION_COPY.detail.metadataUnavailableDescription,
      noIndex: true,
      openGraphLocale: "en_US",
    });
  }

  return buildPublicMetadata({
    title: destination.name,
    description: destination.summary,
    openGraphLocale: "en_US",
  });
}

export default async function EnglishDestinationDetailPage({
  params,
}: EnglishDestinationDetailPageProps) {
  const { slug } = await params;
  const result = await getPublishedEnglishDestinationBySlug(slug);

  if (result.kind !== "ready") {
    if (result.kind === "not-found") notFound();
    throw new Error("PUBLIC_ENGLISH_DESTINATION_DETAIL_UNAVAILABLE");
  }

  const [contactResult, list, houses] = await Promise.all([
    getEnglishPublicShellData(),
    getPublishedEnglishDestinations(),
    getPublishedEnglishTraditionalHouses(),
  ]);
  const { destination } = result;
  const house =
    houses.kind === "ready"
      ? houses.houses.find(
          ({ linkedDestinationId }) => linkedDestinationId === destination.id,
        )
      : undefined;
  const price = formatEnglishDestinationPrice(destination.entranceFee);
  const contactData =
    contactResult.kind === "ready"
      ? contactResult.data
      : { whatsappHref: null, externalLinks: [] };

  return (
    <PublicShell locale="en" englishContactData={contactResult}>
      <article className={styles.page}>
        <DetailHero
          breadcrumbLabel={copy.breadcrumb}
          parent={{
            href: PUBLIC_ENGLISH_DESTINATIONS_PATH,
            label: ENGLISH_DESTINATION_COPY.detail.breadcrumb,
          }}
          tag={destination.categoryName}
          title={destination.name}
          summary={destination.summary}
          photo={{
            media: destination.primaryImage,
            name: destination.name,
            slug: destination.slug,
          }}
        />
        <FactCards
          label={ENGLISH_DESTINATION_COPY.detail.visitHeading}
          facts={[
            {
              label: ENGLISH_DESTINATION_COPY.detail.locationEyebrow,
              value: ENGLISH_DESTINATION_COPY.detail.address,
            },
            {
              label: ENGLISH_DESTINATION_COPY.detail.entranceFeeLabel,
              value:
                price ??
                destination.priceNote ??
                ENGLISH_DESTINATION_COPY.detail.entranceFeeUnavailable,
              note: price ? destination.priceNote : null,
            },
            Boolean(destination.openingHours) && {
              label: ENGLISH_DESTINATION_COPY.detail.hoursLabel,
              value: destination.openingHours,
            },
            Boolean(destination.contactName || destination.contactPhone) && {
              label: ENGLISH_DESTINATION_COPY.detail.contactLabel,
              value: [destination.contactName, destination.contactPhone]
                .filter(Boolean)
                .join("\n"),
            },
          ]}
        >
          <DestinationLocationSummary
            destination={destination}
            copy={{
              sectionId: "destination-location",
              eyebrow: ENGLISH_DESTINATION_COPY.detail.locationEyebrow,
              heading: ENGLISH_DESTINATION_COPY.detail.locationHeading,
              description: (currentDestination) => (
                <>
                  {ENGLISH_DESTINATION_COPY.detail.locationLatitudeLabel}{" "}
                  {currentDestination.latitude},{" "}
                  {ENGLISH_DESTINATION_COPY.detail.locationLongitudeLabel}{" "}
                  {currentDestination.longitude}.{" "}
                  {ENGLISH_DESTINATION_COPY.detail.locationDescription}
                </>
              ),
              mapHref: PUBLIC_ENGLISH_TOURISM_MAP_PATH,
              mapLabel: ENGLISH_DESTINATION_COPY.detail.mapLabel,
              googleMapsLabel: ENGLISH_DESTINATION_COPY.detail.googleMapsLabel,
              googleMapsAccessibleLabel:
                ENGLISH_DESTINATION_COPY.detail.googleMapsAccessibleLabel,
            }}
          />
          {house && (
            <div className={styles.factActions}>
              <Link
                href={getPublicEnglishTraditionalHousePath(house.slug)}
                className={pill("outline")}
              >
                {copy.houseStory}
              </Link>
            </div>
          )}
        </FactCards>
        <Story eyebrow={destination.categoryName}>
          <StorySection
            id="destination-about"
            title={ENGLISH_DESTINATION_COPY.detail.aboutHeading}
          >
            <p>{destination.description}</p>
          </StorySection>
          {destination.history && (
            <StorySection
              id="destination-history"
              title={ENGLISH_DESTINATION_COPY.detail.historyHeading}
            >
              <p>{destination.history}</p>
            </StorySection>
          )}
          {destination.facilities.length > 0 && (
            <StorySection
              id="destination-facilities"
              title={ENGLISH_DESTINATION_COPY.detail.facilitiesHeading}
            >
              <ul className={styles.ticks}>
                {destination.facilities.map((facility) => (
                  <li key={facility}>
                    <Check aria-hidden="true" />
                    {facility}
                  </li>
                ))}
              </ul>
            </StorySection>
          )}
          <PhotoGallery
            id="destination-gallery"
            title={ENGLISH_DESTINATION_COPY.detail.galleryHeading}
            images={destination.gallery}
            primaryImageId={destination.primaryImage?.id ?? null}
          />
        </Story>
        <DestinationMap
          destination={destination}
          locale="en"
          href={`/en/destinations/${destination.slug}`}
          heading={ENGLISH_DESTINATION_COPY.detail.locationEyebrow}
          description={ENGLISH_DESTINATION_COPY.detail.mapDescription}
        />
        {list.kind === "ready" && (
          <MoreItems
            dictionary={dictionary}
            action={dictionary.home.explore.placesAction}
            href={PUBLIC_ENGLISH_DESTINATIONS_PATH}
          >
            {list.destinations
              .filter((other) => other.slug !== destination.slug)
              .slice(0, 4)
              .map((other) => (
                <ItemCard
                  key={other.id}
                  href={`${PUBLIC_ENGLISH_DESTINATIONS_PATH}/${encodeURIComponent(other.slug)}`}
                  image={other.primaryImage}
                  slug={other.slug}
                  status={other.categoryName}
                  meta={formatEnglishDestinationPrice(other.entranceFee)}
                  title={other.name}
                  text={other.summary}
                />
              ))}
          </MoreItems>
        )}
        <AskBand
          dictionary={dictionary}
          title={ENGLISH_DESTINATION_COPY.detail.questionsHeading}
          description={ENGLISH_DESTINATION_COPY.detail.questionsDescription}
        >
          <EnglishOfficialContactCta
            guide
            whatsappHref={contactData.whatsappHref}
            copy={dictionary.home.contact}
          />
        </AskBand>
      </article>
    </PublicShell>
  );
}
