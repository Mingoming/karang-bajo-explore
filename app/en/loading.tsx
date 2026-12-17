import { PublicStatePanel } from "@/components/public/public-state-panel";
import { PUBLIC_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { publicFonts } from "@/components/public/public-fonts";

export default function EnglishLoading() {
  const copy = PUBLIC_DICTIONARIES.en.states;

  return (
    // English pages bring their own shell, so this state carries the fonts.
    <div className={publicFonts}>
      <PublicStatePanel
        state="loading"
        title={copy.loadingTitle}
        description={copy.loadingDescription}
      />
    </div>
  );
}
