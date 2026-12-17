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
  getPublicEnglishUmkmPath,
  PUBLIC_ENGLISH_DESTINATIONS_PATH,
} from "@/config/public-routes";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { getPublishedEnglishUmkms } from "@/features/public-umkms/english-data";
import { ENGLISH_UMKM_COPY } from "@/features/public-umkms/english-model";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { pill } from "@/components/public/pill";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = dictionary.pages;

export const metadata = buildPublicMetadata({
  title: ENGLISH_UMKM_COPY.list.metadataTitle,
  description: ENGLISH_UMKM_COPY.list.metadataDescription,
  openGraphLocale: "en_US",
});
export default async function EnglishUmkmListPage() {
  const [result, contactResult] = await Promise.all([
    getPublishedEnglishUmkms(),
    getEnglishPublicShellData(),
  ]);
  if (result.kind === "error") {
    throw new Error("PUBLIC_ENGLISH_UMKM_LIST_UNAVAILABLE");
  }
  const lead = result.umkms.find((item) => item.primaryImage);

  return (
    <PublicShell locale="en" englishContactData={contactResult}>
      <div className={styles.page}>
        <PageHero
          eyebrow={ENGLISH_UMKM_COPY.list.title}
          title={copy.umkm.title}
          lead={copy.umkm.lead}
          photo={
            lead && {
              media: lead.primaryImage,
              name: lead.businessName,
              slug: lead.slug,
            }
          }
        />
        <section className={styles.wrap} aria-labelledby="english-umkms">
          <h2 id="english-umkms" className="sr-only">
            {ENGLISH_UMKM_COPY.list.sectionTitle}
          </h2>
          {result.umkms.length === 0 ? (
            <EmptyPanel
              title={ENGLISH_UMKM_COPY.list.emptyTitle}
              description={ENGLISH_UMKM_COPY.list.emptyDescription}
            >
              <Link href={PUBLIC_ENGLISH_DESTINATIONS_PATH} className={pill()}>
                {dictionary.home.explore.heroPrimary}
              </Link>
            </EmptyPanel>
          ) : (
            <div className={styles.items}>
              {result.umkms.map((item) => (
                <ItemCard
                  key={item.id}
                  href={getPublicEnglishUmkmPath(item.slug)}
                  image={item.primaryImage}
                  slug={item.slug}
                  status={item.category}
                  title={item.businessName}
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
