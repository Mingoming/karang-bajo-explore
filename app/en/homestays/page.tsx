import Link from "next/link";

import styles from "@/components/public/explore.module.css";
import {
  AskBand,
  EmptyPanel,
  ItemCard,
  PageHero,
} from "@/components/public/page-parts";
import { PublicShell } from "@/components/public/public-shell";
import {
  getPublicEnglishHomestayPath,
  PUBLIC_ENGLISH_DESTINATIONS_PATH,
} from "@/config/public-routes";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { getPublishedEnglishHomestays } from "@/features/public-homestays/english-data";
import {
  ENGLISH_HOMESTAY_COPY,
  formatEnglishHomestayPrice,
} from "@/features/public-homestays/english-model";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import { pill } from "@/components/public/pill";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = dictionary.pages;

export const metadata = buildPublicMetadata({
  title: ENGLISH_HOMESTAY_COPY.list.metadataTitle,
  description: ENGLISH_HOMESTAY_COPY.list.metadataDescription,
  openGraphLocale: "en_US",
});
export default async function EnglishHomestayListPage() {
  const [result, contactResult] = await Promise.all([
    getPublishedEnglishHomestays(),
    getEnglishPublicShellData(),
  ]);
  if (result.kind === "error") {
    throw new Error("PUBLIC_ENGLISH_HOMESTAY_LIST_UNAVAILABLE");
  }
  const lead = result.homestays.find((item) => item.primaryImage);

  return (
    <PublicShell locale="en" englishContactData={contactResult}>
      <div className={styles.page}>
        <PageHero
          eyebrow={ENGLISH_HOMESTAY_COPY.list.title}
          title={copy.homestays.title}
          lead={copy.homestays.lead}
          photo={
            lead && {
              media: lead.primaryImage,
              name: lead.name,
              slug: lead.slug,
            }
          }
        />
        <section className={styles.wrap} aria-labelledby="english-homestays">
          <h2 id="english-homestays" className="sr-only">
            {ENGLISH_HOMESTAY_COPY.list.sectionTitle}
          </h2>
          {result.homestays.length === 0 ? (
            <EmptyPanel
              title={ENGLISH_HOMESTAY_COPY.list.emptyTitle}
              description={ENGLISH_HOMESTAY_COPY.list.emptyDescription}
            >
              <Link href={PUBLIC_ENGLISH_DESTINATIONS_PATH} className={pill()}>
                {dictionary.home.explore.heroPrimary}
              </Link>
            </EmptyPanel>
          ) : (
            <div className={cn(styles.items, styles.itemsWide)}>
              {result.homestays.map((item) => (
                <ItemCard
                  key={item.id}
                  href={getPublicEnglishHomestayPath(item.slug)}
                  image={item.primaryImage}
                  slug={item.slug}
                  meta={formatEnglishHomestayPrice(item.pricePerNight)}
                  title={item.name}
                  text={item.description}
                />
              ))}
            </div>
          )}
        </section>
        <AskBand dictionary={dictionary}>
          <EnglishOfficialContactCta
            guide
            whatsappHref={
              contactResult.kind === "ready"
                ? contactResult.data.whatsappHref
                : null
            }
            copy={dictionary.home.contact}
          />
        </AskBand>
      </div>
    </PublicShell>
  );
}
