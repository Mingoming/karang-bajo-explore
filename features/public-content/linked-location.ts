import type { SupabaseClient } from "@supabase/supabase-js";

import type { PublicLocale } from "../../lib/i18n/locale.ts";
import { getPublicMapNavigationUrl } from "../public-map/model.ts";

export const LINKED_LOCATION_VIEWS = {
  id: "published_traditional_house_destination_links",
  en: "published_english_traditional_house_destination_links",
} as const;

export type LinkedLocation = Readonly<{
  traditional_house_id: string;
  destination_id: string;
  name: string;
  latitude: number | string;
  longitude: number | string;
  google_maps_url: string | null;
}>;

export async function queryLinkedLocations(
  supabase: SupabaseClient,
  locale: PublicLocale,
): Promise<LinkedLocation[]> {
  const { data, error } = await supabase
    .from(LINKED_LOCATION_VIEWS[locale])
    .select(
      "traditional_house_id,destination_id,name,latitude,longitude,google_maps_url",
    )
    .overrideTypes<LinkedLocation[], { merge: false }>();

  // A failed read leaves each house on its own public data.
  if (error || !Array.isArray(data)) {
    console.error("Pembacaan lokasi terhubung gagal.", { code: error?.code });
    return [];
  }
  return data;
}

/** A linked house reads its name, point, and Maps link from the destination. */
export function applyLinkedLocations<T extends { id: string }>(
  houses: readonly T[],
  links: readonly LinkedLocation[],
): (T & { destination_id?: string })[] {
  const byHouse = new Map(
    links.map((link) => [link.traditional_house_id, link]),
  );

  return houses.map((house) => {
    const link = byHouse.get(house.id);
    if (!link) return house;
    const { destination_id, name, latitude, longitude } = link;
    return {
      ...house,
      destination_id,
      name,
      latitude,
      longitude,
      // Without a saved link the destination and the map point at the
      // coordinates, so the house page does the same.
      google_maps_url:
        link.google_maps_url ??
        getPublicMapNavigationUrl({
          googleMapsUrl: null,
          latitude: Number(latitude),
          longitude: Number(longitude),
        }),
    };
  });
}
