"use client";

import { PublicStatePanel } from "@/components/public/public-state-panel";
import { pill } from "@/components/public/pill";

export default function DestinationError({ reset }: { reset: () => void }) {
  return (
    <PublicStatePanel
      state="error"
      title="Daftar destinasi belum dapat dimuat"
      description="Silakan coba kembali. Bagian lain situs tetap dapat digunakan."
    >
      <button type="button" onClick={reset} className={pill()}>
        Coba lagi
      </button>
    </PublicStatePanel>
  );
}
