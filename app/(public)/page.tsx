import { HomeBody } from "@/components/public/home-body";
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import {
  formatRupiah,
  type PublicContentBase,
} from "@/features/public-content/model";
import { getPublishedDestinations } from "@/features/public-destinations/data";
import { formatDestinationPrice } from "@/features/public-destinations/model";
import {
  formatPublicEventSchedule,
  getPublishedCulturalEvents,
  getPublishedHomestays,
  getPublishedPackages,
  getPublishedTraditionalHouses,
  getPublishedUmkms,
  type PublicCulturalEvent,
  type PublicPackage,
} from "@/features/public-domains/data";
import {
  getEventStatus,
  selectFeaturedEvent,
} from "@/features/public-content/event-status";
import { getPublishedPublicMapData } from "@/features/public-map/data";
import { getPublishedVillageProfile } from "@/features/public-village-profile/data";
import { getPublicVillageProfileExcerpt } from "@/features/public-village-profile/model";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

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

function toHomeItem(item: PublicContentBase) {
  return {
    slug: item.slug,
    title: item.title,
    summary: item.summary,
    image: item.primaryImage,
  };
}

function toHomeEvent(items: readonly PublicCulturalEvent[]) {
  const event = selectFeaturedEvent(items);
  if (!event) return null;
  return {
    ...toHomeItem(event),
    status: getEventStatus(event),
    date: formatPublicEventSchedule(event.startAt, true),
    start: formatPublicEventSchedule(event.startAt, event.allDay),
    end: event.endAt && formatPublicEventSchedule(event.endAt, event.allDay),
    place: event.locationName,
  };
}

function toHomePackage(item: PublicPackage | undefined) {
  if (!item) return null;
  return {
    ...toHomeItem(item),
    duration: `${item.durationValue} ${item.durationUnit}`,
    chips: [
      ...(item.price === null ? [] : [formatRupiah(item.price)]),
      ...item.facilities,
    ].slice(0, 3),
  };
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
    getPublishedHomestays(),
    getPublishedUmkms(),
    getPublishedTraditionalHouses(),
    getPublishedCulturalEvents(),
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
  const homestayItems = requirePublicItems(homestays, "HOMESTAYS").slice(0, 3);
  const umkmItems = requirePublicItems(umkms, "UMKMS").slice(0, 3);
  const houseItems = requirePublicItems(houses, "TRADITIONAL_HOUSES");
  const eventItems = requirePublicItems(events, "CULTURAL_EVENTS");

  return (
    <HomeBody
      locale="id"
      dictionary={PUBLIC_DICTIONARIES.id}
      destinations={destinations.destinations}
      categories={destinations.categories}
      formatFee={formatDestinationPrice}
      profile={
        profile.kind === "ready"
          ? // The opening sentence is enough here; the profile page has the rest.
            getPublicVillageProfileExcerpt(profile.profile).split(
              /(?<=\.)\s/,
            )[0]
          : null
      }
      houses={houseItems.slice(0, 3).map(toHomeItem)}
      houseDestinationIds={houseItems.flatMap(
        (item) => item.linkedDestinationId ?? [],
      )}
      event={toHomeEvent(eventItems)}
      stays={homestayItems.map((item) => ({
        ...toHomeItem(item),
        price:
          item.pricePerNight === null
            ? null
            : `${formatRupiah(item.pricePerNight)} per malam`,
      }))}
      tourPackage={toHomePackage(packageItems[0])}
      businesses={umkmItems.map(toHomeItem)}
      markers={tourismMap.markers}
      categoryParam="kategori"
      contact={<OfficialContactCta guide fallbackOnError />}
    />
  );
}
