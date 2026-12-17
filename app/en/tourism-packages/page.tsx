import Link from "next/link";

import styles from "@/components/public/explore.module.css";
import {
  AskBand,
  EmptyPanel,
  OfferCard,
  PageHero,
} from "@/components/public/page-parts";
import { PublicShell } from "@/components/public/public-shell";
import {
  getPublicEnglishTourismPackagePath,
  PUBLIC_ENGLISH_DESTINATIONS_PATH,
} from "@/config/public-routes";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { getPublishedEnglishTourismPackages } from "@/features/public-tourism-packages/english-data";
import {
  ENGLISH_TOURISM_PACKAGE_COPY,
  formatEnglishTourismPackagePrice,
  getEnglishTourismPackageTypeLabel,
} from "@/features/public-tourism-packages/english-model";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { pill } from "@/components/public/pill";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = dictionary.pages;

export const metadata = buildPublicMetadata({
  title: ENGLISH_TOURISM_PACKAGE_COPY.list.metadataTitle,
  description: ENGLISH_TOURISM_PACKAGE_COPY.list.metadataDescription,
  openGraphLocale: "en_US",
});
export default async function EnglishTourismPackageListPage() {
  const [result, contactResult] = await Promise.all([
    getPublishedEnglishTourismPackages(),
    getEnglishPublicShellData(),
  ]);

  if (result.kind === "error") {
    throw new Error("PUBLIC_ENGLISH_TOURISM_PACKAGE_LIST_UNAVAILABLE");
  }

  return (
    <PublicShell locale="en" englishContactData={contactResult}>
      <div className={styles.page}>
        <PageHero
          eyebrow={ENGLISH_TOURISM_PACKAGE_COPY.list.title}
          title={copy.tourismPackages.title}
          lead={copy.tourismPackages.lead}
        />
        <section
          className={styles.wrap}
          aria-labelledby="english-tourism-packages"
        >
          <h2 id="english-tourism-packages" className="sr-only">
            {ENGLISH_TOURISM_PACKAGE_COPY.list.sectionTitle}
          </h2>
          {result.packages.length === 0 ? (
            <EmptyPanel
              title={ENGLISH_TOURISM_PACKAGE_COPY.list.emptyTitle}
              description={ENGLISH_TOURISM_PACKAGE_COPY.list.emptyDescription}
            >
              <Link href={PUBLIC_ENGLISH_DESTINATIONS_PATH} className={pill()}>
                {dictionary.home.explore.heroPrimary}
              </Link>
            </EmptyPanel>
          ) : (
            <div className={styles.offers}>
              {result.packages.map((item) => (
                <OfferCard
                  key={item.id}
                  href={getPublicEnglishTourismPackagePath(item.slug)}
                  action={dictionary.home.explore.packageAction}
                  image={item.primaryImage}
                  slug={item.slug}
                  note={`${item.durationValue} ${item.durationUnit}`}
                  eyebrow={getEnglishTourismPackageTypeLabel(item.packageType)}
                  title={item.name}
                  text={item.summary}
                  chips={[
                    formatEnglishTourismPackagePrice(item.price),
                    ...item.includedFacilities,
                  ].slice(0, 4)}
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
