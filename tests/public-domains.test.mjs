import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(path, "utf8");
const data = read("features/public-domains/data.ts");
const media = read("features/public-content/server.ts");
const parts = read("components/public/page-parts.tsx");
const image = read("components/public/destination-image.tsx");
const styles = read("components/public/explore.module.css");
const homepage = read("app/(public)/page.tsx");
const packageDetail = read("app/(public)/paket-wisata/[slug]/page.tsx");
const umkmDetail = read("app/(public)/umkm/[slug]/page.tsx");
const houseDetail = read("app/(public)/rumah-adat/[slug]/page.tsx");
const migration = read(
  "supabase/migrations/20260728113434_initial_application_schema.sql",
);
const domains = [
  ["paket-wisata", "tourism-package", "published_tourism_packages"],
  ["homestay", "homestay", "published_homestays"],
  ["umkm", "umkm", "published_umkms"],
  ["rumah-adat", "traditional-house", "published_traditional_houses"],
  ["acara-budaya", "cultural-event", "published_cultural_events"],
];

test("all five public list and detail routes exist", () => {
  for (const [route] of domains) {
    assert.equal(existsSync(`app/(public)/${route}/page.tsx`), true);
    assert.equal(existsSync(`app/(public)/${route}/[slug]/page.tsx`), true);
  }
});

test("all domains use published-safe views and exact federated media identities", () => {
  for (const [, entity, view] of domains) {
    assert.match(data, new RegExp(`entityType: "${entity}"`));
    assert.match(data, new RegExp(`view: "${view}"`));
  }
  assert.match(media, /signPublishedMedia/);
  assert.doesNotMatch(
    data,
    /\.from\("(?:tourism_packages|homestays|umkms|traditional_houses|cultural_events)"\)/,
  );
});

test("published views exclude lifecycle and private consent metadata", () => {
  for (const view of [
    "published_tourism_packages",
    "published_homestays",
    "published_umkms",
    "published_traditional_houses",
    "published_cultural_events",
  ]) {
    assert.match(
      migration,
      new RegExp(
        `create view public\\.${view}[\\s\\S]*?where status = 'published'`,
      ),
    );
  }
  assert.doesNotMatch(
    data,
    /contact_consent_confirmed|source_note|created_by|updated_by/,
  );
  assert.match(
    migration,
    /case when contact_consent_confirmed then phone end as phone/,
  );
  assert.match(
    migration,
    /case when contact_consent_confirmed then contact_whatsapp end as contact_whatsapp/,
  );
});

test("unknown and unpublished slugs share not-found behavior", () => {
  assert.match(data, /PUBLIC_SLUG_PATTERN/);
  for (const [route] of domains) {
    const detail = read(`app/(public)/${route}/[slug]/page.tsx`);
    assert.match(detail, /result\.kind === "not-found"/);
    assert.match(detail, /notFound\(\)/);
  }
});

test("cards are fully linked and signed images bypass optimization", () => {
  assert.match(parts, /export function ItemCard[\s\S]*?return \(\s*<Link/);
  assert.match(
    parts,
    /export function OfferCard[\s\S]*?<Link href=\{href\}[\s\S]*?sr-only">: \{title\}/,
  );
  assert.match(styles, /\.page :focus-visible[^{]*\{\s*outline: 3px solid/);
  // The photo route checks publication on every miss; see the destination tests.
  assert.match(image, /<Image\b[\s\S]*?loader=/);
  assert.doesNotMatch(image, /_next\/image/);
});

test("ordering, gallery mapping, and package destination privacy are deterministic", () => {
  assert.match(data, /order\(config\.orderColumn \?\? "display_order"/);
  assert.match(media, /order\("display_order"/);
  assert.match(data, /published_package_destinations/);
  assert.match(data, /published_destinations/);
  assert.doesNotMatch(data, /\.from\("destinations"\)/);
});

test("metadata reads do not sign or return expiring URLs", () => {
  assert.match(data, /async function metadata/);
  assert.doesNotMatch(
    data.match(
      /async function metadata[\s\S]*?export const getPublishedPackages/,
    )?.[0] ?? "",
    /loadPublishedMedia|signedUrl|storage_path/,
  );
});

test("homepage integrates all six published collections", () => {
  for (const functionName of [
    "getPublishedDestinations",
    "getPublishedPackages",
    "getPublishedHomestays",
    "getPublishedUmkms",
    "getPublishedTraditionalHouses",
    "getPublishedCulturalEvents",
  ]) {
    assert.match(homepage, new RegExp(functionName));
  }
  assert.match(homepage, /Promise\.all/);
  // Three at most of each; the lists shared with the map are cut on the page.
  assert.match(homepage, /getPublishedPackages\(3\)/);
  assert.equal((homepage.match(/\.slice\(\s*0,\s*3,?\s*\)/g) ?? []).length, 4);
  // Events come oldest first, so a limit would hide the next one.
  assert.match(homepage, /getPublishedCulturalEvents\(\)/);
  assert.match(homepage, /selectFeaturedEvent\(items\)/);
  assert.match(homepage, /getPublishedDestinations\(\)/);
  assert.match(data, /ordered = ordered\.limit\(limit\)/);
});

test("public domain code has no mutation, arbitrary signer, or service role", () => {
  const source = [data, media, homepage].join("\n");
  assert.doesNotMatch(
    source,
    /\.insert\(|\.update\(|\.delete\(|\.upsert\(|\.rpc\(/,
  );
  assert.doesNotMatch(source, /SERVICE_ROLE|service.?role/i);
  assert.equal(existsSync("app/api/media/sign/route.ts"), false);
});

test("published itinerary filtering stays ordered and visibly contiguous", async () => {
  const { buildPublishedItinerary } =
    await import("../features/public-domains/model.ts");
  const itinerary = buildPublishedItinerary(
    [
      { destination_id: "hidden", display_order: 0, notes: null },
      { destination_id: "second", display_order: 2, notes: "Catatan" },
      { destination_id: "first", display_order: 1, notes: null },
    ],
    [
      { id: "second", name: "Kedua", slug: "kedua" },
      { id: "first", name: "Pertama", slug: "pertama" },
    ],
  );

  assert.deepEqual(
    itinerary.map(({ id, displayOrder }) => ({ id, displayOrder })),
    [
      { id: "first", displayOrder: 1 },
      { id: "second", displayOrder: 2 },
    ],
  );
  assert.match(packageDetail, /map\(\(destination, index\)/);
  assert.match(packageDetail, /String\(index \+ 1\)/);
});

test("event schedules are WITA-stable and all-day events omit artificial times", async () => {
  const { formatPublicEventSchedule } =
    await import("../features/public-domains/model.ts");
  const instant = "2026-07-30T04:00:00.000Z";

  assert.match(formatPublicEventSchedule(instant, false), /30 Juli 2026/);
  assert.match(formatPublicEventSchedule(instant, false), /12[.:]00/);
  assert.equal(formatPublicEventSchedule(instant, true), "30 Juli 2026");
});

test("media attachment orders galleries and falls back without a signed image", async () => {
  const { attachPublicMedia } =
    await import("../features/public-content/model.ts");
  const base = {
    id: "content",
    slug: "konten",
    title: "Konten",
    summary: "Ringkasan",
    eyebrow: "Kategori",
    isFeatured: false,
    displayOrder: 0,
    publishedAt: null,
  };
  const withoutMedia = attachPublicMedia(base, []);
  assert.equal(withoutMedia.primaryImage, null);
  assert.deepEqual(withoutMedia.gallery, []);

  const reference = (id, displayOrder, isPrimary) => ({
    id,
    entityType: "destination",
    parentId: "00000000-0000-4000-8000-000000000001",
    bucket: "tourism-media",
    storagePath: `destination/00000000-0000-4000-8000-000000000001/${id}.jpg`,
    altText: id,
    caption: null,
    displayOrder,
    isPrimary,
    signedUrl: null,
  });
  const second = reference("00000000-0000-4000-8000-000000000002", 2, true);
  const first = reference("00000000-0000-4000-8000-000000000003", 1, false);
  const withMedia = attachPublicMedia(base, [second, first]);
  assert.deepEqual(
    withMedia.gallery.map((image) => image.id),
    [first.id, second.id],
  );
  assert.equal(withMedia.primaryImage?.id, second.id);
});

test("schema limitations are not invented by public-domain mapping", () => {
  assert.doesNotMatch(data, /capacity|products|services|marketplace/i);
  assert.match(
    migration,
    /published_cultural_events[\s\S]*?and start_at is not null/,
  );
});

test("homepage does not disguise database failures as empty collections", () => {
  assert.match(homepage, /requirePublicItems/);
  assert.match(homepage, /result\.kind === "error"/);
  assert.match(homepage, /PUBLIC_HOMEPAGE_DESTINATIONS_UNAVAILABLE/);
  assert.doesNotMatch(
    homepage,
    /result\.kind === "ready" \? \(result\.items \?\? \[\]\) : \[\]/,
  );
});

test("optional detail sections avoid empty headings and expose package souvenir", () => {
  // A fact without a value is dropped, and no facts at all means no section.
  assert.match(
    parts,
    /facts\.filter\(\(fact\): fact is Fact => Boolean\(fact\)\)/,
  );
  assert.match(parts, /shown\.length === 0 && !children\) return null/);
  assert.match(
    umkmDetail,
    /Boolean\(item\.address\) && \{[\s\S]*?Boolean\(\s*item\.contactName \|\| item\.contactPhone \|\| item\.contactWhatsapp,?\s*\) && \{/,
  );
  assert.match(umkmDetail, /\{item\.googleMapsUrl && \(/);
  assert.match(houseDetail, /Boolean\(item\.locationName\) && \{/);
  assert.match(houseDetail, /\{item\.googleMapsUrl && \(/);
  assert.match(houseDetail, /\{item\.visitorInformation && \(\s*<StorySection/);
  assert.match(
    packageDetail,
    /Boolean\(item\.souvenir\) && \{\s*label: "Suvenir",\s*value: item\.souvenir/,
  );
});

test("the featured event is the next one, then the latest, and undated events claim nothing", async () => {
  const { getEventStatus, selectFeaturedEvent } =
    await import("../features/public-content/event-status.ts");
  const now = Date.parse("2026-12-17T00:00:00Z");
  const old = { startAt: "2025-08-01T00:00:00Z", endAt: null };
  const recent = {
    startAt: "2026-08-28T00:00:00Z",
    endAt: "2026-08-29T04:00:00Z",
  };
  const running = {
    startAt: "2026-12-16T00:00:00Z",
    endAt: "2026-12-18T00:00:00Z",
  };
  const later = { startAt: "2027-08-18T00:00:00Z", endAt: null };
  const undated = { startAt: null, endAt: null };

  assert.equal(getEventStatus(recent, now), "held");
  assert.equal(getEventStatus(running, now), "upcoming");
  assert.equal(getEventStatus(undated, now), null);
  assert.equal(selectFeaturedEvent([later, old, running], now), running);
  assert.equal(selectFeaturedEvent([old, recent, undated], now), recent);
  assert.equal(selectFeaturedEvent([undated], now), undated);
  assert.equal(selectFeaturedEvent([], now), null);
});
