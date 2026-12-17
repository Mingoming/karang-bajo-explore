import Link from "next/link";

import { PublicShell } from "@/components/public/public-shell";
import { PublicStatePanel } from "@/components/public/public-state-panel";
import { PUBLIC_ENGLISH_DESTINATIONS_PATH } from "@/config/public-routes";
import { getEnglishPublicShellData } from "@/features/official-contact/public-shell-data";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { pill } from "@/components/public/pill";

export default async function EnglishNotFound() {
  const copy = PUBLIC_DICTIONARIES.en.states;

  return (
    <PublicShell
      locale="en"
      englishContactData={await getEnglishPublicShellData()}
    >
      <PublicStatePanel
        state="empty"
        code="404"
        eyebrow={copy.notFoundEyebrow}
        title={copy.notFoundTitle}
        description={copy.notFoundDescription}
      >
        <Link href="/en" className={pill()}>
          {copy.notFoundAction}
        </Link>
        <Link
          href={PUBLIC_ENGLISH_DESTINATIONS_PATH}
          className={pill("outline")}
        >
          {PUBLIC_DICTIONARIES.en.home.explore.heroPrimary}
        </Link>
      </PublicStatePanel>
    </PublicShell>
  );
}
