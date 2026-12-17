import { Check } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";

import styles from "@/components/public/explore.module.css";
import {
  AskBand,
  DetailHero,
  FactCards,
  PhotoGallery,
  Story,
  StorySection,
} from "@/components/public/page-parts";
import { PublicShell } from "@/components/public/public-shell";
import {
  getPublicEnglishDestinationPath,
  PUBLIC_ENGLISH_TOURISM_PACKAGES_PATH,
} from "@/config/public-routes";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import {
  getPublishedEnglishTourismPackageBySlug,
  getPublishedEnglishTourismPackageMetadata,
} from "@/features/public-tourism-packages/english-data";
import {
  ENGLISH_TOURISM_PACKAGE_COPY,
  formatEnglishTourismPackagePrice,
  getEnglishTourismPackageTypeLabel,
} from "@/features/public-tourism-packages/english-model";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = dictionary.pages;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tourismPackage = await getPublishedEnglishTourismPackageMetadata(slug);

  if (!tourismPackage) {
    return buildPublicMetadata({
      title: ENGLISH_TOURISM_PACKAGE_COPY.detail.metadataUnavailableTitle,
      description:
        ENGLISH_TOURISM_PACKAGE_COPY.detail.metadataUnavailableDescription,
      noIndex: true,
      openGraphLocale: "en_US",
    });
  }

  return buildPublicMetadata({
    title: tourismPackage.title,
    description: tourismPackage.description,
    openGraphLocale: "en_US",
  });
}

export default async function EnglishTourismPackageDetailPage({
  params,
}: Props) {
  const { slug } = await params;
  const result = await getPublishedEnglishTourismPackageBySlug(slug);

  if (result.kind !== "ready") {
    if (result.kind === "not-found") notFound();
    throw new Error("PUBLIC_ENGLISH_TOURISM_PACKAGE_DETAIL_UNAVAILABLE");
  }

  const tourismPackage = result.tourismPackage;
  if (!tourismPackage.primaryImage) notFound();
  const contactResult = await getEnglishPublicShellData();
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
            href: PUBLIC_ENGLISH_TOURISM_PACKAGES_PATH,
            label: ENGLISH_TOURISM_PACKAGE_COPY.detail.breadcrumb,
          }}
          tag={getEnglishTourismPackageTypeLabel(tourismPackage.packageType)}
          title={tourismPackage.name}
          summary={tourismPackage.summary}
          photo={{
            media: tourismPackage.primaryImage,
            name: tourismPackage.name,
            slug: tourismPackage.slug,
          }}
        />
        <FactCards
          label={copy.facts}
          facts={[
            {
              label: ENGLISH_TOURISM_PACKAGE_COPY.detail.durationLabel,
              value: `${tourismPackage.durationValue} ${tourismPackage.durationUnit}`,
            },
            {
              label: ENGLISH_TOURISM_PACKAGE_COPY.detail.priceLabel,
              value: formatEnglishTourismPackagePrice(tourismPackage.price),
              note: tourismPackage.priceNote,
            },
            {
              label: ENGLISH_TOURISM_PACKAGE_COPY.detail.packageTypeLabel,
              value: getEnglishTourismPackageTypeLabel(
                tourismPackage.packageType,
              ),
            },
            Boolean(tourismPackage.souvenir) && {
              label: ENGLISH_TOURISM_PACKAGE_COPY.detail.souvenirHeading,
              value: tourismPackage.souvenir,
            },
          ]}
        />
        <Story eyebrow={ENGLISH_TOURISM_PACKAGE_COPY.list.eyebrow}>
          <StorySection
            id="tourism-package-about"
            title={ENGLISH_TOURISM_PACKAGE_COPY.detail.aboutHeading}
          >
            <p>{tourismPackage.description}</p>
          </StorySection>
          {tourismPackage.includedFacilities.length > 0 && (
            <StorySection
              id="tourism-package-facilities"
              title={ENGLISH_TOURISM_PACKAGE_COPY.detail.facilitiesHeading}
            >
              <ul className={styles.ticks}>
                {tourismPackage.includedFacilities.map((facility) => (
                  <li key={facility}>
                    <Check aria-hidden="true" />
                    {facility}
                  </li>
                ))}
              </ul>
            </StorySection>
          )}
          <StorySection
            id="tourism-package-itinerary"
            title={ENGLISH_TOURISM_PACKAGE_COPY.detail.itineraryHeading}
          >
            <ol className={styles.stops}>
              {tourismPackage.itinerary.map((destination, index) => (
                <li key={destination.id}>
                  <p className={styles.hand} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <Link
                    href={getPublicEnglishDestinationPath(
                      destination.destinationSlug,
                    )}
                  >
                    {destination.destinationName}
                  </Link>
                </li>
              ))}
            </ol>
          </StorySection>
          <PhotoGallery
            id="tourism-package-gallery"
            title={ENGLISH_TOURISM_PACKAGE_COPY.detail.galleryHeading}
            images={tourismPackage.gallery}
            primaryImageId={tourismPackage.primaryImage.id}
          />
        </Story>
        <AskBand
          dictionary={dictionary}
          title={ENGLISH_TOURISM_PACKAGE_COPY.detail.questionsHeading}
          description={ENGLISH_TOURISM_PACKAGE_COPY.detail.questionsDescription}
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
