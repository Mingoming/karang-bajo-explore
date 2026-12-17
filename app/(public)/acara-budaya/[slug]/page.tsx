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
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import {
  formatPublicEventSchedule,
  getPublishedCulturalEvent,
  getPublishedCulturalEventMetadata,
} from "@/features/public-domains/data";
import { getEventStatus } from "@/features/public-content/event-status";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.id;
const copy = dictionary.pages;

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublishedCulturalEventMetadata(slug);

  if (!item) {
    return buildPublicMetadata({
      title: "Acara budaya tidak ditemukan",
      description:
        "Acara budaya yang diminta tidak tersedia atau belum diterbitkan.",
      noIndex: true,
    });
  }

  return buildPublicMetadata({
    title: item.title,
    description: item.description,
  });
}
export default async function Page({ params }: Props) {
  const result = await getPublishedCulturalEvent((await params).slug);
  if (result.kind === "not-found") notFound();
  if (result.kind === "error") throw new Error("PUBLIC_EVENT_UNAVAILABLE");
  const item = result.item;
  const status = getEventStatus(item);

  return (
    <article className={styles.page}>
      <DetailHero
        breadcrumbLabel={copy.breadcrumb}
        parent={{ href: "/acara-budaya", label: "Semua acara" }}
        tag={status && dictionary.home.explore.eventStatus[status]}
        title={item.title}
        summary={item.summary}
        photo={{
          media: item.primaryImage,
          name: item.title,
          slug: item.slug,
        }}
      />
      <FactCards
        label={copy.facts}
        facts={[
          {
            label: "Mulai",
            value: formatPublicEventSchedule(item.startAt, item.allDay),
            note: item.dateNote,
          },
          Boolean(item.endAt) && {
            label: "Selesai",
            value: formatPublicEventSchedule(item.endAt!, item.allDay),
          },
          Boolean(item.locationName || item.address) && {
            label: "Tempat",
            value: item.locationName ?? item.address,
            note: item.locationName ? item.address : null,
          },
          item.latitude !== null &&
            item.longitude !== null && {
              label: copy.coordinates,
              value: formatCoordinates(item.latitude, item.longitude),
            },
        ]}
      >
        {item.googleMapsUrl && (
          <div className={styles.factActions}>
            <MapsLink
              href={item.googleMapsUrl}
              label="Buka lokasi acara di Google Maps"
              newTab={copy.newTab}
            />
          </div>
        )}
      </FactCards>
      <Story eyebrow={item.eyebrow}>
        <StorySection id="tentang-acara" title="Tentang acara">
          <p>{item.description}</p>
        </StorySection>
        {(item.visitorInformation || item.organizer || item.contactPhone) && (
          <StorySection id="informasi-pengunjung" title="Informasi pengunjung">
            {item.visitorInformation && <p>{item.visitorInformation}</p>}
            {item.organizer && <p>Penyelenggara: {item.organizer}</p>}
            {item.contactPhone && <p>Kontak: {item.contactPhone}</p>}
          </StorySection>
        )}
        <PhotoGallery
          id="galeri-konten"
          title="Galeri"
          images={item.gallery}
          primaryImageId={item.primaryImage?.id ?? null}
        />
      </Story>
      <AskBand
        dictionary={dictionary}
        title="Ingin hadir? Tanya jadwalnya ke desa."
      >
        <OfficialContactCta guide compact />
      </AskBand>
    </article>
  );
}
