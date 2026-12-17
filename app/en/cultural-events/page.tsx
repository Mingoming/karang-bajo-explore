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
  getPublicEnglishCulturalEventPath,
  PUBLIC_ENGLISH_DESTINATIONS_PATH,
} from "@/config/public-routes";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { getPublishedEnglishCulturalEvents } from "@/features/public-cultural-events/english-data";
import {
  ENGLISH_CULTURAL_EVENT_COPY,
  formatEnglishCulturalEventSchedule,
} from "@/features/public-cultural-events/english-model";
import { getEventStatus } from "@/features/public-content/event-status";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { pill } from "@/components/public/pill";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = dictionary.pages;

export const metadata = buildPublicMetadata({
  title: ENGLISH_CULTURAL_EVENT_COPY.list.metadataTitle,
  description: ENGLISH_CULTURAL_EVENT_COPY.list.metadataDescription,
  openGraphLocale: "en_US",
});
export default async function EnglishCulturalEventListPage() {
  const [result, contactResult] = await Promise.all([
    getPublishedEnglishCulturalEvents(),
    getEnglishPublicShellData(),
  ]);

  if (result.kind === "error") {
    throw new Error("PUBLIC_ENGLISH_CULTURAL_EVENT_LIST_UNAVAILABLE");
  }

  return (
    <PublicShell locale="en" englishContactData={contactResult}>
      <div className={styles.page}>
        <PageHero
          eyebrow={ENGLISH_CULTURAL_EVENT_COPY.list.title}
          title={copy.culturalEvents.title}
          lead={copy.culturalEvents.lead}
        />
        <section
          className={styles.wrap}
          aria-labelledby="english-cultural-events"
        >
          <h2 id="english-cultural-events" className="sr-only">
            {ENGLISH_CULTURAL_EVENT_COPY.list.sectionTitle}
          </h2>
          {result.events.length === 0 ? (
            <EmptyPanel
              title={ENGLISH_CULTURAL_EVENT_COPY.list.emptyTitle}
              description={ENGLISH_CULTURAL_EVENT_COPY.list.emptyDescription}
            >
              <Link href={PUBLIC_ENGLISH_DESTINATIONS_PATH} className={pill()}>
                {dictionary.home.explore.heroPrimary}
              </Link>
            </EmptyPanel>
          ) : (
            <div className={styles.offers}>
              {result.events.map((item) => {
                const status = getEventStatus(item);
                return (
                  <OfferCard
                    key={item.id}
                    href={getPublicEnglishCulturalEventPath(item.slug)}
                    action={dictionary.home.explore.eventAction}
                    image={item.primaryImage}
                    slug={item.slug}
                    note={status && dictionary.home.explore.eventStatus[status]}
                    eyebrow={
                      item.eventType ?? ENGLISH_CULTURAL_EVENT_COPY.list.eyebrow
                    }
                    title={item.title}
                    text={item.summary ?? item.description}
                    chips={[
                      formatEnglishCulturalEventSchedule(
                        item.startAt,
                        item.allDay,
                      ) ?? ENGLISH_CULTURAL_EVENT_COPY.list.scheduleUnavailable,
                      ...(item.dateNote ? [item.dateNote] : []),
                      ...(item.locationName ? [item.locationName] : []),
                    ]}
                  />
                );
              })}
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
