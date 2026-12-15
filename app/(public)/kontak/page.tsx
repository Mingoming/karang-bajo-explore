import type { Metadata } from "next";
import Link from "next/link";

import styles from "@/components/public/guide.module.css";
import { Button } from "@/components/ui/button";
import { getPublicOfficialContacts } from "@/features/official-contact/data";
import {
  selectExternalTourismLinks,
  type OfficialContactType,
} from "@/features/official-contact/model";
import { buildPublicMetadata } from "@/features/seo/public-metadata";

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
    <div className={styles.guide}>
      <header className={styles.title}>
        <h1>Kontak Desa</h1>
        <p>
          Untuk pertanyaan tentang kunjungan ke Karang Bajo, gunakan kanal resmi
          desa di bawah ini.
        </p>
      </header>
      <div className={styles.channels}>
        {!hasContacts ? (
          <div className={styles.empty} role="status">
            <h2>Kontak resmi belum tersedia</h2>
            <p>
              Sementara itu, informasi tempat bisa dibaca di halaman destinasi.
            </p>
            <Button asChild size="lg">
              <Link href="/destinasi">Lihat destinasi</Link>
            </Button>
          </div>
        ) : (
          <ul>
            {result.primaryWhatsapp ? (
              <li>
                <h2>WhatsApp Desa</h2>
                <p>{result.primaryWhatsapp.displayValue}</p>
                <Button asChild size="lg">
                  <a
                    href={result.primaryWhatsapp.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Hubungi desa melalui WhatsApp ${result.primaryWhatsapp.displayValue}`}
                  >
                    Hubungi WhatsApp Desa
                  </a>
                </Button>
              </li>
            ) : null}
            {result.contacts.map((contact) => (
              <li key={contact.id}>
                <h2>{contact.label}</h2>
                {contact.type !== "url" ? <p>{contact.value}</p> : null}
                {contact.description ? <p>{contact.description}</p> : null}
                <Button asChild variant="outline" size="lg">
                  <a
                    href={contact.href}
                    target={contact.external ? "_blank" : undefined}
                    rel={contact.external ? "noopener noreferrer" : undefined}
                  >
                    {platforms.get(contact.href) === "google-maps"
                      ? "Buka Google Maps"
                      : platforms.get(contact.href) === "tripadvisor"
                        ? "Buka Tripadvisor"
                        : ACTION_LABELS[contact.type]}
                    <span className="sr-only">
                      : {contact.label}
                      {contact.external ? ", di tab baru" : ""}
                    </span>
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
