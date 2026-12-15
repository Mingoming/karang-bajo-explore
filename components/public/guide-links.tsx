import Link from "next/link";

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
    <section id={id}>
      <h2>
        <Link href={href}>{title}</Link>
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
