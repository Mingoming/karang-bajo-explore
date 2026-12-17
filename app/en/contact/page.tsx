import { MapPin, MessageCircle, Star } from "lucide-react";
import Link from "next/link";

import { AccentText } from "@/components/public/accent-text";
import { ContactHints } from "@/components/public/contact-hints";
import styles from "@/components/public/explore.module.css";
import { EmptyPanel } from "@/components/public/page-parts";
import { PublicShell } from "@/components/public/public-shell";
import { PUBLIC_ENGLISH_DESTINATIONS_PATH } from "@/config/public-routes";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { pill } from "@/components/public/pill";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = {
  metadataTitle: "Contact",
  metadataDescription:
    "Use Karang Bajo Village's approved official channels for tourism questions.",
  emptyTitle: "Official contact information is not available yet",
  emptyDescription:
    "Meanwhile, you can read about each place on the destinations page.",
  primaryTitle: "Village WhatsApp",
} as const;

const pages = dictionary.pages;

export const metadata = buildPublicMetadata({
  title: copy.metadataTitle,
  description: copy.metadataDescription,
  openGraphLocale: "en_US",
});

export default async function EnglishContactPage() {
  const result = await getEnglishPublicShellData();
  if (result.kind === "error") {
    throw new Error("PUBLIC_ENGLISH_CONTACT_UNAVAILABLE");
  }

  const { externalLinks, whatsappHref } = result.data;
  const hasContacts = Boolean(whatsappHref || externalLinks.length);
  const platforms = dictionary.home.externalTourism;

  return (
    <PublicShell locale="en" englishContactData={result}>
      <div className={styles.page}>
        <div className={styles.contact}>
          <div>
            <p className={styles.eyebrow}>{copy.metadataTitle}</p>
            <h1 className={styles.display}>
              <AccentText>{pages.contact.title}</AccentText>
            </h1>
            <p className={styles.lead}>{pages.contact.lead}</p>
            {hasContacts && (
              <ul className={styles.channels}>
                {whatsappHref && (
                  <li>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={dictionary.home.contact.accessibleLabel}
                      className={styles.channel}
                    >
                      <MessageCircle aria-hidden="true" />
                      <span>
                        <span className={styles.mono}>{copy.primaryTitle}</span>
                        <span className={styles.value}>
                          +{whatsappHref.split("/").at(-1)}
                        </span>
                      </span>
                    </a>
                  </li>
                )}
                {externalLinks.map((link) => {
                  const google = link.platform === "google-maps";
                  const Icon = google ? MapPin : Star;
                  return (
                    <li key={link.platform}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={
                          google
                            ? platforms.googleMapsAccessible
                            : platforms.tripadvisorAccessible
                        }
                        className={styles.channel}
                      >
                        <Icon aria-hidden="true" />
                        <span>
                          <span className={styles.mono}>
                            {google ? "Google Maps" : "Tripadvisor"}
                          </span>
                          <span className={styles.value}>
                            {google
                              ? platforms.googleMaps
                              : platforms.tripadvisor}
                          </span>
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          {hasContacts ? (
            <ContactHints dictionary={dictionary}>
              {whatsappHref && (
                <EnglishOfficialContactCta
                  guide
                  whatsappHref={whatsappHref}
                  copy={dictionary.home.contact}
                />
              )}
            </ContactHints>
          ) : (
            <EmptyPanel
              title={copy.emptyTitle}
              description={copy.emptyDescription}
            >
              <Link href={PUBLIC_ENGLISH_DESTINATIONS_PATH} className={pill()}>
                {dictionary.home.explore.heroPrimary}
              </Link>
            </EmptyPanel>
          )}
        </div>
      </div>
    </PublicShell>
  );
}
