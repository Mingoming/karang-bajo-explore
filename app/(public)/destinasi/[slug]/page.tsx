import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buildPublicMetadata } from "@/features/seo/public-metadata";

import { DestinationGallery } from "@/components/public/destination-gallery";
import { DestinationLocationSummary } from "@/components/public/destination-location-summary";
import { DestinationMap } from "@/components/public/destination-map";
import { DestinationPhoto } from "@/components/public/destination-photo";
import styles from "@/components/public/guide.module.css";
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import {
  getPublishedDestinationBySlug,
  getPublishedDestinationMetadata,
} from "@/features/public-destinations/data";
import { formatDestinationPrice } from "@/features/public-destinations/model";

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
  const result = await getPublishedDestinationBySlug(slug);
  if (result.kind === "not-found") notFound();
  if (result.kind !== "ready") {
    throw new Error("PUBLIC_DESTINATION_DETAIL_UNAVAILABLE");
  }

  const { destination } = result;
  const price = formatDestinationPrice(destination.entranceFee);

  const image = destination.primaryImage;
  return (
    <article className={styles.guide}>
      <header className={styles.title}>
        <p className={styles.trail}>
          <Link href="/destinasi">Destinasi</Link>
          <span aria-hidden="true">/</span>
          <span>{destination.categoryName}</span>
        </p>
        <h1>{destination.name}</h1>
      </header>
      <div className={styles.split}>
        {image?.signedUrl && (
          <DestinationPhoto
            photo={image}
            name={destination.name}
            slug={destination.slug}
            sizes="(max-width: 1023px) 100vw, 61vw"
            priority
          />
        )}
        <div className={styles.info}>
          <h2>Info kunjungan</h2>
          <dl>
            <div>
              <dt>Lokasi</dt>
              <dd>Desa Karang Bajo, Bayan, Lombok Utara</dd>
            </div>
            <div>
              <dt>Biaya masuk</dt>
              {price ? (
                <dd>{price}</dd>
              ) : (
                !destination.priceNote && (
                  <dd>Informasi biaya belum tersedia.</dd>
                )
              )}
              {destination.priceNote && <dd>{destination.priceNote}</dd>}
            </div>
            {destination.openingHours && (
              <div>
                <dt>Jam kunjungan</dt>
                <dd>{destination.openingHours}</dd>
              </div>
            )}
          </dl>
          <DestinationLocationSummary destination={destination} />
        </div>
      </div>
      <div className={`${styles.wrap} ${styles.story}`}>
        {destination.summary.trim() !== destination.description.trim() && (
          <p className={styles.lede}>{destination.summary}</p>
        )}
        <section aria-labelledby="tentang-destinasi">
          <h2 id="tentang-destinasi">Tentang destinasi</h2>
          <p>{destination.description}</p>
        </section>

        {destination.history ? (
          <section aria-labelledby="sejarah-destinasi">
            <h2 id="sejarah-destinasi">Sejarah</h2>
            <p>{destination.history}</p>
          </section>
        ) : null}

        {destination.facilities.length > 0 ? (
          <section aria-labelledby="fasilitas-destinasi">
            <h2 id="fasilitas-destinasi">Fasilitas</h2>
            <ul>
              {destination.facilities.map((facility) => (
                <li key={facility}>{facility}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <DestinationGallery
          images={destination.gallery}
          primaryImageId={destination.primaryImage?.id ?? null}
        />
        {(destination.contactName || destination.contactPhone) && (
          <section>
            <h2>Kontak</h2>
            <p>
              {[destination.contactName, destination.contactPhone]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </section>
        )}
      </div>
      <DestinationMap
        destination={destination}
        locale="id"
        href={`/destinasi/${destination.slug}`}
        heading="Lokasi"
        description="Titik di peta menunjukkan letak tempat ini."
      />

      <section className={styles.questions}>
        <div className={styles.wrap}>
          <h2>Ada pertanyaan tentang kunjungan?</h2>
          <OfficialContactCta guide compact />
        </div>
      </section>
    </article>
  );
}
