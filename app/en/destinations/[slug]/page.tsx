import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DestinationGallery } from "@/components/public/destination-gallery";
import { DestinationLocationSummary } from "@/components/public/destination-location-summary";
import { DestinationMap } from "@/components/public/destination-map";
import { DestinationPhoto } from "@/components/public/destination-photo";
import styles from "@/components/public/guide.module.css";
import { PUBLIC_ENGLISH_TOURISM_MAP_PATH } from "@/config/public-routes";
import { PublicShell } from "@/components/public/public-shell";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import {
  ENGLISH_DESTINATION_COPY,
  formatEnglishDestinationPrice,
} from "@/features/public-destinations/english-model";
import {
  getPublishedEnglishDestinationBySlug,
  getPublishedEnglishDestinationMetadata,
} from "@/features/public-destinations/english-data";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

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

  const contactResult = await getEnglishPublicShellData();
  const { destination } = result;
  const price = formatEnglishDestinationPrice(destination.entranceFee);
  const contactData =
    contactResult.kind === "ready"
      ? contactResult.data
      : { whatsappHref: null, externalLinks: [] };

  const image = destination.primaryImage;
  return (
    <PublicShell locale="en" englishContactData={contactResult}>
      <article className={styles.guide}>
        <header className={styles.title}>
          <p className={styles.trail}>
            <Link href="/en/destinations">
              {ENGLISH_DESTINATION_COPY.detail.breadcrumb}
            </Link>
            <span aria-hidden="true">/</span>
            <span>{destination.categoryName}</span>
          </p>
          <h1>{destination.name}</h1>
        </header>
        <div className={styles.split}>
          {image?.signedUrl && (
            <DestinationPhoto
              photo={image}
              name={destination.name}
              slug={destination.slug}
              sizes="(max-width: 1023px) 100vw, 61vw"
              priority
            />
          )}
          <div className={styles.info}>
            <h2>{ENGLISH_DESTINATION_COPY.detail.visitHeading}</h2>
            <dl>
              <div>
                <dt>{ENGLISH_DESTINATION_COPY.detail.locationEyebrow}</dt>
                <dd>{ENGLISH_DESTINATION_COPY.detail.address}</dd>
              </div>
              <div>
                <dt>{ENGLISH_DESTINATION_COPY.detail.entranceFeeLabel}</dt>
                {price ? (
                  <dd>{price}</dd>
                ) : (
                  !destination.priceNote && (
                    <dd>
                      {ENGLISH_DESTINATION_COPY.detail.entranceFeeUnavailable}
                    </dd>
                  )
                )}
                {destination.priceNote && <dd>{destination.priceNote}</dd>}
              </div>
              {destination.openingHours && (
                <div>
                  <dt>{ENGLISH_DESTINATION_COPY.detail.hoursLabel}</dt>
                  <dd>{destination.openingHours}</dd>
                </div>
              )}
            </dl>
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
                googleMapsLabel:
                  ENGLISH_DESTINATION_COPY.detail.googleMapsLabel,
                googleMapsAccessibleLabel:
                  ENGLISH_DESTINATION_COPY.detail.googleMapsAccessibleLabel,
              }}
            />
          </div>
        </div>
        <div className={`${styles.wrap} ${styles.story}`}>
          {destination.summary.trim() !== destination.description.trim() && (
            <p className={styles.lede}>{destination.summary}</p>
          )}
          <section aria-labelledby="destination-about">
            <h2 id="destination-about">
              {ENGLISH_DESTINATION_COPY.detail.aboutHeading}
            </h2>
            <p>{destination.description}</p>
          </section>

          {destination.history ? (
            <section aria-labelledby="destination-history">
              <h2 id="destination-history">
                {ENGLISH_DESTINATION_COPY.detail.historyHeading}
              </h2>
              <p>{destination.history}</p>
            </section>
          ) : null}

          {destination.facilities.length > 0 ? (
            <section aria-labelledby="destination-facilities">
              <h2 id="destination-facilities">
                {ENGLISH_DESTINATION_COPY.detail.facilitiesHeading}
              </h2>
              <ul>
                {destination.facilities.map((facility) => (
                  <li key={facility}>{facility}</li>
                ))}
              </ul>
            </section>
          ) : null}

          <DestinationGallery
            images={destination.gallery}
            primaryImageId={destination.primaryImage?.id ?? null}
            copy={{
              sectionId: "destination-gallery",
              heading: ENGLISH_DESTINATION_COPY.detail.galleryHeading,
              primaryImageLabel:
                ENGLISH_DESTINATION_COPY.detail.primaryImageLabel,
            }}
          />
          {(destination.contactName || destination.contactPhone) && (
            <section>
              <h2>Contact</h2>
              <p>
                {[destination.contactName, destination.contactPhone]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </section>
          )}
        </div>
        <DestinationMap
          destination={destination}
          locale="en"
          href={`/en/destinations/${destination.slug}`}
          heading={ENGLISH_DESTINATION_COPY.detail.locationEyebrow}
          description={ENGLISH_DESTINATION_COPY.detail.mapDescription}
        />

        <section className={styles.questions}>
          <div className={styles.wrap}>
            <h2>{ENGLISH_DESTINATION_COPY.detail.questionsHeading}</h2>
            <EnglishOfficialContactCta
              guide
              whatsappHref={contactData.whatsappHref}
              copy={PUBLIC_DICTIONARIES.en.home.contact}
            />
          </div>
        </section>
      </article>
    </PublicShell>
  );
}
