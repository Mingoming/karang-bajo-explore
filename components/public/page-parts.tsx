import { Plus } from "lucide-react";
import Link from "next/link";
import { useId, type ReactNode } from "react";

import type { SignedPublicMedia } from "@/features/public-media/model";
import { cn } from "@/lib/utils";
import type { PublicDictionary } from "@/lib/i18n/dictionaries";

import { AccentText } from "./accent-text";
import styles from "./explore.module.css";
import { PhotoFrame } from "./photo-frame";
import { pill } from "./pill";

type Photo = Readonly<{
  media: SignedPublicMedia | null;
  name: string;
  slug: string;
}>;

/** Page opening: copy beside one photo, or centred copy when there is none. */
export function PageHero({
  eyebrow,
  title,
  lead,
  photo,
}: Readonly<{
  eyebrow: string;
  title: string;
  lead: string;
  photo?: Photo | null;
}>) {
  const media = photo?.media ?? null;
  return (
    <header
      className={cn(styles.opening, media ? undefined : styles.openingCentred)}
    >
      <div>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1 className={styles.display}>
          <AccentText>{title}</AccentText>
        </h1>
        <p className={styles.lead}>{lead}</p>
      </div>
      {photo && media && (
        <div className={styles.openingPhoto}>
          <PhotoFrame
            photo={media}
            name={photo.name}
            slug={photo.slug}
            sizes="(max-width: 1199px) 100vw, 590px"
            priority
          />
        </div>
      )}
    </header>
  );
}

/** Photo card used by every list that holds several items. */
export function ItemCard({
  href,
  label,
  image,
  slug,
  status,
  meta,
  title,
  text,
}: Readonly<{
  href: string;
  /** Accessible name when the title alone is not enough. */
  label?: string;
  image: SignedPublicMedia | null;
  slug: string;
  status?: string | null;
  meta?: string | null;
  title: string;
  text?: string | null;
}>) {
  // Without this the link would read out its category, price and summary too.
  const titleId = useId();
  return (
    <Link
      href={href}
      aria-label={label}
      aria-labelledby={label ? undefined : titleId}
      className={styles.item}
    >
      <div className={styles.itemPhoto}>
        <PhotoFrame
          photo={image}
          name={title}
          slug={slug}
          sizes="(max-width: 809px) 100vw, 480px"
        />
        {status && (
          <span className={cn(styles.itemStatus, styles.mono)}>{status}</span>
        )}
      </div>
      <div className={styles.itemBody}>
        <div>
          {meta && (
            <p className={cn(styles.itemMeta, styles.mono)}>{meta}</p>
          )}
          <h3 id={titleId}>{title}</h3>
          {text && <p className={styles.itemText}>{text}</p>}
        </div>
        <Plus aria-hidden="true" />
      </div>
    </Link>
  );
}

/** Wide card for collections that usually hold one or two items. */
export function OfferCard({
  href,
  action,
  image,
  slug,
  note,
  eyebrow,
  title,
  text,
  chips,
}: Readonly<{
  href: string;
  action: string;
  image: SignedPublicMedia | null;
  slug: string;
  note?: string | null;
  eyebrow: string;
  title: string;
  text: string | null;
  chips: readonly string[];
}>) {
  return (
    <article className={styles.offer}>
      <div className={styles.offerPhoto}>
        <PhotoFrame
          photo={image}
          name={title}
          slug={slug}
          sizes="(max-width: 1199px) 100vw, 640px"
        />
        {note && <p className={styles.hand}>{note}</p>}
      </div>
      <div className={styles.offerCopy}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h3 className={styles.title}>{title}</h3>
        {text && <p className={cn(styles.text, styles.clamp)}>{text}</p>}
        {chips.length > 0 && (
          <ul className={styles.chips}>
            {chips.map((chip) => (
              <li key={chip}>{chip}</li>
            ))}
          </ul>
        )}
        <Link href={href} className={pill()}>
          {action}
          <span className="sr-only">: {title}</span>
        </Link>
      </div>
    </article>
  );
}

/** Says what is missing and where to go instead. */
export function EmptyPanel({
  title,
  description,
  children,
}: Readonly<{ title: string; description: string; children?: ReactNode }>) {
  return (
    <div className={styles.emptyPanel} role="status">
      <p className={cn(styles.title, styles.serif)}>{title}</p>
      <p className={styles.lead}>{description}</p>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  );
}

/** Dark closing band; children hold the village contact action. */
export function AskBand({
  dictionary,
  title,
  description,
  children,
}: Readonly<{
  dictionary: PublicDictionary;
  title?: string;
  description?: string;
  children: ReactNode;
}>) {
  const copy = dictionary.pages.ask;
  return (
    <section className={styles.bandWrap}>
      <div className={cn(styles.dark, styles.band)}>
        <div>
          <p className={styles.hand}>{copy.note}</p>
          <h2 className={styles.title}>{title ?? copy.title}</h2>
          <p className={styles.lead}>{description ?? copy.description}</p>
        </div>
        {children}
      </div>
    </section>
  );
}

/** Detail opening: the way back, a category, the name and one photo. */
export function DetailHero({
  parent,
  tag,
  title,
  summary,
  photo,
  breadcrumbLabel,
}: Readonly<{
  parent: Readonly<{ href: string; label: string }>;
  tag: string | null;
  title: string;
  summary: string | null;
  photo: Photo;
  breadcrumbLabel: string;
}>) {
  return (
    <header className={cn(styles.opening, styles.detailOpening)}>
      <div>
        <nav aria-label={breadcrumbLabel}>
          <Link href={parent.href} className={cn(styles.parent, styles.mono)}>
            {parent.label}
          </Link>
          <span className="sr-only" aria-current="page">
            {title}
          </span>
        </nav>
        {tag && <p className={cn(styles.status, styles.mono)}>{tag}</p>}
        <h1 className={styles.display}>{title}</h1>
        {summary && <p className={cn(styles.lead, styles.clamp)}>{summary}</p>}
      </div>
      {photo.media && (
        <div className={styles.openingPhoto}>
          <PhotoFrame
            photo={photo.media}
            name={photo.name}
            slug={photo.slug}
            sizes="(max-width: 809px) 120vw, (max-width: 1199px) 100vw, 750px"
            priority
          />
        </div>
      )}
    </header>
  );
}

/** About one metre of precision; longer values only add noise. */
export function formatCoordinates(latitude: number, longitude: number) {
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}

export type Fact = Readonly<{
  label: string;
  value: ReactNode;
  note?: string | null;
}>;

/** Practical facts under the detail opening. Empty facts are left out. */
export function FactCards({
  label,
  facts,
  children,
}: Readonly<{
  label: string;
  facts: readonly (Fact | null | false)[];
  children?: ReactNode;
}>) {
  const shown = facts.filter((fact): fact is Fact => Boolean(fact));
  if (shown.length === 0 && !children) return null;
  return (
    <section aria-label={label} className={styles.facts}>
      {shown.length > 0 && (
        <dl>
          {shown.map((fact) => (
            <div key={fact.label}>
              <dt className={styles.mono}>{fact.label}</dt>
              <dd>{fact.value}</dd>
              {fact.note && <dd className={styles.text}>{fact.note}</dd>}
            </div>
          ))}
        </dl>
      )}
      {children}
    </section>
  );
}

export function Story({
  eyebrow,
  children,
}: Readonly<{ eyebrow: string; children: ReactNode }>) {
  return (
    <div className={styles.storyField}>
      <div className={styles.story}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        {children}
      </div>
    </div>
  );
}

export function StorySection({
  id,
  title,
  children,
}: Readonly<{ id: string; title: string; children: ReactNode }>) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  );
}

export function MapsLink({
  href,
  label,
  newTab,
}: Readonly<{ href: string; label: string; newTab: string }>) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={pill("outline")}
    >
      {label}
      <span className="sr-only">, {newTab}</span>
    </a>
  );
}

/** Photos other than the one that already opens the page. */
export function PhotoGallery({
  id,
  title,
  images,
  primaryImageId,
}: Readonly<{
  id: string;
  title: string;
  images: readonly SignedPublicMedia[];
  primaryImageId: string | null;
}>) {
  const visible = images.filter(
    (image) => image.signedUrl && image.id !== primaryImageId,
  );
  if (visible.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <div className={styles.gallery}>
        {visible.map((image) => (
          <figure key={image.id}>
            <div>
              <PhotoFrame
                photo={image}
                name={title}
                slug=""
                sizes="(max-width: 809px) 100vw, 348px"
              />
            </div>
            {image.caption && <figcaption>{image.caption}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}

/** Other items of the same collection, shown under a detail page. */
export function MoreItems({
  dictionary,
  action,
  href,
  children,
}: Readonly<{
  dictionary: PublicDictionary;
  action: string;
  href: string;
  children: ReactNode[];
}>) {
  if (children.length === 0) return null;
  const copy = dictionary.pages.more;
  return (
    <section className={styles.wrap}>
      <div className={styles.moreHead}>
        <div>
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <h2 className={styles.title}>
            <AccentText>{copy.title}</AccentText>
          </h2>
        </div>
        <Link href={href} className={pill("outline")}>
          {action}
        </Link>
      </div>
      <div className={styles.items}>{children}</div>
    </section>
  );
}
