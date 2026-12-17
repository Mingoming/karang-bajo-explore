import Link from "next/link";

import styles from "@/components/public/explore.module.css";
import {
  AskBand,
  EmptyPanel,
  OfferCard,
  PageHero,
} from "@/components/public/page-parts";
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { formatRupiah } from "@/features/public-content/model";
import { getPublishedPackages } from "@/features/public-domains/data";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { pill } from "@/components/public/pill";

const dictionary = PUBLIC_DICTIONARIES.id;
const copy = dictionary.pages;

export const metadata = buildPublicMetadata({
  title: "Paket Wisata",
  description:
    "Jelajahi paket wisata yang telah diterbitkan untuk merencanakan kunjungan di Desa Karang Bajo.",
});
export default async function Page() {
  const result = await getPublishedPackages();
  if (result.kind === "error") throw new Error("PUBLIC_PACKAGES_UNAVAILABLE");
  const items = result.items;

  return (
    <div className={styles.page}>
      <PageHero
        eyebrow="Paket Wisata"
        title={copy.tourismPackages.title}
        lead={copy.tourismPackages.lead}
      />
      <section className={styles.wrap} aria-label="Daftar paket wisata">
        {items.length === 0 ? (
          <EmptyPanel
            title="Belum ada paket wisata yang dipublikasikan"
            description="Sementara itu, lihat destinasi yang sudah bisa dikunjungi."
          >
            <Link href="/destinasi" className={pill()}>
              Lihat destinasi
            </Link>
          </EmptyPanel>
        ) : (
          <div className={styles.offers}>
            {items.map((item) => (
              <OfferCard
                key={item.id}
                href={`/paket-wisata/${encodeURIComponent(item.slug)}`}
                action="Lihat isi paket"
                image={item.primaryImage}
                slug={item.slug}
                note={`${item.durationValue} ${item.durationUnit}`}
                eyebrow={item.eyebrow}
                title={item.title}
                text={item.summary}
                chips={[formatRupiah(item.price), ...item.facilities].slice(
                  0,
                  4,
                )}
              />
            ))}
          </div>
        )}
      </section>
      <AskBand dictionary={dictionary}>
        <OfficialContactCta guide fallbackOnError />
      </AskBand>
    </div>
  );
}
