"use client";

import { publicFonts } from "@/components/public/public-fonts";
import { PublicStatePanel } from "@/components/public/public-state-panel";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { pill } from "@/components/public/pill";

export default function EnglishError({ reset }: { reset: () => void }) {
  const copy = PUBLIC_DICTIONARIES.en.states;

  return (
    <main className={publicFonts}>
      <PublicStatePanel
        state="error"
        title={copy.errorTitle}
        description={copy.errorDescription}
      >
        <button type="button" onClick={reset} className={pill()}>
          {copy.retry}
        </button>
      </PublicStatePanel>
    </main>
  );
}
