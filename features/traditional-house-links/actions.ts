"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdministrator } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

import { isValidTraditionalHouseId } from "../traditional-houses/model";

const TABLE = "traditional_house_destination_links";

function finish(houseId: string, outcome: string): never {
  // Maps, home pages, lists, and both details read the link in both languages.
  revalidatePath("/", "layout");
  redirect(
    `/admin/rumah-adat/${houseId}/edit?link=${outcome}#destination-link-title`,
  );
}

export async function linkDestination(houseId: string, formData: FormData) {
  await requireAdministrator();
  const destinationId = String(formData.get("destination_id") ?? "");
  if (!isValidTraditionalHouseId(houseId)) redirect("/admin/rumah-adat");
  if (!isValidTraditionalHouseId(destinationId)) finish(houseId, "empty");

  const supabase = await createClient();
  const { error } = await supabase
    .from(TABLE)
    .insert({ traditional_house_id: houseId, destination_id: destinationId });

  if (error) {
    console.error("Penghubungan destinasi gagal.", { code: error.code });
    finish(houseId, error.code === "23505" ? "taken" : "failed");
  }
  finish(houseId, "linked");
}

export async function unlinkDestination(houseId: string) {
  await requireAdministrator();
  if (!isValidTraditionalHouseId(houseId)) redirect("/admin/rumah-adat");

  const supabase = await createClient();
  const { error } = await supabase
    .from(TABLE)
    .delete()
    .eq("traditional_house_id", houseId);

  if (error) {
    console.error("Pelepasan hubungan destinasi gagal.", { code: error.code });
    finish(houseId, "failed");
  }
  finish(houseId, "unlinked");
}
