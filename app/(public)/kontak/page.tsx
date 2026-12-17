import {
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { ContactHints } from "@/components/public/contact-hints";
import styles from "@/components/public/explore.module.css";
import { EmptyPanel } from "@/components/public/page-parts";
import { AccentText } from "@/components/public/accent-text";
import { getPublicOfficialContacts } from "@/features/official-contact/data";
import {
  selectExternalTourismLinks,
  type OfficialContactType,
} from "@/features/official-contact/model";
import { OfficialContactCta } from "@/features/official-contact/official-contact-cta";
import { cn } from "@/lib/utils";
import { buildPublicMetadata } from "@/features/seo/public-metadata";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { pill } from "@/components/public/pill";

const dictionary = PUBLIC_DICTIONARIES.id;
const copy = dictionary.pages;

export const metadata: Metadata = buildPublicMetadata({
  title: "Kontak Resmi",
  description:
    "Kanal resmi untuk pertanyaan mengenai pariwisata Desa Karang Bajo.",
});

const ACTION_LABELS: Record<OfficialContactType, string> = {
  whatsapp: "Chat lewat WhatsApp",
  phone: "Telepon",
  email: "Kirim email",
  url: "Buka tautan",
};

const CONTACT_ICONS: Record<OfficialContactType, LucideIcon> = {
  whatsapp: MessageCircle,
  phone: Phone,
  email: Mail,
  url: Globe,
};

export default async function OfficialContactPage() {
  const result = await getPublicOfficialContacts();
  if (result.kind === "error")
    throw new Error("PUBLIC_OFFICIAL_CONTACT_UNAVAILABLE");
  const hasContacts = Boolean(result.primaryWhatsapp || result.contacts.length);
  const platforms = new Map(
    selectExternalTourismLinks(result.contacts).map((link) => [
      link.href,
      link.platform,
    ]),
  );
  return (
    <div className={styles.page}>
      <div className={styles.contact}>
        <div>
          <p className={styles.eyebrow}>Kontak</p>
          <h1 className={styles.display}>
            <AccentText>{copy.contact.title}</AccentText>
          </h1>
          <p className={styles.lead}>{copy.contact.lead}</p>
          {hasContacts && (
            <ul className={styles.channels}>
              {result.primaryWhatsapp && (
                <li>
                  <a
                    href={result.primaryWhatsapp.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Hubungi desa melalui WhatsApp ${result.primaryWhatsapp.displayValue}`}
                    className={styles.channel}
                  >
                    <MessageCircle aria-hidden="true" />
                    <span>
                      <span className={styles.mono}>WhatsApp Desa</span>
                      <span className={styles.value}>
                        {result.primaryWhatsapp.displayValue}
                      </span>
                    </span>
                  </a>
                </li>
              )}
              {result.contacts.map((contact) => {
                const platform = platforms.get(contact.href);
                const Icon =
                  platform === "google-maps"
                    ? MapPin
                    : platform === "tripadvisor"
                      ? Star
                      : CONTACT_ICONS[contact.type];
                const action =
                  platform === "google-maps"
                    ? "Buka Google Maps"
                    : platform === "tripadvisor"
                      ? "Buka Tripadvisor"
                      : ACTION_LABELS[contact.type];
                return (
                  <li key={contact.id}>
                    <a
                      href={contact.href}
                      target={contact.external ? "_blank" : undefined}
                      rel={contact.external ? "noopener noreferrer" : undefined}
                      className={styles.channel}
                    >
                      <Icon aria-hidden="true" />
                      <span>
                        <span className={styles.mono}>{contact.label}</span>
                        <span className={styles.value}>
                          {contact.type === "url" ? action : contact.value}
                          <span className="sr-only">
                            {contact.external ? ", di tab baru" : ""}
                          </span>
                        </span>
                        {contact.description && (
                          <span className={cn(styles.text, "block")}>
                            {contact.description}
                          </span>
                        )}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {hasContacts ? (
          <ContactHints dictionary={dictionary}>
            {result.primaryWhatsapp && <OfficialContactCta guide />}
          </ContactHints>
        ) : (
          <EmptyPanel
            title="Kontak resmi belum tersedia"
            description="Sementara itu, informasi tempat bisa dibaca di halaman destinasi."
          >
            <Link href="/destinasi" className={pill()}>
              Lihat destinasi
            </Link>
          </EmptyPanel>
        )}
      </div>
    </div>
  );
}
