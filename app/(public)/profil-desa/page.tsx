import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AccentText } from "@/components/public/accent-text";
import styles from "@/components/public/explore.module.css";
import {
  AskBand,
  FactCards,
  MapsLink,
  PageHero,
  Story,
  StorySection,
} from "@/components/public/page-parts";
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getPublishedDestinations } from "@/features/public-destinations/data";
import {
  getPublishedVillageProfile,
  getPublishedVillageProfileMetadata,
} from "@/features/public-village-profile/data";
import { getPublicVillageProfileTextSections } from "@/features/public-village-profile/model";
import { cn } from "@/lib/utils";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";

const dictionary = PUBLIC_DICTIONARIES.id;
const copy = dictionary.pages;

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPublishedVillageProfileMetadata();

  if (!profile) {
    return buildPublicMetadata({
      title: "Profil desa belum tersedia",
      description:
        "Profil resmi Desa Karang Bajo belum tersedia atau belum diterbitkan.",
      noIndex: true,
    });
  }

  return buildPublicMetadata({
    title: `Profil ${profile.title}`,
    description: profile.description,
  });
}

export default async function VillageProfilePage() {
  const result = await getPublishedVillageProfile();

  if (result.kind === "not-found") notFound();
  if (result.kind === "error") {
    throw new Error("PUBLIC_VILLAGE_PROFILE_UNAVAILABLE");
  }

  const { profile } = result;
  const hasCoordinates =
    profile.latitude !== null && profile.longitude !== null;

  const mapHref =
    profile.googleMapsUrl ??
    (hasCoordinates
      ? `https://www.google.com/maps/search/?api=1&query=${profile.latitude},${profile.longitude}`
      : null);

  // The profile has no photo of its own; a missing one only drops the picture.
  const places = await getPublishedDestinations();
  const photo =
    places.kind === "ready"
      ? places.destinations.find((item) => item.primaryImage)
      : undefined;
  const sections = getPublicVillageProfileTextSections(profile);

  return (
    <div className={styles.page}>
      <PageHero
        eyebrow="Profil Desa"
        title={profile.name}
        lead={profile.summary ?? profile.description}
        photo={
          photo && {
            media: photo.primaryImage,
            name: photo.name,
            slug: photo.slug,
          }
        }
      />
      {profile.summary && (
        <section className={cn(styles.wrap, styles.about)}>
          <div>
            <p className={styles.eyebrow}>{copy.profile.about}</p>
            <h2 className={styles.title}>
              <AccentText>{copy.profile.title}</AccentText>
            </h2>
          </div>
          <p className={styles.lead}>{profile.description}</p>
        </section>
      )}
      {sections.length > 0 && (
        <Story eyebrow={copy.profile.sections}>
          {sections.map((section) => (
            <StorySection
              key={section.title}
              id={`profil-${section.title.toLowerCase()}`}
              title={section.title}
            >
              <p>{section.content}</p>
            </StorySection>
          ))}
        </Story>
      )}
      {(profile.address || mapHref) && (
        <FactCards
          label="Lokasi"
          facts={[
            Boolean(profile.address) && {
              label: "Lokasi",
              value: profile.address,
            },
          ]}
        >
          {mapHref && (
            <div className={styles.factActions}>
              <MapsLink
                href={mapHref}
                label="Buka lokasi di peta"
                newTab={copy.newTab}
              />
            </div>
          )}
        </FactCards>
      )}
      <AskBand dictionary={dictionary}>
        <OfficialContactCta guide fallbackOnError />
      </AskBand>
    </div>
  );
}
