import Link from "next/link";

import styles from "@/components/public/explore.module.css";
import {
  AskBand,
  EmptyPanel,
  ItemCard,
  PageHero,
} from "@/components/public/page-parts";
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { formatRupiah } from "@/features/public-content/model";
import { getPublishedHomestays } from "@/features/public-domains/data";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import { pill } from "@/components/public/pill";

const dictionary = PUBLIC_DICTIONARIES.id;
const copy = dictionary.pages;

export const metadata = buildPublicMetadata({
  title: "Homestay",
  description:
    "Temukan pilihan homestay yang telah diterbitkan untuk menginap di Desa Karang Bajo.",
});
export default async function Page() {
  const result = await getPublishedHomestays();
  if (result.kind === "error") throw new Error("PUBLIC_HOMESTAYS_UNAVAILABLE");
  const items = result.items;
  const lead = items.find((item) => item.primaryImage);

  return (
    <div className={styles.page}>
      <PageHero
        eyebrow="Homestay"
        title={copy.homestays.title}
        lead={copy.homestays.lead}
        photo={
          lead && {
            media: lead.primaryImage,
            name: lead.title,
            slug: lead.slug,
          }
        }
      />
      <section className={styles.wrap} aria-label="Daftar homestay">
        {items.length === 0 ? (
          <EmptyPanel
            title="Belum ada homestay yang dipublikasikan"
            description="Sementara itu, lihat destinasi yang sudah bisa dikunjungi."
          >
            <Link href="/destinasi" className={pill()}>
              Lihat destinasi
            </Link>
          </EmptyPanel>
        ) : (
          <div className={cn(styles.items, styles.itemsWide)}>
            {items.map((item) => (
              <ItemCard
                key={item.id}
                href={`/homestay/${encodeURIComponent(item.slug)}`}
                image={item.primaryImage}
                slug={item.slug}
                meta={`${formatRupiah(item.pricePerNight)} per malam`}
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
