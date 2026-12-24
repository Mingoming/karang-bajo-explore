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
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import {
  getPublishedDestinationBySlug,
  getPublishedDestinationMetadata,
  getPublishedDestinations,
} from "@/features/public-destinations/data";
import { formatDestinationPrice } from "@/features/public-destinations/model";
import { getPublishedTraditionalHouses } from "@/features/public-domains/data";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.id;
const copy = dictionary.pages;

type DestinationDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: DestinationDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const destination = await getPublishedDestinationMetadata(slug);

  if (!destination) {
    return buildPublicMetadata({
      title: "Destinasi tidak ditemukan",
      description:
        "Destinasi yang diminta tidak tersedia atau belum diterbitkan.",
      noIndex: true,
    });
  }

  return buildPublicMetadata({
    title: destination.name,
    description: destination.summary,
  });
}

export default async function DestinationDetailPage({
  params,
}: DestinationDetailPageProps) {
  const { slug } = await params;
  const [result, list, houses] = await Promise.all([
    getPublishedDestinationBySlug(slug),
    getPublishedDestinations(),
    getPublishedTraditionalHouses(),
  ]);
  if (result.kind === "not-found") notFound();
  if (result.kind !== "ready") {
    throw new Error("PUBLIC_DESTINATION_DETAIL_UNAVAILABLE");
  }

  const { destination } = result;
  const house =
    houses.kind === "ready"
      ? houses.items.find(
          ({ linkedDestinationId }) => linkedDestinationId === destination.id,
        )
      : undefined;
  const price = formatDestinationPrice(destination.entranceFee);

  return (
    <article className={styles.page}>
      <DetailHero
        breadcrumbLabel={copy.breadcrumb}
        parent={{ href: "/destinasi", label: "Semua destinasi" }}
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
        label={copy.facts}
        facts={[
          { label: "Lokasi", value: "Desa Karang Bajo, Bayan, Lombok Utara" },
          {
            label: "Biaya masuk",
            value:
              price ??
              destination.priceNote ??
              "Informasi biaya belum tersedia.",
            note: price ? destination.priceNote : null,
          },
          Boolean(destination.openingHours) && {
            label: "Jam kunjungan",
            value: destination.openingHours,
          },
          Boolean(destination.contactName || destination.contactPhone) && {
            label: "Kontak",
            value: [destination.contactName, destination.contactPhone]
              .filter(Boolean)
              .join("\n"),
          },
        ]}
      >
        <DestinationLocationSummary destination={destination} />
        {house && (
          <div className={styles.factActions}>
            <Link
              href={`/rumah-adat/${house.slug}`}
              className={pill("outline")}
            >
              {copy.houseStory}
            </Link>
          </div>
        )}
      </FactCards>
      <Story eyebrow={destination.categoryName}>
        <StorySection id="tentang-destinasi" title="Tentang destinasi">
          <p>{destination.description}</p>
        </StorySection>
        {destination.history && (
          <StorySection id="sejarah-destinasi" title="Sejarah">
            <p>{destination.history}</p>
          </StorySection>
        )}
        {destination.facilities.length > 0 && (
          <StorySection id="fasilitas-destinasi" title="Fasilitas">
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
          id="galeri-destinasi"
          title="Galeri"
          images={destination.gallery}
          primaryImageId={destination.primaryImage?.id ?? null}
        />
      </Story>
      <DestinationMap
        destination={destination}
        locale="id"
        href={`/destinasi/${destination.slug}`}
        heading="Lokasi"
        description="Titik di peta menunjukkan letak tempat ini."
      />
      {list.kind === "ready" && (
        <MoreItems
          dictionary={dictionary}
          action="Semua destinasi"
          href="/destinasi"
        >
          {list.destinations
            .filter((other) => other.slug !== destination.slug)
            .slice(0, 4)
            .map((other) => (
              <ItemCard
                key={other.id}
                href={`/destinasi/${encodeURIComponent(other.slug)}`}
                image={other.primaryImage}
                slug={other.slug}
                status={other.categoryName}
                meta={formatDestinationPrice(other.entranceFee)}
                title={other.name}
                text={other.summary}
              />
            ))}
        </MoreItems>
      )}
      <AskBand
        dictionary={dictionary}
        title="Ada pertanyaan tentang kunjungan?"
      >
        <OfficialContactCta guide compact />
      </AskBand>
    </article>
  );
}
