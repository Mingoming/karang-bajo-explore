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
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { formatRupiah } from "@/features/public-content/model";
import {
  getPublishedHomestay,
  getPublishedHomestayMetadata,
  getPublishedHomestays,
} from "@/features/public-domains/data";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.id;
const copy = dictionary.pages;

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublishedHomestayMetadata(slug);

  if (!item) {
    return buildPublicMetadata({
      title: "Homestay tidak ditemukan",
      description:
        "Homestay yang diminta tidak tersedia atau belum diterbitkan.",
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
    getPublishedHomestay((await params).slug),
    getPublishedHomestays(),
  ]);
  if (result.kind === "not-found") notFound();
  if (result.kind === "error") throw new Error("PUBLIC_HOMESTAY_UNAVAILABLE");
  const item = result.item;

  return (
    <article className={styles.page}>
      <DetailHero
        breadcrumbLabel={copy.breadcrumb}
        parent={{ href: "/homestay", label: "Semua homestay" }}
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
          {
            label: "Harga",
            value: `${formatRupiah(item.pricePerNight)} per malam`,
            note: item.priceNote,
          },
          Boolean(item.address) && { label: "Alamat", value: item.address },
          Boolean(item.ownerName || item.phone) && {
            label: "Kontak",
            value: [item.ownerName, item.phone].filter(Boolean).join("\n"),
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
              label="Buka lokasi homestay di Google Maps"
              newTab={copy.newTab}
            />
          </div>
        )}
      </FactCards>
      <Story eyebrow="Homestay">
        <StorySection id="tentang-homestay" title="Tentang homestay">
          <p>{item.description}</p>
        </StorySection>
        {item.facilities.length > 0 && (
          <StorySection id="fasilitas" title="Fasilitas">
            <ul className={styles.ticks}>
              {item.facilities.map((facility) => (
                <li key={facility}>
                  <Check aria-hidden="true" />
                  {facility}
                </li>
              ))}
            </ul>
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
          action="Semua homestay"
          href="/homestay"
        >
          {list.items
            .filter((other) => other.slug !== item.slug)
            .slice(0, 4)
            .map((other) => (
              <ItemCard
                key={other.id}
                href={`/homestay/${encodeURIComponent(other.slug)}`}
                image={other.primaryImage}
                slug={other.slug}
                meta={`${formatRupiah(other.pricePerNight)} per malam`}
                title={other.title}
                text={other.summary}
              />
            ))}
        </MoreItems>
      )}
      <AskBand
        dictionary={dictionary}
        title="Ingin menginap? Tanya ketersediaan kamar."
      >
        <OfficialContactCta guide compact />
      </AskBand>
    </article>
  );
}
