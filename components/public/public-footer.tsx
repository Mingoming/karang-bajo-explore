import Link from "next/link";

import { getPublicNavigation } from "@/config/public-navigation";
import { SITE_CONFIG } from "@/config/site";
import { getPublicOfficialContacts } from "@/features/official-contact/data";
import { selectPublicFooterContactAction } from "@/features/official-contact/model";
import type { EnglishPublicShellDataResult } from "@/features/official-contact/public-shell-data";
import type { PublicDictionary } from "@/lib/i18n/dictionaries";
import type { PublicLocale } from "@/lib/i18n/locale";

import { PublicContainer } from "./public-container";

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
  const contactAction =
    locale === "id"
      ? selectPublicFooterContactAction(await getPublicOfficialContacts())
      : englishContactData?.kind === "ready" &&
          englishContactData.data.whatsappHref
        ? {
            kind: "whatsapp" as const,
            href: englishContactData.data.whatsappHref,
          }
        : { kind: "unavailable" as const };

  return (
    <footer className="bg-primary pt-14 pb-28 font-guide text-white/80 sm:pb-12">
      <PublicContainer className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <p className="pr-16 font-heading text-4xl font-extrabold text-white sm:pr-0">
            {SITE_CONFIG.name}
          </p>
          <p className="mt-3 max-w-md pr-16 leading-7 sm:pr-0">
            {dictionary.footer.description}
          </p>
        </div>
        <nav aria-label={dictionary.navigation.label}>
          <p className="font-bold text-white">
            {dictionary.footer.navigationHeading}
          </p>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 pr-14 text-sm sm:pr-0">
            {navigation.map((item) => (
              <li key={item.href} data-route={item.key}>
                <Link
                  href={item.href}
                  className="rounded-sm hover:text-white hover:underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-straw"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="font-bold text-white">
            {dictionary.footer.informationHeading}
          </p>
          {contactAction.kind === "whatsapp" ? (
            <a
              href={contactAction.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center border border-white/60 px-4 py-2 font-semibold text-white hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-straw"
            >
              {dictionary.footer.whatsapp}
            </a>
          ) : contactAction.kind === "contact-page" ? (
            <Link
              href="/kontak"
              className="mt-4 inline-flex min-h-11 items-center text-sm font-bold hover:text-white hover:underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-straw"
            >
              {dictionary.footer.contact}
            </Link>
          ) : (
            <p className="mt-4 text-sm leading-6 text-white/70">
              {dictionary.footer.unavailable}
            </p>
          )}
        </div>
      </PublicContainer>
      <PublicContainer className="mt-10 border-t border-white/10 pt-6 pr-20 text-sm text-white/70 sm:pr-8">
        <p>
          © {year} {SITE_CONFIG.name}. {dictionary.footer.copyright}
        </p>
      </PublicContainer>
    </footer>
  );
}
