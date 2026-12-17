import { PublicStatePanel } from "@/components/public/public-state-panel";

export default function PublicLoading() {
  return (
    <PublicStatePanel
      state="loading"
      title="Memuat informasi"
      description="Informasi publik sedang disiapkan."
    />
  );
}
