import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DestinationGallery } from "@/components/public/destination-gallery";
import { DestinationImage } from "@/components/public/destination-image";
import { DestinationLocationSummary } from "@/components/public/destination-location-summary";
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
        <div className={styles.wrap}>
          <header className={styles.detail}>
            {image && (
              <DestinationImage
                src={image.signedUrl}
                alt={
                  image.altText.trim().length > 1
                    ? image.altText
                    : destination.name
                }
                sizes="(max-width:767px) 100vw, 52vw"
                highPriority
                className={styles.detailPhoto}
              />
            )}
            <div className={styles.facts}>
              <p className={styles.kicker}>
                <Link href="/en/destinations">
                  {ENGLISH_DESTINATION_COPY.detail.breadcrumb}
                </Link>{" "}
                · {destination.categoryName}
              </p>
              <h1>{destination.name}</h1>
              <dl>
                {(price || destination.priceNote) && (
                  <div>
                    <dt>{ENGLISH_DESTINATION_COPY.detail.entranceFeeLabel}</dt>
                    <dd>
                      {price && <strong>{price}</strong>}
                      {destination.priceNote && (
                        <span>{destination.priceNote}</span>
                      )}
                    </dd>
                  </div>
                )}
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
          </header>
          <div className={styles.story}>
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
        </div>
        <section className={styles.questions}>
          <h2>{ENGLISH_DESTINATION_COPY.detail.questionsHeading}</h2>
          <EnglishOfficialContactCta
            whatsappHref={contactData.whatsappHref}
            copy={PUBLIC_DICTIONARIES.en.home.contact}
          />
        </section>
      </article>
    </PublicShell>
  );
}
