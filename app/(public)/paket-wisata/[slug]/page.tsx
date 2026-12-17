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
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { formatRupiah } from "@/features/public-content/model";
import {
  getPublishedPackage,
  getPublishedPackageMetadata,
} from "@/features/public-domains/data";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.id;
const copy = dictionary.pages;

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublishedPackageMetadata(slug);

  if (!item) {
    return buildPublicMetadata({
      title: "Paket wisata tidak ditemukan",
      description:
        "Paket wisata yang diminta tidak tersedia atau belum diterbitkan.",
      noIndex: true,
    });
  }

  return buildPublicMetadata({
    title: item.title,
    description: item.description,
  });
}
export default async function Page({ params }: Props) {
  const result = await getPublishedPackage((await params).slug);
  if (result.kind === "not-found") notFound();
  if (result.kind === "error") throw new Error("PUBLIC_PACKAGE_UNAVAILABLE");
  const item = result.item;

  return (
    <article className={styles.page}>
      <DetailHero
        breadcrumbLabel={copy.breadcrumb}
        parent={{ href: "/paket-wisata", label: "Semua paket" }}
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
            label: "Durasi",
            value: `${item.durationValue} ${item.durationUnit}`,
          },
          {
            label: "Harga",
            value: formatRupiah(item.price),
            note: item.priceNote,
          },
          { label: "Jenis", value: item.packageType },
          Boolean(item.souvenir) && { label: "Suvenir", value: item.souvenir },
        ]}
      />
      <Story eyebrow="Isi paket">
        <StorySection id="tentang-paket" title="Tentang paket">
          <p>{item.description}</p>
        </StorySection>
        {item.facilities.length > 0 && (
          <StorySection id="fasilitas" title="Sudah termasuk">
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
        <StorySection id="urutan-destinasi" title="Urutan destinasi">
          {item.itinerary.length > 0 ? (
            <ol className={styles.stops}>
              {item.itinerary.map((destination, index) => (
                <li key={destination.id}>
                  <p className={styles.hand} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <Link href={`/destinasi/${destination.slug}`}>
                    {destination.name}
                  </Link>
                  {destination.notes && <p>{destination.notes}</p>}
                </li>
              ))}
            </ol>
          ) : (
            <p>Belum ada destinasi terbit yang dapat ditampilkan.</p>
          )}
        </StorySection>
        <PhotoGallery
          id="galeri-konten"
          title="Galeri"
          images={item.gallery}
          primaryImageId={item.primaryImage?.id ?? null}
        />
      </Story>
      <AskBand
        dictionary={dictionary}
        title="Ingin ikut paket ini? Tanya desa."
      >
        <OfficialContactCta guide compact />
      </AskBand>
    </article>
  );
}
