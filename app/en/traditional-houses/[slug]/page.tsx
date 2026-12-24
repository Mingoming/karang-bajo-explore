import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import styles from "@/components/public/explore.module.css";
import {
  AskBand,
  DetailHero,
  FactCards,
  formatCoordinates,
  ItemCard,
  MapsLink,
  MoreItems,
  PhotoGallery,
  Story,
  StorySection,
} from "@/components/public/page-parts";
import { pill } from "@/components/public/pill";
import { PublicShell } from "@/components/public/public-shell";
import {
  getPublicEnglishDestinationPath,
  getPublicEnglishTraditionalHousePath,
  PUBLIC_ENGLISH_TRADITIONAL_HOUSES_PATH,
} from "@/config/public-routes";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { getPublishedEnglishDestinations } from "@/features/public-destinations/english-data";
import {
  getPublishedEnglishTraditionalHouseBySlug,
  getPublishedEnglishTraditionalHouseMetadata,
  getPublishedEnglishTraditionalHouses,
} from "@/features/public-traditional-houses/english-data";
import { ENGLISH_TRADITIONAL_HOUSE_COPY } from "@/features/public-traditional-houses/english-model";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = dictionary.pages;

type TraditionalHouseDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: TraditionalHouseDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const house = await getPublishedEnglishTraditionalHouseMetadata(slug);

  if (!house) {
    return buildPublicMetadata({
      title: ENGLISH_TRADITIONAL_HOUSE_COPY.detail.metadataUnavailableTitle,
      description:
        ENGLISH_TRADITIONAL_HOUSE_COPY.detail.metadataUnavailableDescription,
      noIndex: true,
      openGraphLocale: "en_US",
    });
  }

  return buildPublicMetadata({
    title: house.name,
    description: house.summary,
    openGraphLocale: "en_US",
  });
}

export default async function EnglishTraditionalHouseDetailPage({
  params,
}: TraditionalHouseDetailPageProps) {
  const { slug } = await params;
  const result = await getPublishedEnglishTraditionalHouseBySlug(slug);

  if (result.kind !== "ready") {
    if (result.kind === "not-found") notFound();
    throw new Error("PUBLIC_ENGLISH_TRADITIONAL_HOUSE_DETAIL_UNAVAILABLE");
  }

  const house = result.house;
  if (!house.primaryImage) notFound();

  const [contactResult, list, destinations] = await Promise.all([
    getEnglishPublicShellData(),
    getPublishedEnglishTraditionalHouses(),
    house.linkedDestinationId ? getPublishedEnglishDestinations() : null,
  ]);
  // The list also drops a destination whose photo is not published in English.
  const destination =
    destinations?.kind === "ready"
      ? destinations.destinations.find(
          ({ id }) => id === house.linkedDestinationId,
        )
      : undefined;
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
            href: PUBLIC_ENGLISH_TRADITIONAL_HOUSES_PATH,
            label: ENGLISH_TRADITIONAL_HOUSE_COPY.detail.breadcrumb,
          }}
          tag={ENGLISH_TRADITIONAL_HOUSE_COPY.list.title}
          title={house.name}
          summary={house.summary}
          photo={{
            media: house.primaryImage,
            name: house.name,
            slug: house.slug,
          }}
        />
        <FactCards
          label={copy.facts}
          facts={[
            Boolean(house.locationName) && {
              label: ENGLISH_TRADITIONAL_HOUSE_COPY.detail.locationEyebrow,
              value: house.locationName,
            },
            house.latitude !== null &&
              house.longitude !== null && {
                label: copy.coordinates,
                value: formatCoordinates(house.latitude, house.longitude),
              },
          ]}
        >
          {(house.googleMapsUrl || destination) && (
            <div className={styles.factActions}>
              {destination && (
                <Link
                  href={getPublicEnglishDestinationPath(destination.slug)}
                  className={pill()}
                >
                  {copy.visitPlace}
                </Link>
              )}
              {house.googleMapsUrl && (
                <MapsLink
                  href={house.googleMapsUrl}
                  label={ENGLISH_TRADITIONAL_HOUSE_COPY.detail.googleMapsLabel}
                  newTab={copy.newTab}
                />
              )}
            </div>
          )}
        </FactCards>
        <Story eyebrow={ENGLISH_TRADITIONAL_HOUSE_COPY.list.eyebrow}>
          <StorySection
            id="traditional-house-description"
            title={ENGLISH_TRADITIONAL_HOUSE_COPY.detail.aboutHeading}
          >
            <p>{house.description}</p>
          </StorySection>
          {house.history && (
            <StorySection
              id="traditional-house-history"
              title={ENGLISH_TRADITIONAL_HOUSE_COPY.detail.historyHeading}
            >
              <p>{house.history}</p>
            </StorySection>
          )}
          {house.culturalSignificance && (
            <StorySection
              id="traditional-house-cultural-significance"
              title={
                ENGLISH_TRADITIONAL_HOUSE_COPY.detail
                  .culturalSignificanceHeading
              }
            >
              <p>{house.culturalSignificance}</p>
            </StorySection>
          )}
          {house.visitorInformation && (
            <StorySection
              id="traditional-house-visitors"
              title={ENGLISH_TRADITIONAL_HOUSE_COPY.detail.visitorHeading}
            >
              <p>{house.visitorInformation}</p>
            </StorySection>
          )}
          <PhotoGallery
            id="traditional-house-gallery"
            title={ENGLISH_TRADITIONAL_HOUSE_COPY.detail.galleryHeading}
            images={house.gallery}
            primaryImageId={house.primaryImage.id}
          />
        </Story>
        {list.kind === "ready" && (
          <MoreItems
            dictionary={dictionary}
            action={dictionary.home.explore.housesAction}
            href={PUBLIC_ENGLISH_TRADITIONAL_HOUSES_PATH}
          >
            {list.houses
              .filter((other) => other.slug !== house.slug)
              .slice(0, 4)
              .map((other) => (
                <ItemCard
                  key={other.id}
                  href={getPublicEnglishTraditionalHousePath(other.slug)}
                  label={`${ENGLISH_TRADITIONAL_HOUSE_COPY.list.cardAction}: ${other.name}`}
                  image={other.primaryImage}
                  slug={other.slug}
                  meta={other.locationName}
                  title={other.name}
                  text={other.summary}
                />
              ))}
          </MoreItems>
        )}
        <AskBand
          dictionary={dictionary}
          title={ENGLISH_TRADITIONAL_HOUSE_COPY.detail.questionsHeading}
          description={
            ENGLISH_TRADITIONAL_HOUSE_COPY.detail.questionsDescription
          }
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
