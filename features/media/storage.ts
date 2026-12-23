import type { SupabaseClient } from "@supabase/supabase-js";

import { MEDIA_BUCKET, type MediaEntityType } from "./model.ts";

type StorageErrorShape = Error & {
  status?: number;
  statusCode?: string;
};

const UUID_IN_MESSAGE =
  /[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/gi;
const OBJECT_PATH_IN_MESSAGE = /[a-z-]+\/[a-z0-9._/-]+/gi;

function safeStorageMessage(message: string) {
  return message
    .replace(UUID_IN_MESSAGE, "[id]")
    .replace(OBJECT_PATH_IN_MESSAGE, "[storage-object]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
}

export function getSafeStorageDiagnostic(error: unknown) {
  const value = error instanceof Error ? (error as StorageErrorShape) : null;
  return {
    errorClass: value?.name || "StorageError",
    storageStatus: value?.status ?? value?.statusCode ?? null,
    message: safeStorageMessage(value?.message || "Storage operation failed"),
  };
}

export function logMediaStorageFailure(
  stage: string,
  entityType: MediaEntityType,
  error: unknown,
  compensation: "not-required" | "succeeded" | "failed",
) {
  console.error("Operasi Storage media gagal.", {
    stage,
    entityType,
    ...getSafeStorageDiagnostic(error),
    compensation,
  });
}

export async function createAdministratorPreviewUrl(
  supabase: SupabaseClient,
  path: string | null,
) {
  if (!path) return null;
  const { data, error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .createSignedUrl(path, 300);
  if (error) return null;
  return data.signedUrl;
}

export async function uploadMediaObject(
  supabase: SupabaseClient,
  path: string,
  file: File,
) {
  return supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
}

// The Storage policy only allows deleting an object under a cleanup claim, and
// the database refuses a claim for any object that content still references.
export async function removeMediaObject(
  supabase: SupabaseClient,
  path: string,
) {
  const object = { p_bucket_id: MEDIA_BUCKET, p_object_name: path };
  const failed = (step: string, message: string) => ({
    success: false,
    error: new Error(`${step}: ${message}`),
  });

  const claim = await supabase.rpc("tourism_media_cleanup_claim", object);
  if (claim.error) return failed("claim", claim.error.message);
  const claimed = { ...object, p_claim_token: claim.data };

  const begin = await supabase.rpc(
    "tourism_media_cleanup_begin_delete",
    claimed,
  );
  if (begin.error) return failed("begin", begin.error.message);

  const { data, error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .remove([path]);
  // A policy refusal is not an error: Storage answers with an empty list.
  const problem =
    error?.message ?? (data?.length === 1 ? null : "no object was deleted");

  const finish = await supabase.rpc("tourism_media_cleanup_finish", {
    ...claimed,
    p_success: problem === null,
    p_error: problem,
  });
  if (problem !== null) return failed("remove", problem);
  if (finish.error) return failed("finish", finish.error.message);
  return { success: true, error: null };
}
