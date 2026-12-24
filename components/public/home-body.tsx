import {
  Binoculars,
  CalendarCheck,
  CalendarDays,
  Compass,
  Landmark,
  Leaf,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  MoonStar,
  Plus,
  Signpost,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useId, type ReactNode } from "react";

import { getPublicRoute, type PublicRouteKey } from "@/config/public-routes";
import type {
  PublicDestination,
  PublicDestinationCategory,
} from "@/features/public-destinations/model";
import type { PublicMapMarker } from "@/features/public-map/model";
import { PublicMapEmbed } from "@/features/public-map/public-map-embed";
import type { SignedPublicMedia } from "@/features/public-media/model";
import { cn } from "@/lib/utils";
import type { PublicDictionary } from "@/lib/i18n/dictionaries";
import type { PublicLocale } from "@/lib/i18n/locale";

import { AccentText } from "./accent-text";
import styles from "./explore.module.css";
import { PhotoFrame } from "./photo-frame";
import { Reveal } from "./reveal";
import { pill } from "./pill";

export type HomeItem = Readonly<{
  slug: string;
  title: string;
  summary: string;
  image: SignedPublicMedia | null;
}>;

export type HomeStay = HomeItem & Readonly<{ price: string | null }>;

export type HomePackage = HomeItem &
  Readonly<{ duration: string; chips: readonly string[] }>;

export type HomeEvent = HomeItem &
  Readonly<{
    status: "held" | "upcoming" | null;
    date: string;
    start: string;
    end: string | null;
    place: string | null;
  }>;

type HomeBodyProps = Readonly<{
  locale: PublicLocale;
  dictionary: PublicDictionary;
  destinations: readonly PublicDestination[];
  categories: readonly PublicDestinationCategory[];
  formatFee: (fee: number | null) => string | null;
  profile: string | null;
  houses: readonly HomeItem[];
  /** Destinations that are also shown as a traditional house. */
  houseDestinationIds: readonly string[];
  event: HomeEvent | null;
  stays: readonly HomeStay[];
  tourPackage: HomePackage | null;
  businesses: readonly HomeItem[];
  markers: PublicMapMarker[];
  /** Query parameter that the destination list of this locale filters on. */
  categoryParam: string;
  /** The village contact action, with its own fallback when WhatsApp is unset. */
  contact: ReactNode;
}>;

const CATEGORY_ICONS: Readonly<Record<string, LucideIcon>> = {
  alam: Leaf,
  budaya: Landmark,
  religi: MoonStar,
  nature: Leaf,
  culture: Landmark,
  religion: MoonStar,
};

function PhotoCard({
  href,
  tag,
  title,
  text,
  item,
}: Readonly<{
  href: string;
  tag: string;
  title: string;
  text: string;
  item: Readonly<{ slug: string; image: SignedPublicMedia | null }>;
}>) {
  const titleId = useId();
  return (
    <Link href={href} aria-labelledby={titleId} className={styles.card}>
      <PhotoFrame
        photo={item.image}
        name={title}
        slug={item.slug}
        // A landscape photo is drawn wider than this tall card.
        sizes="(max-width: 1199px) 470px, 540px"
      />
      <span className={cn(styles.tag, styles.mono)}>{tag}</span>
      <Plus aria-hidden="true" className={styles.plus} />
      <div className={styles.cardText}>
        <h3 id={titleId}>{title}</h3>
        <p>{text}</p>
      </div>
    </Link>
  );
}

function Fact({
  icon: Icon,
  title,
  children,
}: Readonly<{ icon: LucideIcon; title: string; children: ReactNode }>) {
  return (
    <div className={styles.sign}>
      <Icon aria-hidden="true" />
      <div>
        <p className={styles.serif}>{title}</p>
        <p className={styles.text}>{children}</p>
      </div>
    </div>
  );
}

const pad = (index: number) => String(index + 1).padStart(2, "0");

export function HomeBody({
  locale,
  dictionary,
  destinations,
  categories,
  formatFee,
  profile,
  houses,
  houseDestinationIds,
  event,
  stays,
  tourPackage,
  businesses,
  markers,
  categoryParam,
  contact,
}: HomeBodyProps) {
  const copy = dictionary.home.explore;
  const route = (key: PublicRouteKey) => getPublicRoute(key, locale) ?? "/";
  const detail = (key: PublicRouteKey, slug: string) =>
    `${route(key)}/${encodeURIComponent(slug)}`;

  const lead =
    destinations.find(
      (item) => item.slug === "kampung-adat-karang-bajo" && item.primaryImage,
    ) ?? destinations.find((item) => item.primaryImage);
  const leadFee = lead && formatFee(lead.entranceFee);
  // The portrait photo that opens the village section.
  const second = destinations.find(
    (item) => item !== lead && item.primaryImage,
  );
  // Traditional houses have their own section, so other places come first.
  const places = [
    ...destinations.filter((item) => !houseDestinationIds.includes(item.id)),
    ...destinations.filter((item) => houseDestinationIds.includes(item.id)),
  ].slice(0, 5);
  const closing = places.findLast(
    (item) => !houseDestinationIds.includes(item.id),
  );
  const groups = categories
    .map((category) => ({
      category,
      items: destinations.filter((item) => item.categoryId === category.id),
    }))
    .filter((group) => group.items.length > 0);
  return (
    <div className={styles.page}>
      {/* Blocks stay visible when scripts never run. */}
      <noscript>
        <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
      </noscript>

      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.eyebrow}>{copy.heroEyebrow}</p>
          <h1 className={styles.display}>
            <AccentText>{copy.heroTitle}</AccentText>
          </h1>
          <p className={styles.lead}>{copy.heroLead}</p>
          <div className={styles.actions}>
            {destinations.length > 0 && (
              <Link href={route("destinations")} className={pill()}>
                {copy.heroPrimary}
              </Link>
            )}
            <Link
              href={route("tourismMap")}
              className={pill("outline")}
            >
              {copy.heroSecondary}
            </Link>
          </div>
          {lead && (
            <div className={styles.entry}>
              <Binoculars aria-hidden="true" />
              <div>
                <p className={styles.serif}>{copy.heroPlace}</p>
                <p className={styles.mono}>
                  {lead.latitude.toFixed(4)}, {lead.longitude.toFixed(4)}
                </p>
              </div>
            </div>
          )}
        </div>
        {lead && (
          <div className={styles.heroPhoto}>
            <PhotoFrame
              photo={lead.primaryImage}
              name={lead.name}
              slug={lead.slug}
              sizes="(max-width: 1199px) 100vw, 71vw"
              priority
            />
          </div>
        )}
        <p className={styles.annotation}>
          <span>{copy.heroNote}</span>
          {copy.heroNoteMore}
        </p>
        {lead && leadFee && (
          <Link
            href={detail("destinations", lead.slug)}
            className={styles.ticket}
          >
            <Ticket aria-hidden="true" />
            <div>
              <p className={styles.mono}>
                {copy.ticket} {leadFee}
              </p>
              <p className={styles.serif}>{lead.name}</p>
            </div>
          </Link>
        )}
      </section>

      {profile && (
        <section
          id="profil-desa"
          className={cn(styles.dark, styles.fieldNote)}
        >
          <div className={cn(styles.wrap, styles.trio)}>
            <Reveal className={styles.copy}>
              <p className={styles.eyebrow}>{copy.villageEyebrow}</p>
              <h2 className={styles.title}>{copy.villageTitle}</h2>
              <p className={styles.lead}>{profile}</p>
              <Link
                href={route("profile")}
                className={pill("outline")}
              >
                {copy.villageAction}
              </Link>
            </Reveal>
            {second && (
              <Reveal className={styles.arch} delay={0.1}>
                <PhotoFrame
                  photo={second.primaryImage}
                  name={second.name}
                  slug={second.slug}
                  sizes="(max-width: 1199px) 100vw, 590px"
                />
                <p className={cn(styles.caption, styles.mono)}>
                  {second.name}
                </p>
              </Reveal>
            )}
            <Reveal className={styles.signs} delay={0.2}>
              {groups.map(({ category, items }) => {
                const Icon = CATEGORY_ICONS[category.slug] ?? MapPin;
                return (
                  <Link
                    key={category.id}
                    href={`${route("destinations")}?${categoryParam}=${encodeURIComponent(category.slug)}`}
                    className={styles.sign}
                  >
                    <Icon aria-hidden="true" />
                    <div>
                      <p className={styles.serif}>{category.name}</p>
                      <p className={styles.text}>
                        {items[0].name}
                        {items.length > 1 &&
                          ` ${copy.more.replace("{count}", String(items.length - 1))}`}
                      </p>
                    </div>
                  </Link>
                );
              })}
              <p className={styles.hand}>{copy.villageNote}</p>
            </Reveal>
          </div>
        </section>
      )}

      {places.length > 0 && (
        <section id="destinasi">
          <div className={styles.wrap}>
            <Reveal className={styles.head}>
              <div>
                <p className={styles.eyebrow}>{copy.placesEyebrow}</p>
                <h2 className={styles.title}>
                  <AccentText>{copy.placesTitle}</AccentText>
                </h2>
              </div>
              <div>
                <p className={styles.text}>{copy.placesLead}</p>
                <Link
                  href={route("destinations")}
                  className={pill("outline")}
                >
                  {copy.placesAction}
                </Link>
              </div>
            </Reveal>
            <Reveal className={styles.cards}>
              {places.map((item, index) => (
                <PhotoCard
                  key={item.slug}
                  href={detail("destinations", item.slug)}
                  tag={`${pad(index)} · ${item.categoryName}`}
                  title={item.name}
                  text={item.summary}
                  item={{ slug: item.slug, image: item.primaryImage }}
                />
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {event && (
        <section id="acara-budaya" className={styles.cream}>
          <div className={cn(styles.wrap, styles.trio, styles.eventTrio)}>
            <Reveal className={styles.copy}>
              <p className={styles.eyebrow}>{copy.eventEyebrow}</p>
              <h2 className={styles.title}>
                <AccentText>
                  {copy.eventTitle.replace("{event}", event.title)}
                </AccentText>
              </h2>
              <p className={cn(styles.text, styles.clamp)}>{event.summary}</p>
              <Link
                href={detail("culturalEvents", event.slug)}
                className={pill()}
              >
                {copy.eventAction}
              </Link>
            </Reveal>
            <Reveal className={styles.petal} delay={0.1}>
              <div className={styles.petalPhoto}>
                <PhotoFrame
                  photo={event.image}
                  name={event.title}
                  slug={event.slug}
                  sizes="(max-width: 1199px) 100vw, 750px"
                />
              </div>
              <p className={styles.badge}>
                <CalendarDays aria-hidden="true" />
                <span>
                  <strong style={{ color: "var(--ink)" }}>{event.date}</strong>
                  {event.status && copy.eventStatus[event.status]}
                </span>
              </p>
              <p className={styles.hand}>{copy.eventNote}</p>
            </Reveal>
            <Reveal className={styles.signs} delay={0.2}>
              <Fact icon={CalendarDays} title={copy.eventStart}>
                {event.start}
              </Fact>
              {event.end && (
                <Fact icon={CalendarCheck} title={copy.eventEnd}>
                  {event.end}
                </Fact>
              )}
              {event.place && (
                <Fact icon={MapPin} title={copy.eventPlace}>
                  {event.place}
                </Fact>
              )}
              <Fact icon={MessageCircle} title={copy.eventAsk}>
                {copy.eventAskDetail}
              </Fact>
            </Reveal>
          </div>
        </section>
      )}

      {houses.length > 0 && (
        <section id="rumah-adat" className={cn(styles.dark, styles.night)}>
          <div className={styles.backdrop}>
            <PhotoFrame
              photo={lead?.primaryImage ?? null}
              name=""
              slug={lead?.slug ?? ""}
              sizes="640px"
            />
          </div>
          <div className={styles.wrap}>
            <Reveal className={styles.copy}>
              <p className={styles.eyebrow}>{copy.housesEyebrow}</p>
              <h2 className={styles.title}>
                <AccentText>{copy.housesTitle}</AccentText>
              </h2>
              <p className={styles.lead}>{copy.housesLead}</p>
              <Link
                href={route("traditionalHouses")}
                className={pill("sage")}
              >
                {copy.housesAction}
              </Link>
            </Reveal>
            <Reveal className={styles.cards} delay={0.1}>
              {houses.slice(0, 3).map((item, index) => (
                <PhotoCard
                  key={item.slug}
                  href={detail("traditionalHouses", item.slug)}
                  tag={`${copy.housesTag} · ${pad(index)}`}
                  // The tag already says it is a traditional house.
                  title={item.title.replace(/^Rumah Adat\s+/i, "")}
                  text={item.summary}
                  item={item}
                />
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {stays.length > 0 && (
        <section id="homestay">
          <div className={cn(styles.wrap, styles.stays)}>
            <Reveal className={styles.copy}>
              <p className={styles.eyebrow}>{copy.staysEyebrow}</p>
              <h2 className={styles.title}>
                <AccentText>{copy.staysTitle}</AccentText>
              </h2>
              <Link
                href={route("homestays")}
                className={pill("outline")}
              >
                {copy.staysAction}
              </Link>
            </Reveal>
            <Reveal className={styles.stayCards} delay={0.1}>
              {stays.slice(0, 2).map((item) => (
                <Link
                  key={item.slug}
                  href={detail("homestays", item.slug)}
                  aria-labelledby={`homestay-${item.slug}`}
                  className={styles.stay}
                >
                  <div className={styles.stayPhoto}>
                    <PhotoFrame
                      photo={item.image}
                      name={item.title}
                      slug={item.slug}
                      sizes="(max-width: 1199px) 264px, 392px"
                    />
                  </div>
                  <div className={styles.stayBody}>
                    <p className={cn(styles.stayMeta, styles.mono)}>
                      {dictionary.navigation.homestays}
                      {item.price && <span>{item.price}</span>}
                    </p>
                    <div className={styles.stayRow}>
                      <h3 id={`homestay-${item.slug}`}>{item.title}</h3>
                      <Plus aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {tourPackage && (
        <section id="paket-wisata">
          <div className={cn(styles.wrap, styles.offerWrap)}>
            <Reveal className={styles.offer}>
              <div className={styles.offerPhoto}>
                <PhotoFrame
                  photo={tourPackage.image}
                  name={tourPackage.title}
                  slug={tourPackage.slug}
                  sizes="(max-width: 1199px) 100vw, 640px"
                />
                <p className={styles.hand}>
                  {copy.packageNote.replace("{duration}", tourPackage.duration)}
                </p>
              </div>
              <div className={styles.offerCopy}>
                <p className={styles.eyebrow}>{copy.packageEyebrow}</p>
                <h2 className={styles.title}>
                  <AccentText>
                    {tourPackage.title.replace(/Karang Bajo$/, "*Karang Bajo*")}
                  </AccentText>
                </h2>
                <p className={styles.text}>{tourPackage.summary}</p>
                <ul className={styles.chips}>
                  {tourPackage.chips.map((chip) => (
                    <li key={chip}>{chip}</li>
                  ))}
                </ul>
                <Link
                  href={detail("tourismPackages", tourPackage.slug)}
                  className={pill()}
                >
                  {copy.packageAction}
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {businesses.length > 0 && (
        <section id="umkm">
          <div className={cn(styles.wrap, styles.offerWrap)}>
            <Reveal className={styles.copy}>
              <h2 className={styles.title}>{dictionary.navigation.umkm}</h2>
              <Link
                href={route("umkm")}
                className={pill("outline")}
              >
                {copy.businessesAction}
              </Link>
            </Reveal>
            <Reveal className={styles.cards}>
              {businesses.map((item, index) => (
                <PhotoCard
                  key={item.slug}
                  href={detail("umkm", item.slug)}
                  tag={`${dictionary.navigation.umkm} · ${pad(index)}`}
                  title={item.title}
                  text={item.summary}
                  item={item}
                />
              ))}
            </Reveal>
          </div>
        </section>
      )}

      <section
        id="rencana-kunjungan"
        className={cn(styles.cream, styles.route)}
      >
        <div style={{ position: "relative" }}>
          <p
            className={cn(styles.corner, styles.cornerTop, styles.mono)}
            aria-hidden="true"
          >
            {copy.heroPlace}
          </p>
          {lead && (
            <p
              className={cn(styles.corner, styles.cornerBottom, styles.mono)}
              aria-hidden="true"
            >
              {lead.latitude.toFixed(4)}, {lead.longitude.toFixed(4)}
            </p>
          )}
          <Compass aria-hidden="true" className={styles.compass} />
          <div className={styles.wrap}>
            <Reveal>
              <p className={styles.eyebrow}>{copy.routeEyebrow}</p>
              <h2 className={styles.title}>
                <AccentText>{copy.routeTitle}</AccentText>
              </h2>
              <p className={styles.text}>{copy.routeLead}</p>
            </Reveal>
            <Reveal className={styles.steps}>
              {(
                [
                  [MapPin, copy.stepPlaceTag, copy.stepPlace, copy.stepPlaceDetail],
                  [MapIcon, copy.stepMapTag, copy.stepMap, copy.stepMapDetail],
                  [Signpost, copy.stepAskTag, copy.stepAsk, copy.stepAskDetail],
                ] as const
              ).map(([Icon, tag, title, text], index) => (
                <div key={title} className={styles.step}>
                  <Icon aria-hidden="true" />
                  <p className={styles.mono}>
                    {pad(index)} · {tag}
                  </p>
                  <h3>{title}</h3>
                  <p className={styles.text}>{text}</p>
                </div>
              ))}
            </Reveal>
            {markers.length > 0 && (
              <div id="peta-wisata" className={styles.map}>
                <PublicMapEmbed markers={markers} locale={locale} />
              </div>
            )}
            <div className={styles.routeEnd}>
              <Link href={route("tourismMap")} className={pill()}>
                {copy.heroSecondary}
              </Link>
              <p className={styles.hand}>{copy.routeNote}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className={cn(styles.dark, styles.closing)}>
        <div className={styles.frame}>
          <div className={styles.backdrop}>
            <PhotoFrame
              photo={closing?.primaryImage ?? null}
              name=""
              slug={closing?.slug ?? ""}
              sizes="640px"
            />
          </div>
          <Reveal className={styles.frameCopy}>
            <p className={styles.hand}>{copy.closingNote}</p>
            <h2 className={styles.display}>
              <AccentText>{copy.closingTitle}</AccentText>
            </h2>
            <p className={styles.lead}>{copy.closingLead}</p>
            {contact}
          </Reveal>
        </div>
      </section>
    </div>
  );
}
