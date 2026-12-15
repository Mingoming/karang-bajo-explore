import { resolveEnglishDetail } from "@/config/public-routes";
import { getPublishedEnglishCulturalEventBySlug } from "@/features/public-cultural-events/english-data";
import { getPublishedEnglishDestinationBySlug } from "@/features/public-destinations/english-data";
import { getPublishedEnglishHomestayBySlug } from "@/features/public-homestays/english-data";
import { getPublishedEnglishTourismPackageBySlug } from "@/features/public-tourism-packages/english-data";
import { getPublishedEnglishTraditionalHouseBySlug } from "@/features/public-traditional-houses/english-data";
import { getPublishedEnglishUmkmBySlug } from "@/features/public-umkms/english-data";

export async function GET(request: Request) {
  const pathname = new URL(request.url).searchParams.get("path") ?? "";
  const status = await resolveEnglishDetail(pathname, {
    destinations: getPublishedEnglishDestinationBySlug,
    tourismPackages: getPublishedEnglishTourismPackageBySlug,
    homestays: getPublishedEnglishHomestayBySlug,
    traditionalHouses: getPublishedEnglishTraditionalHouseBySlug,
    culturalEvents: getPublishedEnglishCulturalEventBySlug,
    umkm: getPublishedEnglishUmkmBySlug,
  });
  return Response.json(status, { headers: { "Cache-Control": "no-store" } });
}
