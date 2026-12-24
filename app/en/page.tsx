import { HomeBody } from "@/components/public/home-body";
import { PublicShell } from "@/components/public/public-shell";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { getPublishedEnglishCulturalEvents } from "@/features/public-cultural-events/english-data";
import {
  ENGLISH_CULTURAL_EVENT_COPY,
  formatEnglishCulturalEventSchedule,
} from "@/features/public-cultural-events/english-model";
import { getPublishedEnglishDestinations } from "@/features/public-destinations/english-data";
import { formatEnglishDestinationPrice } from "@/features/public-destinations/english-model";
import {
  getEventStatus,
  selectFeaturedEvent,
} from "@/features/public-content/event-status";
import { getPublishedEnglishHomestays } from "@/features/public-homestays/english-data";
import { formatEnglishHomestayPrice } from "@/features/public-homestays/english-model";
import { getPublishedEnglishTourismMapData } from "@/features/public-map/english-data";
import { getPublishedEnglishTourismPackages } from "@/features/public-tourism-packages/english-data";
import { formatEnglishTourismPackagePrice } from "@/features/public-tourism-packages/english-model";
import { getPublishedEnglishTraditionalHouses } from "@/features/public-traditional-houses/english-data";
import { getPublishedEnglishUmkms } from "@/features/public-umkms/english-data";
import { getPublishedEnglishVillageProfile } from "@/features/public-village-profile/english-data";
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

  const categories = [
    ...new Map(
      destinations.map((item) => [item.categoryId, item.categoryName]),
    ),
  ].map(([id, name], index) => ({
    id,
    name,
    slug: name.toLowerCase().replace(/\s+/g, "-"),
    display_order: index,
  }));
  const event = selectFeaturedEvent(events);
  const tourPackage = packages[0];

  return (
    <PublicShell locale="en" englishContactData={contactResult}>
      <HomeBody
        locale="en"
        dictionary={dictionary}
        destinations={destinations}
        categories={categories}
        categoryParam="category"
        formatFee={formatEnglishDestinationPrice}
        profile={
          profileResult.kind === "ready"
            ? // The opening sentence is enough here; the profile page has the rest.
              (
                profileResult.profile.summary ??
                profileResult.profile.description
              ).split(/(?<=\.)\s/)[0]
            : null
        }
        houses={houses.map((item) => ({
          slug: item.slug,
          title: item.name,
          summary: item.summary ?? item.description,
          image: item.primaryImage,
        }))}
        houseDestinationIds={houses.flatMap(
          (item) => item.linkedDestinationId ?? [],
        )}
        event={
          event && {
            slug: event.slug,
            title: event.title,
            summary: event.summary ?? event.description,
            image: event.primaryImage,
            status: getEventStatus(event),
            date:
              formatEnglishCulturalEventSchedule(event.startAt, true) ??
              ENGLISH_CULTURAL_EVENT_COPY.list.scheduleUnavailable,
            start:
              formatEnglishCulturalEventSchedule(event.startAt, event.allDay) ??
              ENGLISH_CULTURAL_EVENT_COPY.list.scheduleUnavailable,
            end: formatEnglishCulturalEventSchedule(event.endAt, event.allDay),
            place: event.locationName,
          }
        }
        stays={homestays.map((item) => ({
          slug: item.slug,
          title: item.name,
          summary: item.description,
          image: item.primaryImage,
          price: formatEnglishHomestayPrice(item.pricePerNight),
        }))}
        tourPackage={
          tourPackage
            ? {
                slug: tourPackage.slug,
                title: tourPackage.name,
                summary: tourPackage.summary ?? tourPackage.description,
                image: tourPackage.primaryImage,
                duration: `${tourPackage.durationValue} ${tourPackage.durationUnit}`,
                chips: [
                  formatEnglishTourismPackagePrice(tourPackage.price),
                  ...tourPackage.includedFacilities,
                ].slice(0, 3),
              }
            : null
        }
        businesses={businesses.map((item) => ({
          slug: item.slug,
          title: item.businessName,
          summary: item.description,
          image: item.primaryImage,
        }))}
        markers={tourismMapResult.markers}
        contact={
          <EnglishOfficialContactCta
            guide
            whatsappHref={
              contactResult.kind === "ready"
                ? contactResult.data.whatsappHref
                : null
            }
            copy={dictionary.home.contact}
          />
        }
      />
    </PublicShell>
  );
}
