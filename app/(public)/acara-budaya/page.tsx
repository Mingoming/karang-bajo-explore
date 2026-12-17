import Link from "next/link";

import styles from "@/components/public/explore.module.css";
import {
  AskBand,
  EmptyPanel,
  OfferCard,
  PageHero,
} from "@/components/public/page-parts";
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import {
  formatPublicEventSchedule,
  getPublishedCulturalEvents,
} from "@/features/public-domains/data";
import { getEventStatus } from "@/features/public-content/event-status";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { pill } from "@/components/public/pill";

const dictionary = PUBLIC_DICTIONARIES.id;
const copy = dictionary.pages;

export const metadata = buildPublicMetadata({
  title: "Acara Budaya",
  description:
    "Lihat acara budaya dengan jadwal yang telah dikonfirmasi dan diterbitkan di Desa Karang Bajo.",
});
export default async function Page() {
  const result = await getPublishedCulturalEvents();
  if (result.kind === "error") throw new Error("PUBLIC_EVENTS_UNAVAILABLE");
  const items = result.items;

  return (
    <div className={styles.page}>
      <PageHero
        eyebrow="Acara Budaya"
        title={copy.culturalEvents.title}
        lead={copy.culturalEvents.lead}
      />
      <section className={styles.wrap} aria-label="Daftar acara budaya">
        {items.length === 0 ? (
          <EmptyPanel
            title="Belum ada acara budaya yang dipublikasikan"
            description="Sementara itu, lihat destinasi yang sudah bisa dikunjungi."
          >
            <Link href="/destinasi" className={pill()}>
              Lihat destinasi
            </Link>
          </EmptyPanel>
        ) : (
          <div className={styles.offers}>
            {items.map((item) => {
              const status = getEventStatus(item);
              return (
                <OfferCard
                  key={item.id}
                  href={`/acara-budaya/${encodeURIComponent(item.slug)}`}
                  action="Lihat acara"
                  image={item.primaryImage}
                  slug={item.slug}
                  note={status && dictionary.home.explore.eventStatus[status]}
                  eyebrow={item.eyebrow}
                  title={item.title}
                  text={item.summary}
                  chips={[
                    formatPublicEventSchedule(item.startAt, item.allDay),
                    ...(item.locationName ? [item.locationName] : []),
                  ]}
                />
              );
            })}
          </div>
        )}
      </section>
      <AskBand dictionary={dictionary}>
        <OfficialContactCta guide fallbackOnError />
      </AskBand>
    </div>
  );
}
