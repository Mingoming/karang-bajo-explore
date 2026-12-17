import Link from "next/link";

import { PublicStatePanel } from "@/components/public/public-state-panel";
import { pill } from "@/components/public/pill";

export default function PublicNotFound() {
  return (
    <PublicStatePanel
      state="empty"
      code="404"
      eyebrow="Tidak ditemukan"
      title="Informasi tidak ditemukan"
      description="Konten mungkin belum diterbitkan atau alamatnya tidak tersedia."
    >
      <Link href="/" className={pill()}>
        Kembali ke beranda
      </Link>
      <Link href="/destinasi" className={pill("outline")}>
        Lihat destinasi
      </Link>
    </PublicStatePanel>
  );
}
