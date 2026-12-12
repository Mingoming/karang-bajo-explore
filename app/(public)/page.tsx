import Link from "next/link";
import { GuideLinks } from "@/components/public/guide-links";
import styles from "@/components/public/guide.module.css";
import { PublicHero } from "@/components/public/public-hero";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { getPublishedDestinations } from "@/features/public-destinations/data";
import {
  getPublishedCulturalEvents,
  getPublishedHomestays,
  getPublishedPackages,
  getPublishedTraditionalHouses,
  getPublishedUmkms,
} from "@/features/public-domains/data";
import type { PublicContentBase } from "@/features/public-content/model";
import { getPublishedVillageProfile } from "@/features/public-village-profile/data";
import { getPublicVillageProfileExcerpt } from "@/features/public-village-profile/model";
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { ExternalTourismLinks } from "@/features/official-contact/external-tourism-links";
import { getPublishedPublicMapData } from "@/features/public-map/data";
import { PublicMapEmbed } from "@/features/public-map/public-map-embed";

export const metadata = buildPublicMetadata({
  title: PUBLIC_DICTIONARIES.id.home.metadataTitle,
  description: PUBLIC_DICTIONARIES.id.home.metadataDescription,
});

type PublicCollectionResult<T extends PublicContentBase> =
  { kind: "ready"; items: T[] } | { kind: "error" };

function requirePublicItems<T extends PublicContentBase>(
  result: PublicCollectionResult<T>,
  domain: string,
) {
  if (result.kind === "error") {
    throw new Error(`PUBLIC_HOMEPAGE_${domain}_UNAVAILABLE`);
  }

  return result.items;
}

export default async function HomePage() {
  const [
    profile,
    destinations,
    packages,
    homestays,
    umkms,
    houses,
    events,
    tourismMap,
  ] = await Promise.all([
    getPublishedVillageProfile(),
    getPublishedDestinations(),
    getPublishedPackages(3),
    getPublishedHomestays(3),
    getPublishedUmkms(3),
    getPublishedTraditionalHouses(3),
    getPublishedCulturalEvents(3),
    getPublishedPublicMapData(),
  ]);
  if (profile.kind === "error") {
    throw new Error("PUBLIC_HOMEPAGE_VILLAGE_PROFILE_UNAVAILABLE");
  }
  if (destinations.kind === "error") {
    throw new Error("PUBLIC_HOMEPAGE_DESTINATIONS_UNAVAILABLE");
  }
  if (tourismMap.kind === "error") {
    throw new Error("PUBLIC_HOMEPAGE_TOURISM_MAP_UNAVAILABLE");
  }

  const packageItems = requirePublicItems(packages, "PACKAGES");
  const homestayItems = requirePublicItems(homestays, "HOMESTAYS");
  const umkmItems = requirePublicItems(umkms, "UMKMS");
  const houseItems = requirePublicItems(houses, "TRADITIONAL_HOUSES");
  const eventItems = requirePublicItems(events, "CULTURAL_EVENTS");

  const dictionary = PUBLIC_DICTIONARIES.id;

  return (
    <div className={styles.guide}>
      <div className={styles.wrap}>
        <PublicHero
          hasMap={tourismMap.markers.length > 0}
          locale="id"
          dictionary={dictionary}
          destinations={destinations.destinations}
        />
        {profile.kind === "ready" && (
          <section className={styles.profile} id="profil-desa">
            <h2>{profile.profile.name}</h2>
            <p>{getPublicVillageProfileExcerpt(profile.profile)}</p>
            <Link href="/profil-desa">{dictionary.navigation.profile} →</Link>
          </section>
        )}
        {tourismMap.markers.length > 0 && (
          <section id="peta-wisata" className={styles.plan}>
            <div>
              <h2>Sebelum berkunjung</h2>
              <p>Pilih titik di peta untuk melihat lokasi dan petunjuk arah.</p>
            </div>
            <PublicMapEmbed markers={tourismMap.markers} locale="id" />
          </section>
        )}
        <GuideLinks
          id="destinasi"
          title={dictionary.navigation.destinations}
          href="/destinasi"
          items={destinations.destinations.map((item) => ({
            slug: item.slug,
            title: item.name,
          }))}
        />
        <div id="budaya">
          <GuideLinks
            id="rumah-adat"
            title={dictionary.navigation.traditionalHouses}
            href="/rumah-adat"
            items={houseItems}
          />
          <GuideLinks
            id="acara-budaya"
            title={dictionary.navigation.culturalEvents}
            href="/acara-budaya"
            items={eventItems}
          />
        </div>
        <GuideLinks
          id="homestay"
          title={dictionary.navigation.homestays}
          href="/homestay"
          items={homestayItems}
        />
        <GuideLinks
          id="paket-wisata"
          title={dictionary.navigation.tourismPackages}
          href="/paket-wisata"
          items={packageItems}
        />
        <GuideLinks
          id="umkm"
          title={dictionary.navigation.umkm}
          href="/umkm"
          items={umkmItems}
        />
      </div>
      <ExternalTourismLinks />
      <section id="contact" className={styles.questions}>
        <h2>Ada pertanyaan tentang kunjungan?</h2>
        <OfficialContactCta fallbackOnError />
      </section>
    </div>
  );
}
