import { Check } from "lucide-react";
import type { ReactNode } from "react";

import type { PublicDictionary } from "@/lib/i18n/dictionaries";

import styles from "./explore.module.css";

/** What to mention in the first message, next to the contact action. */
export function ContactHints({
  dictionary,
  children,
}: Readonly<{ dictionary: PublicDictionary; children: ReactNode }>) {
  const copy = dictionary.pages.contact;
  return (
    <section className={styles.askCard}>
      <h2>{copy.askTitle}</h2>
      <ul className={styles.ticks}>
        {[copy.askDate, copy.askPeople, copy.askPlace].map((hint) => (
          <li key={hint}>
            <Check aria-hidden="true" />
            {hint}
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}
