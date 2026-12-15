import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { PublicDestination } from "@/features/public-destinations/model";
import type { PublicDictionary } from "@/lib/i18n/dictionaries";

import { DestinationPhoto } from "./destination-photo";
import styles from "./guide.module.css";

export function DestinationPlaces({
  id,
  href,
  copy,
  destinations,
}: Readonly<{
  id: string;
  href: string;
  copy: PublicDictionary["home"]["places"];
  destinations: readonly PublicDestination[];
}>) {
  if (!destinations.length) return null;
  return (
    <section id={id} className={`${styles.wrap} ${styles.places}`}>
      <h2>{copy.title}</h2>
      {destinations.slice(0, 3).map((item) => {
        const link = `${href}/${encodeURIComponent(item.slug)}`;
        return (
          <article key={item.slug} className={styles.place}>
            <div className={styles.text}>
              <h3>
                <Link href={link}>{item.name}</Link>
              </h3>
              <p>{item.summary}</p>
              <Button asChild size="lg">
                <Link href={link}>
                  {copy.action}
                  <span className="sr-only">: {item.name}</span>
                </Link>
              </Button>
            </div>
            {item.primaryImage?.signedUrl && (
              <DestinationPhoto
                photo={item.primaryImage}
                name={item.name}
                slug={item.slug}
                sizes="(max-width: 1023px) 100vw, 50vw"
              />
            )}
          </article>
        );
      })}
      {destinations.length > 3 && (
        <Button asChild variant="outline" size="lg" className="mt-12">
          <Link href={href}>{copy.all}</Link>
        </Button>
      )}
    </section>
  );
}
