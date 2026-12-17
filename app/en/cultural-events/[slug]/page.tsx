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
import { PUBLIC_ENGLISH_CULTURAL_EVENTS_PATH } from "@/config/public-routes";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import {
  getPublishedEnglishCulturalEventBySlug,
  getPublishedEnglishCulturalEventMetadata,
} from "@/features/public-cultural-events/english-data";
import {
  ENGLISH_CULTURAL_EVENT_COPY,
  formatEnglishCulturalEventSchedule,
} from "@/features/public-cultural-events/english-model";
import { getEventStatus } from "@/features/public-content/event-status";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = dictionary.pages;

type CulturalEventDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: CulturalEventDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getPublishedEnglishCulturalEventMetadata(slug);

  if (!event) {
    return buildPublicMetadata({
      title: ENGLISH_CULTURAL_EVENT_COPY.detail.metadataUnavailableTitle,
      description:
        ENGLISH_CULTURAL_EVENT_COPY.detail.metadataUnavailableDescription,
      noIndex: true,
      openGraphLocale: "en_US",
    });
  }

  return buildPublicMetadata({
    title: event.title,
    description: event.description,
    openGraphLocale: "en_US",
  });
}

export default async function EnglishCulturalEventDetailPage({
  params,
}: CulturalEventDetailPageProps) {
  const { slug } = await params;
  const result = await getPublishedEnglishCulturalEventBySlug(slug);

  if (result.kind !== "ready") {
    if (result.kind === "not-found") notFound();
    throw new Error("PUBLIC_ENGLISH_CULTURAL_EVENT_DETAIL_UNAVAILABLE");
  }

  const event = result.event;
  if (!event.primaryImage) notFound();

  const contactResult = await getEnglishPublicShellData();
  const contactData =
    contactResult.kind === "ready"
      ? contactResult.data
      : { whatsappHref: null, externalLinks: [] };
  const start = formatEnglishCulturalEventSchedule(event.startAt, event.allDay);
  const end = formatEnglishCulturalEventSchedule(event.endAt, event.allDay);

  const status = getEventStatus(event);

  return (
    <PublicShell locale="en" englishContactData={contactResult}>
      <article className={styles.page}>
        <DetailHero
          breadcrumbLabel={copy.breadcrumb}
          parent={{
            href: PUBLIC_ENGLISH_CULTURAL_EVENTS_PATH,
            label: ENGLISH_CULTURAL_EVENT_COPY.detail.breadcrumb,
          }}
          tag={status && dictionary.home.explore.eventStatus[status]}
          title={event.title}
          summary={event.summary}
          photo={{
            media: event.primaryImage,
            name: event.title,
            slug: event.slug,
          }}
        />
        <FactCards
          label={copy.facts}
          facts={[
            {
              label: ENGLISH_CULTURAL_EVENT_COPY.detail.startLabel,
              value:
                start ?? ENGLISH_CULTURAL_EVENT_COPY.detail.scheduleUnavailable,
              note: event.dateNote,
            },
            Boolean(end) && {
              label: ENGLISH_CULTURAL_EVENT_COPY.detail.endLabel,
              value: end,
            },
            Boolean(event.locationName) && {
              label: ENGLISH_CULTURAL_EVENT_COPY.detail.locationHeading,
              value: event.locationName,
            },
            Boolean(event.address) && {
              label: ENGLISH_CULTURAL_EVENT_COPY.detail.addressLabel,
              value: event.address,
            },
            event.latitude !== null &&
              event.longitude !== null && {
                label: copy.coordinates,
                value: formatCoordinates(event.latitude, event.longitude),
              },
          ]}
        >
          {event.googleMapsUrl && (
            <div className={styles.factActions}>
              <MapsLink
                href={event.googleMapsUrl}
                label={ENGLISH_CULTURAL_EVENT_COPY.detail.googleMapsLabel}
                newTab={copy.newTab}
              />
            </div>
          )}
        </FactCards>
        <Story
          eyebrow={event.eventType ?? ENGLISH_CULTURAL_EVENT_COPY.list.eyebrow}
        >
          <StorySection
            id="cultural-event-about"
            title={ENGLISH_CULTURAL_EVENT_COPY.detail.aboutHeading}
          >
            <p>{event.description}</p>
          </StorySection>
          {(event.visitorInformation ||
            event.organizer ||
            event.contactPhone) && (
            <StorySection
              id="cultural-event-visitor-information"
              title={ENGLISH_CULTURAL_EVENT_COPY.detail.visitorHeading}
            >
              {event.visitorInformation && <p>{event.visitorInformation}</p>}
              {event.organizer && (
                <p>
                  {ENGLISH_CULTURAL_EVENT_COPY.detail.organizerLabel}:{" "}
                  {event.organizer}
                </p>
              )}
              {event.contactPhone && (
                <p>
                  {ENGLISH_CULTURAL_EVENT_COPY.detail.contactLabel}:{" "}
                  {event.contactPhone}
                </p>
              )}
            </StorySection>
          )}
          <PhotoGallery
            id="cultural-event-gallery"
            title={ENGLISH_CULTURAL_EVENT_COPY.detail.galleryHeading}
            images={event.gallery}
            primaryImageId={event.primaryImage.id}
          />
        </Story>
        <AskBand
          dictionary={dictionary}
          title={ENGLISH_CULTURAL_EVENT_COPY.detail.questionsHeading}
          description={ENGLISH_CULTURAL_EVENT_COPY.detail.questionsDescription}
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
