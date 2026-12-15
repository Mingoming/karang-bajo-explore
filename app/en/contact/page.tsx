import Link from "next/link";

import { EmptyContentState } from "@/components/public/empty-content-state";
import styles from "@/components/public/guide.module.css";
import { Button } from "@/components/ui/button";
import { PUBLIC_ENGLISH_DESTINATIONS_PATH } from "@/config/public-routes";
import { PublicShell } from "@/components/public/public-shell";
import { ExternalTourismLinksSection } from "@/features/official-contact/external-tourism-links";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = {
  metadataTitle: "Contact",
  metadataDescription:
    "Use Karang Bajo Village's approved official channels for tourism questions.",
  title: "Contact Karang Bajo Village",
  description:
    "For questions about visiting Karang Bajo, use the village's official channels below.",
  emptyTitle: "Official contact information is not available yet",
  emptyDescription:
    "Meanwhile, you can read about each place on the destinations page.",
  primaryTitle: "Village WhatsApp",
} as const;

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
  const platformNames = externalLinks
    .map((link) =>
      link.platform === "google-maps" ? "Google Maps" : "Tripadvisor",
    )
    .join(" and ");
  // Contact page only: the homepage keeps its own wording.
  const platformCopy = {
    ...dictionary.home.externalTourism,
    title: `Find Karang Bajo on ${platformNames}`,
    description: "",
  };

  return (
    <PublicShell locale="en" englishContactData={result}>
      <div className={styles.guide}>
        <header className={styles.title}>
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
        </header>
        <div className={styles.channels}>
          {!hasContacts ? (
            <div className={styles.empty}>
              <EmptyContentState
                title={copy.emptyTitle}
                description={copy.emptyDescription}
              />
              <Button asChild size="lg">
                <Link href={PUBLIC_ENGLISH_DESTINATIONS_PATH}>
                  See destinations
                </Link>
              </Button>
            </div>
          ) : (
            <ul>
              {whatsappHref ? (
                <li>
                  <h2>{copy.primaryTitle}</h2>
                  <EnglishOfficialContactCta
                    guide
                    whatsappHref={whatsappHref}
                    copy={dictionary.home.contact}
                  />
                </li>
              ) : null}
              {externalLinks.length > 0 ? (
                <li>
                  <ExternalTourismLinksSection
                    links={externalLinks}
                    copy={platformCopy}
                  />
                </li>
              ) : null}
            </ul>
          )}
        </div>
      </div>
    </PublicShell>
  );
}
