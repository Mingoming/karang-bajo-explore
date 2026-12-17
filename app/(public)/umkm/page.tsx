import Link from "next/link";

import styles from "@/components/public/explore.module.css";
import {
  AskBand,
  EmptyPanel,
  ItemCard,
  PageHero,
} from "@/components/public/page-parts";
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getPublishedUmkms } from "@/features/public-domains/data";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { pill } from "@/components/public/pill";

const dictionary = PUBLIC_DICTIONARIES.id;
const copy = dictionary.pages;

export const metadata = buildPublicMetadata({
  title: "UMKM",
  description:
    "Kenali UMKM dan usaha lokal yang telah diterbitkan di Desa Karang Bajo.",
});
export default async function Page() {
  const result = await getPublishedUmkms();
  if (result.kind === "error") throw new Error("PUBLIC_UMKMS_UNAVAILABLE");
  const items = result.items;
  const lead = items.find((item) => item.primaryImage);

  return (
    <div className={styles.page}>
      <PageHero
        eyebrow="UMKM"
        title={copy.umkm.title}
        lead={copy.umkm.lead}
        photo={
          lead && {
            media: lead.primaryImage,
            name: lead.title,
            slug: lead.slug,
          }
        }
      />
      <section className={styles.wrap} aria-label="Daftar UMKM">
        {items.length === 0 ? (
          <EmptyPanel
            title="Belum ada UMKM yang dipublikasikan"
            description="Sementara itu, lihat destinasi yang sudah bisa dikunjungi."
          >
            <Link href="/destinasi" className={pill()}>
              Lihat destinasi
            </Link>
          </EmptyPanel>
        ) : (
          <div className={styles.items}>
            {items.map((item) => (
              <ItemCard
                key={item.id}
                href={`/umkm/${encodeURIComponent(item.slug)}`}
                image={item.primaryImage}
                slug={item.slug}
                status={item.category}
                title={item.title}
                text={item.summary}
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
