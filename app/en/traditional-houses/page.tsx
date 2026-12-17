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
  getPublicEnglishTraditionalHousePath,
  PUBLIC_ENGLISH_DESTINATIONS_PATH,
} from "@/config/public-routes";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { getPublishedEnglishTraditionalHouses } from "@/features/public-traditional-houses/english-data";
import { ENGLISH_TRADITIONAL_HOUSE_COPY } from "@/features/public-traditional-houses/english-model";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import { pill } from "@/components/public/pill";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = dictionary.pages;

export const metadata = buildPublicMetadata({
  title: ENGLISH_TRADITIONAL_HOUSE_COPY.list.metadataTitle,
  description: ENGLISH_TRADITIONAL_HOUSE_COPY.list.metadataDescription,
  openGraphLocale: "en_US",
});
export default async function EnglishTraditionalHouseListPage() {
  const [result, contactResult] = await Promise.all([
    getPublishedEnglishTraditionalHouses(),
    getEnglishPublicShellData(),
  ]);

  if (result.kind === "error") {
    throw new Error("PUBLIC_ENGLISH_TRADITIONAL_HOUSE_LIST_UNAVAILABLE");
  }

  const lead = result.houses.find((item) => item.primaryImage);

  return (
    <PublicShell locale="en" englishContactData={contactResult}>
      <div className={styles.page}>
        <PageHero
          eyebrow={ENGLISH_TRADITIONAL_HOUSE_COPY.list.title}
          title={copy.traditionalHouses.title}
          lead={copy.traditionalHouses.lead}
          photo={
            lead && {
              media: lead.primaryImage,
              name: lead.name,
              slug: lead.slug,
            }
          }
        />
        <section
          className={styles.wrap}
          aria-labelledby="english-traditional-houses"
        >
          <h2 id="english-traditional-houses" className="sr-only">
            {ENGLISH_TRADITIONAL_HOUSE_COPY.list.sectionTitle}
          </h2>
          {result.houses.length === 0 ? (
            <EmptyPanel
              title={ENGLISH_TRADITIONAL_HOUSE_COPY.list.emptyTitle}
              description={ENGLISH_TRADITIONAL_HOUSE_COPY.list.emptyDescription}
            >
              <Link href={PUBLIC_ENGLISH_DESTINATIONS_PATH} className={pill()}>
                {dictionary.home.explore.heroPrimary}
              </Link>
            </EmptyPanel>
          ) : (
            <div className={cn(styles.items, styles.itemsWide)}>
              {result.houses.map((item) => (
                <ItemCard
                  key={item.id}
                  href={getPublicEnglishTraditionalHousePath(item.slug)}
                  label={`${ENGLISH_TRADITIONAL_HOUSE_COPY.list.cardAction}: ${item.name}`}
                  image={item.primaryImage}
                  slug={item.slug}
                  meta={item.locationName}
                  title={item.name}
                  text={item.summary}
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
