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
import { PublicShell } from "@/components/public/public-shell";
import { EnglishOfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { getPublishedEnglishDestinations } from "@/features/public-destinations/english-data";
import {
  getPublishedEnglishVillageProfile,
  getPublishedEnglishVillageProfileMetadata,
} from "@/features/public-village-profile/english-data";
import { getPublicEnglishVillageProfileTextSections } from "@/features/public-village-profile/english-model";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

const dictionary = PUBLIC_DICTIONARIES.en;
const copy = dictionary.villageProfile;
const pages = dictionary.pages;

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPublishedEnglishVillageProfileMetadata();

  if (!profile) {
    return buildPublicMetadata({
      title: copy.metadataUnavailableTitle,
      description: copy.metadataUnavailableDescription,
      noIndex: true,
      openGraphLocale: "en_US",
    });
  }

  return buildPublicMetadata({
    title: `${copy.metadataTitlePrefix}: ${profile.title}`,
    description: profile.description,
    openGraphLocale: "en_US",
  });
}

export default async function EnglishVillageProfilePage() {
  const result = await getPublishedEnglishVillageProfile();

  if (result.kind === "not-found") notFound();

  if (result.kind === "error") {
    throw new Error("PUBLIC_ENGLISH_VILLAGE_PROFILE_UNAVAILABLE");
  }

  // The profile has no photo of its own; a missing one only drops the picture.
  const [contactResult, places] = await Promise.all([
    getEnglishPublicShellData(),
    getPublishedEnglishDestinations(),
  ]);
  const photo =
    places.kind === "ready"
      ? places.destinations.find((item) => item.primaryImage)
      : undefined;
  const { profile } = result;

  const hasCoordinates =
    profile.latitude !== null && profile.longitude !== null;

  const mapHref =
    profile.googleMapsUrl ??
    (hasCoordinates
      ? `https://www.google.com/maps/search/?api=1&query=${profile.latitude},${profile.longitude}`
      : null);

  const textSections = getPublicEnglishVillageProfileTextSections(profile, {
    history: copy.historyHeading,
    vision: copy.visionHeading,
    mission: copy.missionHeading,
  });

  return (
    <PublicShell locale="en" englishContactData={contactResult}>
      <div className={styles.page}>
        <PageHero
          eyebrow={copy.eyebrow}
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
              <p className={styles.eyebrow}>{pages.profile.about}</p>
              <h2 className={styles.title}>
                <AccentText>{pages.profile.title}</AccentText>
              </h2>
            </div>
            <p className={styles.lead}>{profile.description}</p>
          </section>
        )}
        {textSections.length > 0 && (
          <Story eyebrow={pages.profile.sections}>
            {textSections.map((section) => (
              <StorySection
                key={section.title}
                id={`profile-${section.title.toLowerCase()}`}
                title={section.title}
              >
                <p>{section.content}</p>
              </StorySection>
            ))}
          </Story>
        )}
        {(profile.address || mapHref) && (
          <FactCards
            label={copy.locationHeading}
            facts={[
              Boolean(profile.address) && {
                label: copy.locationHeading,
                value: profile.address,
              },
            ]}
          >
            {mapHref && (
              <div className={styles.factActions}>
                <MapsLink
                  href={mapHref}
                  label={copy.openMap}
                  newTab={pages.newTab}
                />
              </div>
            )}
          </FactCards>
        )}
        <AskBand dictionary={dictionary}>
          <EnglishOfficialContactCta
            guide
            whatsappHref={
              contactResult.kind === "ready"
                ? contactResult.data.whatsappHref
                : null
            }
            copy={dictionary.home.contact}
          />
        </AskBand>
      </div>
    </PublicShell>
  );
}
