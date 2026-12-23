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
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getPublishedDestinations } from "@/features/public-destinations/data";
import {
  getPublishedTraditionalHouse,
  getPublishedTraditionalHouseMetadata,
  getPublishedTraditionalHouses,
} from "@/features/public-domains/data";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.id;
const copy = dictionary.pages;

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublishedTraditionalHouseMetadata(slug);

  if (!item) {
    return buildPublicMetadata({
      title: "Rumah adat tidak ditemukan",
      description:
        "Rumah adat yang diminta tidak tersedia atau belum diterbitkan.",
      noIndex: true,
    });
  }

  return buildPublicMetadata({
    title: item.title,
    description: item.description,
  });
}
export default async function Page({ params }: Props) {
  const [result, list] = await Promise.all([
    getPublishedTraditionalHouse((await params).slug),
    getPublishedTraditionalHouses(),
  ]);
  if (result.kind === "not-found") notFound();
  if (result.kind === "error") throw new Error("PUBLIC_HOUSE_UNAVAILABLE");
  const item = result.item;
  const destinations = item.linkedDestinationId
    ? await getPublishedDestinations()
    : null;
  const destination =
    destinations?.kind === "ready"
      ? destinations.destinations.find(
          ({ id }) => id === item.linkedDestinationId,
        )
      : undefined;

  return (
    <article className={styles.page}>
      <DetailHero
        breadcrumbLabel={copy.breadcrumb}
        parent={{ href: "/rumah-adat", label: "Semua rumah adat" }}
        tag={item.eyebrow}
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
          Boolean(item.locationName) && {
            label: "Lokasi",
            value: item.locationName,
          },
          item.latitude !== null &&
            item.longitude !== null && {
              label: copy.coordinates,
              value: formatCoordinates(item.latitude, item.longitude),
            },
        ]}
      >
        {(item.googleMapsUrl || destination) && (
          <div className={styles.factActions}>
            {destination && (
              <Link href={`/destinasi/${destination.slug}`} className={pill()}>
                {copy.visitPlace}
              </Link>
            )}
            {item.googleMapsUrl && (
              <MapsLink
                href={item.googleMapsUrl}
                label="Buka lokasi rumah adat di Google Maps"
                newTab={copy.newTab}
              />
            )}
          </div>
        )}
      </FactCards>
      <Story eyebrow="Rumah adat">
        <StorySection id="deskripsi" title="Deskripsi">
          <p>{item.description}</p>
        </StorySection>
        {item.history && (
          <StorySection id="sejarah" title="Sejarah">
            <p>{item.history}</p>
          </StorySection>
        )}
        {item.culturalSignificance && (
          <StorySection id="makna-budaya" title="Makna budaya">
            <p>{item.culturalSignificance}</p>
          </StorySection>
        )}
        {item.visitorInformation && (
          <StorySection id="informasi-kunjungan" title="Informasi kunjungan">
            <p>{item.visitorInformation}</p>
          </StorySection>
        )}
        <PhotoGallery
          id="galeri-konten"
          title="Galeri"
          images={item.gallery}
          primaryImageId={item.primaryImage?.id ?? null}
        />
      </Story>
      {list.kind === "ready" && (
        <MoreItems
          dictionary={dictionary}
          action="Semua rumah adat"
          href="/rumah-adat"
        >
          {list.items
            .filter((other) => other.slug !== item.slug)
            .slice(0, 4)
            .map((other) => (
              <ItemCard
                key={other.id}
                href={`/rumah-adat/${encodeURIComponent(other.slug)}`}
                image={other.primaryImage}
                slug={other.slug}
                meta={other.locationName}
                title={other.title}
                text={other.summary}
              />
            ))}
        </MoreItems>
      )}
      <AskBand
        dictionary={dictionary}
        title="Ingin berkunjung? Tanya desa dulu."
      >
        <OfficialContactCta guide compact />
      </AskBand>
    </article>
  );
}
