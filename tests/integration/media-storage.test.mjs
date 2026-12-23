// Runs the application's Storage removal against a local Supabase stack, so the
// real cleanup claims and Storage policies decide the outcome.
//   eval "$(supabase status -o env)" && npm run test:storage
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { after, before, test } from "node:test";

import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

import { MEDIA_BUCKET } from "../../features/media/model.ts";
import { removeMediaObject } from "../../features/media/storage.ts";

const { API_URL, ANON_KEY, SERVICE_ROLE_KEY } = process.env;
const DB_CONTAINER = process.env.DB_CONTAINER ?? "supabase_db_krbajo-tourism";
assert.ok(
  API_URL && ["127.0.0.1", "localhost"].includes(new URL(API_URL).hostname),
  "This test writes data and only runs against a local Supabase stack.",
);

const options = { auth: { persistSession: false } };
const service = createClient(API_URL, SERVICE_ROLE_KEY, options);
const admin = createClient(API_URL, ANON_KEY, options);
const parentId = crypto.randomUUID();
let userId;
let previousAdmin;
let photo;

function sql(statement) {
  return execFileSync(
    "docker",
    ["exec", DB_CONTAINER, "psql", "-U", "postgres", "-Atqc", statement],
    { encoding: "utf8" },
  ).trim();
}

const newPath = () => `destination/${parentId}/${crypto.randomUUID()}.webp`;
const exists = (path) =>
  sql(
    `select count(*) from storage.objects where bucket_id = '${MEDIA_BUCKET}' and name = '${path}'`,
  ) === "1";

async function upload() {
  const path = newPath();
  const { error } = await admin.storage
    .from(MEDIA_BUCKET)
    .upload(path, photo, { contentType: "image/webp" });
  assert.equal(error, null);
  return path;
}

async function rpc(name, args) {
  const { data, error } = await admin.rpc(name, {
    p_entity_type: "destination",
    p_parent_id: parentId,
    ...args,
  });
  assert.equal(error, null);
  return data;
}

before(async () => {
  photo = await sharp({
    create: { width: 40, height: 30, channels: 3, background: "#2a7" },
  })
    .webp()
    .toBuffer();
  const email = `storage-${parentId}@example.test`;
  const password = crypto.randomUUID();
  const created = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  assert.equal(created.error, null);
  userId = created.data.user.id;
  previousAdmin = sql("select administrator_user_id from private.app_config");
  sql(`update private.app_config set administrator_user_id = '${userId}'`);
  const signedIn = await admin.auth.signInWithPassword({ email, password });
  assert.equal(signedIn.error, null);
  sql(`insert into public.destinations
    (id, category_id, name, slug, summary, description, latitude, longitude, created_by, updated_by)
    select '${parentId}', id, 'Uji Storage', 'uji-storage-${parentId}', 'Uji', 'Uji', -8.2, 116.4, '${userId}', '${userId}'
    from public.destination_categories limit 1`);
});

after(async () => {
  if (!userId) return;
  sql(
    `delete from public.destination_images where destination_id = '${parentId}'`,
  );
  sql(`delete from public.destinations where id = '${parentId}'`);
  const { data } = await service.storage
    .from(MEDIA_BUCKET)
    .list(`destination/${parentId}`);
  for (const file of data ?? []) {
    await removeMediaObject(admin, `destination/${parentId}/${file.name}`);
  }
  sql(
    `update private.app_config set administrator_user_id = ${previousAdmin ? `'${previousAdmin}'` : "null"}`,
  );
  await service.auth.admin.deleteUser(userId);
});

test("an active photo survives a removal attempt; replacing and deleting leave no orphan", async () => {
  const imageId = crypto.randomUUID();
  const first = await upload();
  const metadata = {
    p_image_id: imageId,
    p_alt_text: "Foto uji",
    p_caption: null,
    p_display_order: 0,
    p_is_primary: true,
    p_image_ids: [imageId],
  };
  await rpc("media_insert", { ...metadata, p_storage_path: first });

  const refused = await removeMediaObject(admin, first);
  assert.equal(refused.success, false);
  assert.match(refused.error.message, /still referenced/);
  assert.equal(exists(first), true);

  const second = await upload();
  const replaced = await rpc("media_replace", {
    ...metadata,
    p_storage_path: second,
  });
  assert.equal(replaced, first);
  assert.equal((await removeMediaObject(admin, first)).success, true);
  assert.equal(exists(first), false);
  assert.equal(exists(second), true);

  const deleted = await rpc("media_delete", { p_image_id: imageId });
  assert.equal(deleted, second);
  assert.equal((await removeMediaObject(admin, second)).success, true);
  assert.equal(exists(second), false);
});

test("a failed upload is compensated and a missing object counts as failed", async () => {
  const path = await upload();
  assert.equal((await removeMediaObject(admin, path)).success, true);
  assert.equal(exists(path), false);
  assert.equal((await removeMediaObject(admin, path)).success, false);
});

test("a thumbnail reference alone protects the object", async () => {
  const path = await upload();
  sql(
    `select set_config('request.jwt.claim.sub', '${userId}', false); update public.destinations set thumbnail_bucket = '${MEDIA_BUCKET}', thumbnail_path = '${path}' where id = '${parentId}'`,
  );
  assert.equal((await removeMediaObject(admin, path)).success, false);
  assert.equal(exists(path), true);
});
