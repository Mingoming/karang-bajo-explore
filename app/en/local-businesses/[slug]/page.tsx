import type { Metadata } from "next";
import { notFound } from "next/navigation";

import styles from "@/components/public/explore.module.css";
import {
  AskBand,
  DetailHero,
  FactCards,
  formatCoordinates,
  MapsLink,
  PhotoGallery,
  Story,
  StorySection,
} from "@/components/public/page-parts";
import { PublicShell } from "@/components/public/public-shell";
import { PUBLIC_ENGLISH_UMKMS_PATH } from "@/config/public-routes";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import {
  getPublishedEnglishUmkmBySlug,
  getPublishedEnglishUmkmMetadata,
} from "@/features/public-umkms/english-data";
import { ENGLISH_UMKM_COPY } from "@/features/public-umkms/english-model";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = dictionary.pages;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const umkm = await getPublishedEnglishUmkmMetadata(slug);
  if (!umkm) {
    return buildPublicMetadata({
      title: ENGLISH_UMKM_COPY.detail.metadataUnavailableTitle,
      description: ENGLISH_UMKM_COPY.detail.metadataUnavailableDescription,
      noIndex: true,
      openGraphLocale: "en_US",
    });
  }
  return buildPublicMetadata({
    title: umkm.name,
    description: umkm.description,
    openGraphLocale: "en_US",
  });
}

export default async function EnglishUmkmDetailPage({ params }: Props) {
  const { slug } = await params;
  const result = await getPublishedEnglishUmkmBySlug(slug);
  if (result.kind !== "ready") {
    if (result.kind === "not-found") notFound();
    throw new Error("PUBLIC_ENGLISH_UMKM_DETAIL_UNAVAILABLE");
  }
  const umkm = result.umkm;
  if (!umkm.primaryImage) notFound();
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
            href: PUBLIC_ENGLISH_UMKMS_PATH,
            label: ENGLISH_UMKM_COPY.detail.breadcrumb,
          }}
          tag={umkm.category}
          title={umkm.businessName}
          summary={umkm.description}
          photo={{
            media: umkm.primaryImage,
            name: umkm.businessName,
            slug: umkm.slug,
          }}
        />
        <FactCards
          label={copy.facts}
          facts={[
            {
              label: ENGLISH_UMKM_COPY.detail.categoryLabel,
              value: umkm.category,
            },
            Boolean(umkm.address) && {
              label: ENGLISH_UMKM_COPY.detail.addressLabel,
              value: umkm.address,
            },
            Boolean(umkm.ownerName) && {
              label: ENGLISH_UMKM_COPY.detail.ownerLabel,
              value: umkm.ownerName,
            },
            Boolean(umkm.contactName) && {
              label: ENGLISH_UMKM_COPY.detail.contactNameLabel,
              value: umkm.contactName,
            },
            Boolean(umkm.contactPhone) && {
              label: ENGLISH_UMKM_COPY.detail.phoneLabel,
              value: umkm.contactPhone,
            },
            Boolean(umkm.contactWhatsapp) && {
              label: ENGLISH_UMKM_COPY.detail.whatsappLabel,
              value: umkm.contactWhatsapp,
            },
            umkm.latitude !== null &&
              umkm.longitude !== null && {
                label: copy.coordinates,
                value: formatCoordinates(umkm.latitude, umkm.longitude),
              },
          ]}
        >
          {umkm.googleMapsUrl && (
            <div className={styles.factActions}>
              <MapsLink
                href={umkm.googleMapsUrl}
                label={ENGLISH_UMKM_COPY.detail.googleMapsLabel}
                newTab={copy.newTab}
              />
            </div>
          )}
        </FactCards>
        <Story eyebrow={ENGLISH_UMKM_COPY.list.eyebrow}>
          <StorySection
            id="umkm-about"
            title={ENGLISH_UMKM_COPY.detail.aboutHeading}
          >
            <p>{umkm.description}</p>
          </StorySection>
          <PhotoGallery
            id="umkm-gallery"
            title={ENGLISH_UMKM_COPY.detail.galleryHeading}
            images={umkm.gallery}
            primaryImageId={umkm.primaryImage.id}
          />
        </Story>
        <AskBand
          dictionary={dictionary}
          title={ENGLISH_UMKM_COPY.detail.questionsHeading}
          description={ENGLISH_UMKM_COPY.detail.questionsDescription}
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
