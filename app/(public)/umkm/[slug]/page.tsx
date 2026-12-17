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
  getPublishedUmkm,
  getPublishedUmkmMetadata,
} from "@/features/public-domains/data";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.id;
const copy = dictionary.pages;

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublishedUmkmMetadata(slug);

  if (!item) {
    return buildPublicMetadata({
      title: "UMKM tidak ditemukan",
      description: "UMKM yang diminta tidak tersedia atau belum diterbitkan.",
      noIndex: true,
    });
  }

  return buildPublicMetadata({
    title: item.title,
    description: item.description,
  });
}
export default async function Page({ params }: Props) {
  const result = await getPublishedUmkm((await params).slug);
  if (result.kind === "not-found") notFound();
  if (result.kind === "error") throw new Error("PUBLIC_UMKM_UNAVAILABLE");
  const item = result.item;

  return (
    <article className={styles.page}>
      <DetailHero
        breadcrumbLabel={copy.breadcrumb}
        parent={{ href: "/umkm", label: "Semua UMKM" }}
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
          Boolean(item.address) && { label: "Alamat", value: item.address },
          Boolean(
            item.contactName || item.contactPhone || item.contactWhatsapp,
          ) && {
            label: "Kontak",
            value: [item.contactName, item.contactPhone, item.contactWhatsapp]
              .filter(Boolean)
              .join("\n"),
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
              label="Buka lokasi UMKM di Google Maps"
              newTab={copy.newTab}
            />
          </div>
        )}
      </FactCards>
      <Story eyebrow="Usaha lokal">
        <StorySection id="tentang-usaha" title="Tentang usaha">
          <p>{item.description}</p>
        </StorySection>
        <PhotoGallery
          id="galeri-konten"
          title="Galeri"
          images={item.gallery}
          primaryImageId={item.primaryImage?.id ?? null}
        />
      </Story>
      <AskBand dictionary={dictionary} title="Ingin mampir? Tanya desa dulu.">
        <OfficialContactCta guide compact />
      </AskBand>
    </article>
  );
}
