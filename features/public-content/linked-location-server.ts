import "server-only";

import { cache } from "react";

import type { PublicLocale } from "@/lib/i18n/locale";
import { createClient } from "@/lib/supabase/server";

import { queryLinkedLocations } from "./linked-location";

/** Read once per request, however many loaders on the page need it. */
export const getLinkedLocations = cache(async (locale: PublicLocale) =>
  queryLinkedLocations(await createClient(), locale),
);
