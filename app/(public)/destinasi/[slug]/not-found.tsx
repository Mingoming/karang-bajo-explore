import Link from "next/link";

import { PublicStatePanel } from "@/components/public/public-state-panel";
import { pill } from "@/components/public/pill";

export default function DestinationNotFound() {
  return (
    <PublicStatePanel
      state="empty"
      code="404"
      eyebrow="Tidak ditemukan"
      title="Destinasi tidak ditemukan"
      description="Destinasi ini tidak tersedia atau belum diterbitkan."
    >
      <Link href="/destinasi" className={pill()}>
        Kembali ke daftar destinasi
      </Link>
      <Link href="/peta-wisata" className={pill("outline")}>
        Lihat peta
      </Link>
    </PublicStatePanel>
  );
}
