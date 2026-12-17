import sharp from "sharp";

import { isValidMediaUuid } from "@/features/media/model";
import {
  isPublicMediaEntityType,
  PUBLIC_MEDIA_ENTITY_CONFIG,
  type PublicMediaReference,
} from "@/features/public-media/model";
import { PUBLIC_PHOTO_WIDTHS } from "@/features/public-media/photo-widths";
import { signPublishedMedia } from "@/features/public-media/server";
import { createClient } from "@/lib/supabase/server";

// Browser and CDN time add up to the 600 seconds a signed URL lives, so an
// unpublished photo never stays available longer than it did before.
const CACHE_CONTROL = "public, max-age=300, s-maxage=300";

function notFound() {
  return new Response(null, {
    status: 404,
    headers: { "Cache-Control": "no-store" },
  });
}

/** A published photo, scaled down to the size the page needs. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ entity: string; id: string }> },
) {
  const { entity, id } = await params;
  const width = Number(new URL(request.url).searchParams.get("w"));
  if (
    !isPublicMediaEntityType(entity) ||
    !isValidMediaUuid(id) ||
    !PUBLIC_PHOTO_WIDTHS.some((allowed) => allowed === width)
  ) {
    return notFound();
  }

  const { publishedView, parentForeignKey } =
    PUBLIC_MEDIA_ENTITY_CONFIG[entity];
  const started = performance.now();
  const supabase = await createClient();
  // The published view decides; the visitor never supplies a storage path.
  const { data } = await supabase
    .from(publishedView)
    .select(
      `id,${parentForeignKey},storage_bucket,storage_path,caption,alt_text,display_order,is_primary`,
    )
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<Record<string, unknown> | null, { merge: false }>();
  if (!data) return notFound();

  const checked = performance.now();
  const [photo] = await signPublishedMedia(supabase, [
    {
      id: data.id,
      entityType: entity,
      parentId: data[parentForeignKey],
      bucket: data.storage_bucket,
      storagePath: data.storage_path,
      altText: data.alt_text,
      caption: data.caption,
      displayOrder: data.display_order,
      isPrimary: data.is_primary,
    } as PublicMediaReference,
  ]);
  if (!photo) return notFound();

  try {
    const signed = performance.now();
    const original = await fetch(photo.signedUrl, { cache: "no-store" });
    if (!original.ok) return notFound();
    const input = await original.arrayBuffer();
    const downloaded = performance.now();
    const body = await sharp(input)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 75 })
      .toBuffer();
    const timing = {
      check: checked - started,
      sign: signed - checked,
      download: downloaded - signed,
      resize: performance.now() - downloaded,
    };
    return new Response(new Uint8Array(body), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": CACHE_CONTROL,
        "Server-Timing": Object.entries(timing)
          .map(([step, ms]) => `${step};dur=${Math.round(ms)}`)
          .join(", "),
      },
    });
  } catch {
    // Never fall back to the original file: it may still carry GPS data.
    return notFound();
  }
}
