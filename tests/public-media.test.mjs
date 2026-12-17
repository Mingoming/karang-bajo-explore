import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  isPublicMediaEntityType,
  isUsableSignedPublicMedia,
  isValidPublicSignedUrl,
  isTrustedPublicMediaReference,
  mapPublicMediaSigningResults,
  PUBLIC_MEDIA_BUCKET,
  PUBLIC_MEDIA_ENTITY_CONFIG,
  PUBLIC_MEDIA_TTL_SECONDS,
} from "../features/public-media/model.ts";

const parentId = "10000000-0000-4000-8000-000000000001";
const imageId = "20000000-0000-4000-8000-000000000001";
const replacementObjectId = "30000000-0000-4000-8000-000000000001";
const entities = Object.entries(PUBLIC_MEDIA_ENTITY_CONFIG);
const reference = (entityType, overrides = {}) => ({
  id: imageId,
  entityType,
  parentId,
  bucket: PUBLIC_MEDIA_BUCKET,
  storagePath: `${PUBLIC_MEDIA_ENTITY_CONFIG[entityType].pathPrefix}/${parentId}/${imageId}.jpg`,
  altText: "Media publik",
  caption: null,
  displayOrder: 0,
  isPrimary: true,
  ...overrides,
});

test("the public Media entity allowlist is closed and maps exact schema names", () => {
  assert.deepEqual(
    entities.map(([entityType]) => entityType),
    [
      "destination",
      "tourism-package",
      "homestay",
      "umkm",
      "traditional-house",
      "cultural-event",
    ],
  );
  assert.equal(isPublicMediaEntityType("gallery"), false);
  assert.deepEqual(PUBLIC_MEDIA_ENTITY_CONFIG.destination, {
    pathPrefix: "destination",
    parentTable: "destinations",
    imageTable: "destination_images",
    parentForeignKey: "destination_id",
    publishedView: "published_destination_images",
  });
});

test("all six entity prefixes produce trusted exact paths", () => {
  for (const [entityType, config] of entities) {
    const media = reference(entityType);
    assert.equal(media.storagePath.startsWith(`${config.pathPrefix}/`), true);
    assert.equal(isTrustedPublicMediaReference(media), true);
  }
});

test("bucket, parent path, row identity, object UUID, and extension are enforced", () => {
  const valid = reference("destination");
  assert.equal(
    isTrustedPublicMediaReference({ ...valid, bucket: "public-media" }),
    false,
  );
  assert.equal(
    isTrustedPublicMediaReference({ ...valid, parentId: "not-a-uuid" }),
    false,
  );
  assert.equal(
    isTrustedPublicMediaReference({ ...valid, id: "not-a-uuid" }),
    false,
  );
  assert.equal(
    isTrustedPublicMediaReference({
      ...valid,
      storagePath: `homestay/${parentId}/${imageId}.jpg`,
    }),
    false,
  );
  assert.equal(
    isTrustedPublicMediaReference({
      ...valid,
      storagePath: `destination/10000000-0000-4000-8000-000000000002/${imageId}.jpg`,
    }),
    false,
  );
  assert.equal(
    isTrustedPublicMediaReference({
      ...valid,
      storagePath: `destination/${parentId}/${imageId}.gif`,
    }),
    false,
  );
  assert.equal(
    isTrustedPublicMediaReference({
      ...valid,
      storagePath: `destination/${parentId}/not-a-uuid.jpg`,
    }),
    false,
  );
});

test("malformed media references fail closed without throwing", () => {
  const valid = reference("destination");
  for (const malformed of [
    null,
    { ...valid, id: undefined },
    { ...valid, parentId: undefined },
    { ...valid, storagePath: undefined },
  ]) {
    assert.doesNotThrow(() => isTrustedPublicMediaReference(malformed));
    assert.equal(isTrustedPublicMediaReference(malformed), false);
  }
});

test("slashes, traversal, encoded separators, and extra segments are rejected", () => {
  const valid = reference("destination");
  for (const storagePath of [
    `/${valid.storagePath}`,
    `${valid.storagePath}/`,
    `destination/${parentId}/../${imageId}.jpg`,
    `destination/${parentId}%2f${imageId}.jpg`,
    `destination/${parentId}%5c${imageId}.jpg`,
    `destination\\${parentId}\\${imageId}.jpg`,
    `destination//${parentId}/${imageId}.jpg`,
    `destination/${parentId}/${imageId}.JPG`,
    `destination/${parentId}/extra/${imageId}.jpg`,
  ]) {
    assert.equal(
      isTrustedPublicMediaReference({ ...valid, storagePath }),
      false,
    );
  }
});

test("reordered and partial results map by exact path in input order", () => {
  const first = reference("destination");
  const second = reference("homestay", {
    id: "20000000-0000-4000-8000-000000000002",
    storagePath: `homestay/${parentId}/20000000-0000-4000-8000-000000000002.webp`,
  });
  const mapped = mapPublicMediaSigningResults(
    [first, second],
    [{ path: second.storagePath, signedUrl: "https://signed.invalid/second" }],
  );
  assert.deepEqual(
    mapped.map(({ id, signedUrl }) => ({ id, signedUrl })),
    [{ id: second.id, signedUrl: "https://signed.invalid/second" }],
  );
});

test("duplicate paths remain deterministic and signing failures are suppressed", () => {
  const media = reference("destination");
  const mapped = mapPublicMediaSigningResults([media, media], []);
  assert.deepEqual(mapped, []);
});

test("metadata, signed URL, and media-model validity fail closed", () => {
  const valid = reference("destination");
  assert.equal(
    isUsableSignedPublicMedia({
      ...valid,
      signedUrl: "https://signed.invalid/image",
    }),
    true,
  );
  for (const malformed of [
    { ...valid, altText: null },
    { ...valid, altText: "   " },
    { ...valid, caption: "" },
    { ...valid, caption: 42 },
    { ...valid, displayOrder: 1.5 },
    { ...valid, displayOrder: -1 },
    { ...valid, isPrimary: "true" },
  ]) {
    assert.equal(isTrustedPublicMediaReference(malformed), false);
  }
  for (const signedUrl of [
    null,
    "",
    "   ",
    "not-a-url",
    "javascript:alert(1)",
  ]) {
    assert.equal(isValidPublicSignedUrl(signedUrl), false);
    assert.equal(isUsableSignedPublicMedia({ ...valid, signedUrl }), false);
  }
  assert.deepEqual(
    mapPublicMediaSigningResults(
      [{ ...valid, altText: "" }],
      [{ path: valid.storagePath, signedUrl: "https://signed.invalid/image" }],
    ),
    [],
  );
});

test("server signer has a fixed secure contract", () => {
  const source = readFileSync("features/public-media/server.ts", "utf8");
  assert.equal(PUBLIC_MEDIA_TTL_SECONDS, 600);
  assert.match(source, /import "server-only"/);
  assert.match(source, /new Set\(/);
  assert.match(
    source,
    /createSignedUrls\(uniquePaths, PUBLIC_MEDIA_TTL_SECONDS\)/,
  );
  assert.doesNotMatch(source, /service.?role|SERVICE_ROLE/i);
  assert.doesNotMatch(source, /console\.(?:log|error)[\s\S]*storagePath/);
});

test("replacement objects remain trusted when their UUID differs from the media row ID", () => {
  const replaced = reference("destination", {
    storagePath: `destination/${parentId}/${replacementObjectId}.webp`,
  });

  assert.notEqual(replaced.id, replacementObjectId);
  assert.equal(isTrustedPublicMediaReference(replaced), true);
});

/** Loads a source file with some imports swapped for module URLs. */
async function loadSource(path, modules) {
  const { default: ts } = await import("typescript");
  const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  });
  return dataModule(
    outputText.replace(/from "([^"]+)"/g, (line, name) =>
      name in modules ? `from "${modules[name]}"` : line,
    ),
  );
}
const dataModule = (source) =>
  `data:text/javascript,${encodeURIComponent(source)}`;
const fileModule = (path) => new URL(`../${path}`, import.meta.url).href;

test("the photo route returns a sideways phone photo upright and without its GPS data", async (t) => {
  const { default: sharp } = await import("sharp");
  // Stored on its side: red is on the left until EXIF orientation 6 is applied.
  const original = await sharp({
    create: { width: 800, height: 600, channels: 3, background: "#0000ff" },
  })
    .composite([
      {
        input: {
          create: {
            width: 400,
            height: 600,
            channels: 3,
            background: "#ff0000",
          },
        },
        left: 0,
        top: 0,
      },
    ])
    .jpeg()
    .withExif({
      IFD0: { Model: "Uji" },
      IFD3: {
        GPSLatitudeRef: "S",
        GPSLatitude: "8/1 15/1 0/1",
        GPSLongitudeRef: "E",
        GPSLongitude: "116/1 25/1 0/1",
      },
    })
    .withMetadata({ orientation: 6 })
    .toBuffer();
  const before = await sharp(original).metadata();
  assert.equal(before.orientation, 6);
  // Tag 0x8825 in IFD0 points to the GPS block.
  const gpsTag = [Buffer.from([0x88, 0x25]), Buffer.from([0x25, 0x88])];
  assert.ok(
    gpsTag.some((tag) => before.exif.includes(tag)),
    "fixture must contain GPS data",
  );

  const row = {
    id: imageId,
    homestay_id: parentId,
    storage_bucket: PUBLIC_MEDIA_BUCKET,
    storage_path: `homestay/${parentId}/${imageId}.jpg`,
    alt_text: "Foto uji",
    caption: null,
    display_order: 0,
    is_primary: true,
  };
  const { GET } = await import(
    await loadSource("app/api/photo/[entity]/[id]/route.ts", {
      sharp: import.meta.resolve("sharp"),
      "@/features/media/model": fileModule("features/media/model.ts"),
      "@/features/public-media/model": fileModule(
        "features/public-media/model.ts",
      ),
      "@/features/public-media/photo-widths": fileModule(
        "features/public-media/photo-widths.ts",
      ),
      "@/features/public-media/server": dataModule(
        `export const signPublishedMedia = async (_, rows) => globalThis.photoTest.sign(rows);`,
      ),
      "@/lib/supabase/server": dataModule(
        `const query = { from: () => query, select: () => query, eq: () => query, maybeSingle: () => query, overrideTypes: async () => ({ data: globalThis.photoTest.row }) };
         export const createClient = async () => query;`,
      ),
    })
  );
  const signed = [];
  const photoTest = {
    row,
    sign: (rows) => {
      signed.push(...rows.map((photo) => [photo.bucket, photo.storagePath]));
      return rows.map((photo) => ({
        ...photo,
        signedUrl: "https://signed.invalid/photo",
      }));
    },
    fetch: () => new Response(original),
  };
  globalThis.photoTest = photoTest;
  t.after(() => delete globalThis.photoTest);
  t.mock.method(globalThis, "fetch", async () => globalThis.photoTest.fetch());
  const request = () =>
    GET(
      new Request(`http://localhost/api/photo/homestay/${imageId}?v=x&w=384`),
      { params: Promise.resolve({ entity: "homestay", id: imageId }) },
    );

  const response = await request();
  assert.deepEqual(signed, [[PUBLIC_MEDIA_BUCKET, row.storage_path]]);
  // Timings help find a slow step; they must not name the file.
  assert.match(
    response.headers.get("Server-Timing"),
    /^check;dur=\d+, sign;dur=\d+, download;dur=\d+, resize;dur=\d+$/,
  );
  assert.equal(response.status, 200);
  const body = Buffer.from(await response.arrayBuffer());
  const after = await sharp(body).metadata();
  assert.deepEqual([after.width, after.height], [384, 512]);
  assert.equal(after.orientation, undefined);
  assert.equal(after.exif, undefined);
  assert.equal(after.xmp, undefined);

  const { data, info } = await sharp(body)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const pixel = (x, y) => {
    const start = (y * info.width + x) * info.channels;
    return [data[start], data[start + 2]];
  };
  for (const x of [20, 360]) {
    const [topRed, topBlue] = pixel(x, 40);
    const [bottomRed, bottomBlue] = pixel(x, 470);
    assert.ok(topRed > 200 && topBlue < 60, "red belongs at the top");
    assert.ok(bottomBlue > 200 && bottomRed < 60, "blue belongs below");
  }

  // Withdrawn, refused by signing, refused by Storage, or unreadable:
  // never cached, never redirected to the original file.
  for (const change of [
    { row: null },
    { sign: () => [] },
    { fetch: () => new Response(null, { status: 400 }) },
    { fetch: () => new Response("bukan foto") },
  ]) {
    globalThis.photoTest = { ...photoTest, ...change };
    const refused = await request();
    assert.equal(refused.status, 404);
    assert.equal(refused.headers.get("Cache-Control"), "no-store");
    assert.equal(refused.headers.get("Location"), null);
  }
});

test("a replaced photo gets a new URL that does not reveal its storage path", async () => {
  const react = {
    react: import.meta.resolve("react"),
    "react/jsx-runtime": import.meta.resolve("react/jsx-runtime"),
  };
  const { PhotoFrame } = await import(
    await loadSource("components/public/photo-frame.tsx", {
      ...react,
      "./after-lead": dataModule(
        `export const AfterLead = ({ children }) => children;`,
      ),
      "./explore.module.css": dataModule(`export default {};`),
      "./destination-image": await loadSource(
        "components/public/destination-image.tsx",
        {
          ...react,
          "next/image": dataModule(
            `import { jsx } from "${react["react/jsx-runtime"]}"; export default ({ loader, src }) => jsx("img", { src: loader({ src, width: 640 }) });`,
          ),
          "@/features/public-media/photo-widths": fileModule(
            "features/public-media/photo-widths.ts",
          ),
        },
      ),
    })
  );
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const photoUrl = (overrides) => {
    const html = renderToStaticMarkup(
      createElement(PhotoFrame, {
        photo: reference("homestay", overrides),
        name: "Foto uji",
        slug: "uji",
        sizes: "100vw",
      }),
    );
    const src = html.match(/ src="([^"]+)"/)[1].replaceAll("&amp;", "&");
    return new URL(src, "http://localhost");
  };

  const original = photoUrl();
  const replaced = photoUrl({
    storagePath: `homestay/${parentId}/${replacementObjectId}.webp`,
  });
  assert.equal(original.pathname, `/api/photo/homestay/${imageId}`);
  assert.equal(replaced.pathname, original.pathname);
  assert.equal(original.searchParams.get("w"), "640");
  assert.match(original.searchParams.get("v"), /^[0-9a-f]{12}$/);
  assert.notEqual(
    replaced.searchParams.get("v"),
    original.searchParams.get("v"),
  );
  // Editing the text or the order keeps the URL, and with it the cached photo.
  assert.equal(
    photoUrl({ altText: "Teks baru", displayOrder: 3 }).href,
    original.href,
  );
  assert.doesNotMatch(
    replaced.href,
    new RegExp(`${parentId}|${replacementObjectId}|30000000|webp`),
  );
});
