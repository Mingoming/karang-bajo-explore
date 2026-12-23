import { requireAdministrator } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export type LinkDestination = Readonly<{
  id: string;
  name: string;
  status: "draft" | "published" | "archived";
  latitude: number;
  longitude: number;
  google_maps_url: string | null;
}>;

export type DestinationLinkData = Readonly<{
  current: LinkDestination | null;
  options: LinkDestination[];
}>;

export async function getDestinationLinkData(
  houseId: string,
): Promise<DestinationLinkData | null> {
  await requireAdministrator();
  const supabase = await createClient();
  const [links, destinations] = await Promise.all([
    supabase
      .from("traditional_house_destination_links")
      .select("traditional_house_id,destination_id")
      .overrideTypes<
        { traditional_house_id: string; destination_id: string }[],
        { merge: false }
      >(),
    supabase
      .from("destinations")
      .select("id,name,status,latitude,longitude,google_maps_url")
      .order("name")
      .overrideTypes<LinkDestination[], { merge: false }>(),
  ]);
  if (links.error || destinations.error) return null;

  const currentId = links.data.find(
    (link) => link.traditional_house_id === houseId,
  )?.destination_id;
  const takenIds = new Set(links.data.map((link) => link.destination_id));

  return {
    current: destinations.data.find(({ id }) => id === currentId) ?? null,
    options: destinations.data.filter(
      ({ id, status }) => status !== "archived" && !takenIds.has(id),
    ),
  };
}
