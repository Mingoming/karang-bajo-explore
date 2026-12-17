import { Check } from "lucide-react";
import type { Metadata } from "next";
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
import { PublicShell } from "@/components/public/public-shell";
import {
  getPublicEnglishHomestayPath,
  PUBLIC_ENGLISH_HOMESTAYS_PATH,
} from "@/config/public-routes";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import {
  getPublishedEnglishHomestayBySlug,
  getPublishedEnglishHomestayMetadata,
  getPublishedEnglishHomestays,
} from "@/features/public-homestays/english-data";
import {
  ENGLISH_HOMESTAY_COPY,
  formatEnglishHomestayPrice,
} from "@/features/public-homestays/english-model";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = dictionary.pages;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const homestay = await getPublishedEnglishHomestayMetadata(slug);
  if (!homestay) {
    return buildPublicMetadata({
      title: ENGLISH_HOMESTAY_COPY.detail.metadataUnavailableTitle,
      description: ENGLISH_HOMESTAY_COPY.detail.metadataUnavailableDescription,
      noIndex: true,
      openGraphLocale: "en_US",
    });
  }
  return buildPublicMetadata({
    title: homestay.name,
    description: homestay.description,
    openGraphLocale: "en_US",
  });
}

export default async function EnglishHomestayDetailPage({ params }: Props) {
  const { slug } = await params;
  const result = await getPublishedEnglishHomestayBySlug(slug);
  if (result.kind !== "ready") {
    if (result.kind === "not-found") notFound();
    throw new Error("PUBLIC_ENGLISH_HOMESTAY_DETAIL_UNAVAILABLE");
  }
  const homestay = result.homestay;
  if (!homestay.primaryImage) notFound();
  const [contactResult, list] = await Promise.all([
    getEnglishPublicShellData(),
    getPublishedEnglishHomestays(),
  ]);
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
            href: PUBLIC_ENGLISH_HOMESTAYS_PATH,
            label: ENGLISH_HOMESTAY_COPY.detail.breadcrumb,
          }}
          tag={ENGLISH_HOMESTAY_COPY.list.eyebrow}
          title={homestay.name}
          summary={homestay.description}
          photo={{
            media: homestay.primaryImage,
            name: homestay.name,
            slug: homestay.slug,
          }}
        />
        <FactCards
          label={copy.facts}
          facts={[
            {
              label: ENGLISH_HOMESTAY_COPY.detail.priceLabel,
              value: formatEnglishHomestayPrice(homestay.pricePerNight),
              note: homestay.priceNote,
            },
            Boolean(homestay.address) && {
              label: ENGLISH_HOMESTAY_COPY.detail.addressLabel,
              value: homestay.address,
            },
            Boolean(homestay.ownerName) && {
              label: ENGLISH_HOMESTAY_COPY.detail.ownerLabel,
              value: homestay.ownerName,
            },
            Boolean(homestay.phone) && {
              label: ENGLISH_HOMESTAY_COPY.detail.phoneLabel,
              value: homestay.phone,
            },
            homestay.latitude !== null &&
              homestay.longitude !== null && {
                label: copy.coordinates,
                value: formatCoordinates(homestay.latitude, homestay.longitude),
              },
          ]}
        >
          {homestay.googleMapsUrl && (
            <div className={styles.factActions}>
              <MapsLink
                href={homestay.googleMapsUrl}
                label={ENGLISH_HOMESTAY_COPY.detail.googleMapsLabel}
                newTab={copy.newTab}
              />
            </div>
          )}
        </FactCards>
        <Story eyebrow={ENGLISH_HOMESTAY_COPY.list.title}>
          <StorySection
            id="homestay-about"
            title={ENGLISH_HOMESTAY_COPY.detail.aboutHeading}
          >
            <p>{homestay.description}</p>
          </StorySection>
          {homestay.facilities.length > 0 && (
            <StorySection
              id="homestay-facilities"
              title={ENGLISH_HOMESTAY_COPY.detail.facilitiesHeading}
            >
              <ul className={styles.ticks}>
                {homestay.facilities.map((facility) => (
                  <li key={facility}>
                    <Check aria-hidden="true" />
                    {facility}
                  </li>
                ))}
              </ul>
            </StorySection>
          )}
          <PhotoGallery
            id="homestay-gallery"
            title={ENGLISH_HOMESTAY_COPY.detail.galleryHeading}
            images={homestay.gallery}
            primaryImageId={homestay.primaryImage.id}
          />
        </Story>
        {list.kind === "ready" && (
          <MoreItems
            dictionary={dictionary}
            action={dictionary.home.explore.staysAction}
            href={PUBLIC_ENGLISH_HOMESTAYS_PATH}
          >
            {list.homestays
              .filter((other) => other.slug !== homestay.slug)
              .slice(0, 4)
              .map((other) => (
                <ItemCard
                  key={other.id}
                  href={getPublicEnglishHomestayPath(other.slug)}
                  image={other.primaryImage}
                  slug={other.slug}
                  meta={formatEnglishHomestayPrice(other.pricePerNight)}
                  title={other.name}
                  text={other.description}
                />
              ))}
          </MoreItems>
        )}
        <AskBand
          dictionary={dictionary}
          title={ENGLISH_HOMESTAY_COPY.detail.questionsHeading}
          description={ENGLISH_HOMESTAY_COPY.detail.questionsDescription}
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
