import Link from "next/link";
import { GuideLinks } from "@/components/public/guide-links";
import styles from "@/components/public/guide.module.css";
import { PublicHero } from "@/components/public/public-hero";
import { PublicShell } from "@/components/public/public-shell";
import {
  PUBLIC_ENGLISH_CULTURAL_EVENTS_PATH,
  PUBLIC_ENGLISH_DESTINATIONS_PATH,
  PUBLIC_ENGLISH_HOMESTAYS_PATH,
  PUBLIC_ENGLISH_TOURISM_PACKAGES_PATH,
  PUBLIC_ENGLISH_TRADITIONAL_HOUSES_PATH,
  PUBLIC_ENGLISH_UMKMS_PATH,
  PUBLIC_ENGLISH_VILLAGE_PROFILE_PATH,
} from "@/config/public-routes";
import { ExternalTourismLinksSection } from "@/features/official-contact/external-tourism-links";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { getPublishedEnglishCulturalEvents } from "@/features/public-cultural-events/english-data";
import { getPublishedEnglishDestinations } from "@/features/public-destinations/english-data";
import { getPublishedEnglishHomestays } from "@/features/public-homestays/english-data";
import { getPublishedEnglishTourismPackages } from "@/features/public-tourism-packages/english-data";
import { getPublishedEnglishTraditionalHouses } from "@/features/public-traditional-houses/english-data";
import { getPublishedEnglishUmkms } from "@/features/public-umkms/english-data";
import { getPublishedEnglishVillageProfile } from "@/features/public-village-profile/english-data";
import { getPublishedEnglishTourismMapData } from "@/features/public-map/english-data";
import { PublicMapEmbed } from "@/features/public-map/public-map-embed";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.en;

export const metadata = buildPublicMetadata({
  title: dictionary.home.metadataTitle,
  description: dictionary.home.metadataDescription,
  openGraphLocale: "en_US",
});

function requireEnglishItems<T, K extends string>(
  result: { kind: "error" } | ({ kind: "ready" } & Record<K, T[]>),
  key: K,
  domain: string,
) {
  if (result.kind === "error") {
    throw new Error(`PUBLIC_ENGLISH_HOMEPAGE_${domain}_UNAVAILABLE`);
  }

  return result[key];
}

export default async function EnglishHomePage() {
  const [
    profileResult,
    destinationsResult,
    tourismPackagesResult,
    traditionalHousesResult,
    culturalEventsResult,
    homestaysResult,
    umkmsResult,
    contactResult,
    tourismMapResult,
  ] = await Promise.all([
    getPublishedEnglishVillageProfile(),
    getPublishedEnglishDestinations(),
    getPublishedEnglishTourismPackages(),
    getPublishedEnglishTraditionalHouses(),
    getPublishedEnglishCulturalEvents(),
    getPublishedEnglishHomestays(),
    getPublishedEnglishUmkms(),
    getEnglishPublicShellData(),
    getPublishedEnglishTourismMapData(),
  ]);

  if (profileResult.kind === "error")
    throw new Error("PUBLIC_ENGLISH_HOMEPAGE_VILLAGE_PROFILE_UNAVAILABLE");
  if (tourismMapResult.kind === "error")
    throw new Error("PUBLIC_ENGLISH_HOMEPAGE_TOURISM_MAP_UNAVAILABLE");
  const destinations = requireEnglishItems(
    destinationsResult,
    "destinations",
    "DESTINATIONS",
  );
  const packages = requireEnglishItems(
    tourismPackagesResult,
    "packages",
    "PACKAGES",
  );
  const homestays = requireEnglishItems(
    homestaysResult,
    "homestays",
    "HOMESTAYS",
  );
  const houses = requireEnglishItems(
    traditionalHousesResult,
    "houses",
    "HOUSES",
  );
  const events = requireEnglishItems(culturalEventsResult, "events", "EVENTS");
  const businesses = requireEnglishItems(
    umkmsResult,
    "umkms",
    "LOCAL_BUSINESSES",
  );

  return (
    <PublicShell locale="en" englishContactData={contactResult}>
      <div className={styles.guide}>
        <div className={styles.wrap}>
          <PublicHero
            hasMap={tourismMapResult.markers.length > 0}
            locale="en"
            dictionary={dictionary}
            destinations={destinations}
          />
          {profileResult.kind === "ready" && (
            <section className={styles.profile} id="english-village-profile">
              <h2>{profileResult.profile.name}</h2>
              <p>
                {profileResult.profile.summary ??
                  profileResult.profile.description}
              </p>
              <Link href={PUBLIC_ENGLISH_VILLAGE_PROFILE_PATH}>
                {dictionary.navigation.profile} →
              </Link>
            </section>
          )}
          {tourismMapResult.markers.length > 0 && (
            <section id="english-tourism-map" className={styles.plan}>
              <div>
                <h2>Plan your visit</h2>
                <p>
                  Check the map and find your way to the places you want to
                  visit.
                </p>
              </div>
              <PublicMapEmbed markers={tourismMapResult.markers} locale="en" />
            </section>
          )}
          <GuideLinks
            id="english-destinations"
            title={dictionary.navigation.destinations}
            href={PUBLIC_ENGLISH_DESTINATIONS_PATH}
            items={destinations.map((item) => ({
              slug: item.slug,
              title: item.name,
            }))}
          />
          <div id="english-culture">
            <GuideLinks
              id="english-traditional-houses"
              title={dictionary.navigation.traditionalHouses}
              href={PUBLIC_ENGLISH_TRADITIONAL_HOUSES_PATH}
              items={houses.map((item) => ({
                slug: item.slug,
                title: item.name,
              }))}
            />
            <GuideLinks
              id="english-cultural-events"
              title={dictionary.navigation.culturalEvents}
              href={PUBLIC_ENGLISH_CULTURAL_EVENTS_PATH}
              items={events.map((item) => ({
                slug: item.slug,
                title: item.title,
              }))}
            />
          </div>
          <GuideLinks
            id="english-homestays"
            title={dictionary.navigation.homestays}
            href={PUBLIC_ENGLISH_HOMESTAYS_PATH}
            items={homestays.map((item) => ({
              slug: item.slug,
              title: item.name,
            }))}
          />
          <GuideLinks
            id="english-tourism-packages"
            title={dictionary.navigation.tourismPackages}
            href={PUBLIC_ENGLISH_TOURISM_PACKAGES_PATH}
            items={packages.map((item) => ({
              slug: item.slug,
              title: item.name,
            }))}
          />
          <GuideLinks
            id="english-local-businesses"
            title={dictionary.navigation.umkm}
            href={PUBLIC_ENGLISH_UMKMS_PATH}
            items={businesses.map((item) => ({
              slug: item.slug,
              title: item.businessName,
            }))}
          />
        </div>
        <ExternalTourismLinksSection
          links={
            contactResult.kind === "ready"
              ? contactResult.data.externalLinks
              : []
          }
          copy={dictionary.home.externalTourism}
        />
        <section id="contact" className={styles.questions}>
          <h2>{dictionary.home.contact.title}</h2>
          <EnglishOfficialContactCta
            whatsappHref={
              contactResult.kind === "ready"
                ? contactResult.data.whatsappHref
                : null
            }
            copy={dictionary.home.contact}
          />
        </section>
      </div>
    </PublicShell>
  );
}
