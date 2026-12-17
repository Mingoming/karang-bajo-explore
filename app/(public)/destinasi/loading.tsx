import { PublicStatePanel } from "@/components/public/public-state-panel";

export default function DestinationLoading() {
  return (
    <PublicStatePanel
      state="loading"
      title="Memuat destinasi"
      description="Daftar destinasi yang telah diterbitkan sedang disiapkan."
    />
  );
}
