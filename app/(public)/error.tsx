"use client";

import { PublicStatePanel } from "@/components/public/public-state-panel";
import { pill } from "@/components/public/pill";

export default function PublicError({ reset }: { reset: () => void }) {
  return (
    <PublicStatePanel
      state="error"
      title="Informasi belum dapat dimuat"
      description="Silakan coba kembali beberapa saat lagi."
    >
      <button type="button" onClick={reset} className={pill()}>
        Coba lagi
      </button>
    </PublicStatePanel>
  );
}
