import Link from "next/link";
import styles from "./guide.module.css";

export function GuideLinks({
  id,
  title,
  href,
  items,
}: {
  id: string;
  title: string;
  href: string;
  items: readonly { slug: string; title: string }[];
}) {
  if (!items.length) return null;
  return (
    <section className={styles.row} id={id}>
      <h2>
        <Link href={href}>
          {title} <span aria-hidden="true">→</span>
        </Link>
      </h2>
      <ul>
        {items.slice(0, 3).map((item) => (
          <li key={item.slug}>
            <Link href={`${href}/${encodeURIComponent(item.slug)}`}>
              {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
