import { Leaf, MapPin, Sprout, Star } from "lucide-react";
import Link from "next/link";

import { getPublicNavigation } from "@/config/public-navigation";
import { SITE_CONFIG } from "@/config/site";
import { getPublicOfficialContacts } from "@/features/official-contact/data";
import {
  selectExternalTourismLinks,
  selectPublicFooterContactAction,
} from "@/features/official-contact/model";
import type { EnglishPublicShellDataResult } from "@/features/official-contact/public-shell-data";
import { cn } from "@/lib/utils";
import { getPublicRoute } from "@/config/public-routes";
import type { PublicDictionary } from "@/lib/i18n/dictionaries";
import type { PublicLocale } from "@/lib/i18n/locale";

import styles from "./explore.module.css";
import { PublicBrand } from "./public-brand";
import { pill } from "./pill";

export async function PublicFooter({
  locale,
  dictionary,
  englishContactData,
}: Readonly<{
  locale: PublicLocale;
  dictionary: PublicDictionary;
  englishContactData?: EnglishPublicShellDataResult;
}>) {
  const year = new Date().getFullYear();
  const navigation = getPublicNavigation(locale, dictionary);
  const contactHref = getPublicRoute("contact", locale);
  const contacts = locale === "id" ? await getPublicOfficialContacts() : null;
  const contactAction =
    contacts
      ? selectPublicFooterContactAction(contacts)
      : englishContactData?.kind === "ready" &&
          englishContactData.data.whatsappHref
        ? {
            kind: "whatsapp" as const,
            href: englishContactData.data.whatsappHref,
          }
        : { kind: "unavailable" as const };

  const copy = dictionary.home.explore;
  const platforms = dictionary.home.externalTourism;
  const links =
    locale === "en"
      ? englishContactData?.kind === "ready"
        ? englishContactData.data.externalLinks
        : []
      : contacts?.kind === "ready"
        ? selectExternalTourismLinks(contacts.contacts)
        : [];

  return (
    <footer className={styles.footer}>
      <Leaf aria-hidden="true" className={styles.leafTop} />
      <Sprout aria-hidden="true" className={styles.leafBottom} />
      <div className={styles.wrap}>
        <div className={styles.columns}>
          <div>
            <PublicBrand
              locale={locale}
              label={dictionary.shell.homeAriaLabel}
            />
            <p>{dictionary.footer.description}</p>
            <p className={styles.hand}>{copy.footerNote}</p>
            {links.length > 0 && (
              <div className={styles.social}>
                {links.map((link) => {
                  const google = link.platform === "google-maps";
                  const Icon = google ? MapPin : Star;
                  return (
                    <a
                      key={link.platform}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={
                        google
                          ? platforms.googleMapsAccessible
                          : platforms.tripadvisorAccessible
                      }
                    >
                      <Icon aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
          <nav aria-label={dictionary.footer.navigationHeading}>
            <p className={cn(styles.heading, styles.mono)}>
              {dictionary.footer.navigationHeading}
            </p>
            <ul>
              {navigation.slice(0, 9).map((item) => (
                <li key={item.href} data-route={item.key}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className={cn(styles.heading, styles.mono)}>
              {dictionary.footer.informationHeading}
            </p>
            <p className="mt-3.5">{dictionary.shell.villageLabel}</p>
            <p className="mt-3.5">{copy.footerPlace}</p>
          </div>
          <div>
            <p className={cn(styles.heading, styles.mono)}>{copy.footerAsk}</p>
            <p className="leading-relaxed">{copy.footerAskDetail}</p>
            <div className={styles.ask}>
              {contactHref && (
                <Link href={contactHref} className={styles.askLink}>
                  {copy.footerContact}
                </Link>
              )}
              {contactAction.kind === "whatsapp" ? (
                <a
                  href={contactAction.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={pill("sage")}
                >
                  {dictionary.footer.whatsapp}
                </a>
              ) : contactAction.kind === "unavailable" ? (
                <p>{dictionary.footer.unavailable}</p>
              ) : null}
            </div>
          </div>
        </div>
        <svg
          viewBox="0 0 1200 300"
          aria-hidden="true"
          className={styles.wordmark}
        >
          <text
            x="600"
            y="226"
            textAnchor="middle"
            fontSize="238"
            letterSpacing="-7"
          >
            Karang Bajo
          </text>
        </svg>
        <div className={styles.bottom}>
          <p>
            © {year} {SITE_CONFIG.name}. {dictionary.footer.copyright}
          </p>
          <ul>
            {navigation.slice(9).map((item) => (
              <li key={item.href} data-route={item.key}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
