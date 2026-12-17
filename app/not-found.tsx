import Link from "next/link";

import { PublicShell } from "@/components/public/public-shell";
import { PublicStatePanel } from "@/components/public/public-state-panel";
import { pill } from "@/components/public/pill";

export default function NotFound() {
  return (
    <PublicShell locale="id">
      <PublicStatePanel
        state="empty"
        code="404"
        eyebrow="Tidak ditemukan"
        title="Halaman tidak ditemukan"
        description="Halaman yang Anda cari tidak tersedia atau alamatnya tidak tepat."
      >
        <Link href="/" className={pill()}>
          Kembali ke beranda
        </Link>
        <Link href="/destinasi" className={pill("outline")}>
          Lihat destinasi
        </Link>
      </PublicStatePanel>
    </PublicShell>
  );
}
