import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import { PUBLIC_MEDIA_TTL_SECONDS } from "../features/public-media/model.ts";
import {
  getPublicPhotoWidth,
  PUBLIC_PHOTO_WIDTHS,
} from "../features/public-media/photo-widths.ts";
import {
  orderPublishedDestinationImages,
  selectPrimaryDestinationImage,
} from "../features/public-destinations/model.ts";

const read = (path) => readFileSync(path, "utf8");
const dataSource = read("features/public-destinations/data.ts");
const englishDataSource = read("features/public-destinations/english-data.ts");
const initialSchema = read(
  "supabase/migrations/20260728113434_initial_application_schema.sql",
);
const listPage = read("app/(public)/destinasi/page.tsx");
const detailPage = read("app/(public)/destinasi/[slug]/page.tsx");
const destinationImage = read("components/public/destination-image.tsx");
const nextConfig = read("next.config.ts");
const pageParts = read("components/public/page-parts.tsx");
const photoFrame = read("components/public/photo-frame.tsx");
const destinationLocationSummary = read(
  "components/public/destination-location-summary.tsx",
);

const images = [
  {
    id: "00000000-0000-4000-8000-000000000002",
    destination_id: "10000000-0000-4000-8000-000000000001",
    storage_bucket: "tourism-media",
    storage_path:
      "destination/10000000-0000-4000-8000-000000000001/00000000-0000-4000-8000-000000000002.jpg",
    caption: null,
    alt_text: "Gambar kedua",
    display_order: 1,
    is_primary: true,
  },
  {
    id: "00000000-0000-4000-8000-000000000001",
    destination_id: "10000000-0000-4000-8000-000000000001",
    storage_bucket: "tourism-media",
    storage_path:
      "destination/10000000-0000-4000-8000-000000000001/00000000-0000-4000-8000-000000000001.jpg",
    caption: null,
    alt_text: "Gambar pertama",
    display_order: 0,
    is_primary: false,
  },
];

test("destination list and dynamic detail routes exist", () => {
  assert.equal(existsSync("app/(public)/destinasi/page.tsx"), true);
  assert.equal(existsSync("app/(public)/destinasi/[slug]/page.tsx"), true);
});

test("queries use published-safe views and detail combines the view with slug", () => {
  assert.match(dataSource, /PUBLISHED_DESTINATIONS_VIEW/);
  assert.match(dataSource, /PUBLISHED_DESTINATION_IMAGES_VIEW/);
  assert.match(dataSource, /\.eq\("slug", slug\)/);
  assert.match(
    read("supabase/migrations/20260728113434_initial_application_schema.sql"),
    /create view public\.published_destinations[\s\S]*?where status = 'published';/,
  );
});

test("English category access remains the documented fixed-taxonomy exception", () => {
  assert.match(
    englishDataSource,
    /Architectural exception: destination_categories/,
  );
  assert.match(
    englishDataSource,
    /\.from\("destination_categories"\)\s*\.select\("id,slug,display_order"\)/,
  );
  assert.doesNotMatch(
    englishDataSource,
    /\.from\("destination_categories"\)[\s\S]*?\.select\("id,name,slug,display_order"\)/,
  );
  assert.match(
    initialSchema,
    /grant select on table public\.destination_categories to anon, authenticated;/,
  );
  assert.match(initialSchema, /destination_categories_fixed_name/);
  assert.match(initialSchema, /destination_categories_fixed_slug/);
});

test("draft and archived destinations are excluded by the database projection", () => {
  const initialMigration = read(
    "supabase/migrations/20260728113434_initial_application_schema.sql",
  );
  assert.match(
    initialMigration,
    /create view public\.published_destination_images[\s\S]*?where destination\.status = 'published';/,
  );
  assert.doesNotMatch(dataSource, /\.from\("destinations"\)/);
});

test("empty lists render a clear empty state", () => {
  assert.match(listPage, /destinations\.length === 0/);
  assert.match(listPage, /Belum ada destinasi yang dipublikasikan/);
});

test("unknown or unpublished detail results use notFound", () => {
  assert.match(detailPage, /result\.kind === "not-found"/);
  assert.match(detailPage, /notFound\(\)/);
});

test("primary image and gallery ordering are deterministic", () => {
  assert.equal(selectPrimaryDestinationImage(images)?.id, images[0].id);
  assert.deepEqual(
    orderPublishedDestinationImages(images).map(
      ({ display_order }) => display_order,
    ),
    [0, 1],
  );
});

test("signed destination images bypass optimizer caching beyond their TTL", () => {
  assert.match(destinationImage, /<Image\b[\s\S]*?loader=/);
  assert.match(destinationImage, /getPublicPhotoWidth\(width\)/);
  assert.doesNotMatch(destinationImage, /_next\/image|signedUrl/);
  assert.match(photoFrame, /src=\{photo \? getPhotoUrl\(photo\) : null\}/);
  assert.match(
    photoFrame,
    /`\/api\/photo\/\$\{entityType\}\/\$\{id\}\?v=\$\{version\}`/,
  );
  // Both caches together may not outlive the signed URL they replace.
  const route = read("app/api/photo/[entity]/[id]/route.ts");
  const [, browser, shared] = route.match(/max-age=(\d+), s-maxage=(\d+)/);
  assert.ok(Number(browser) + Number(shared) <= PUBLIC_MEDIA_TTL_SECONDS);
});

test("the photo route serves published photos in fixed sizes only", () => {
  const route = read("app/api/photo/[entity]/[id]/route.ts");
  const guard = route.indexOf("isPublicMediaEntityType(entity)");
  const query = route.indexOf(".from(publishedView)");
  const sign = route.indexOf("signPublishedMedia(supabase");
  const download = route.indexOf("fetch(photo.signedUrl");
  assert.ok(guard > 0 && query > guard && sign > query && download > sign);
  // A failed resize must not hand out the original file, which may hold GPS.
  assert.doesNotMatch(route, /Location|status: 302/);
  assert.match(route, /isValidMediaUuid\(id\)/);
  assert.match(
    route,
    /PUBLIC_PHOTO_WIDTHS\.some\(\(allowed\) => allowed === width\)/,
  );
  // Only the size comes from the query string, never a path or a URL.
  assert.equal(route.match(/searchParams\.get/g)?.length, 1);
  assert.doesNotMatch(route, /SERVICE_ROLE|service.?role/i);

  assert.equal(getPublicPhotoWidth(32), 384);
  assert.equal(getPublicPhotoWidth(640), 640);
  assert.equal(getPublicPhotoWidth(641), 750);
  assert.equal(getPublicPhotoWidth(3840), 1920);
  for (const width of PUBLIC_PHOTO_WIDTHS)
    assert.equal(getPublicPhotoWidth(width), width);
});

test("Next Image host and path are narrow while signed token queries remain allowed", () => {
  assert.match(nextConfig, /hostname: parsedSupabaseUrl\.hostname/);
  assert.match(
    nextConfig,
    /pathname: `\/storage\/v1\/object\/sign\/tourism-media\/\$\{entity\.pathPrefix\}\/\*\*`/,
  );
  assert.doesNotMatch(nextConfig, /search:/);
});

test("destination queries use the shared public Media signer", () => {
  assert.match(dataSource, /@\/features\/public-media\/server/);
  assert.match(dataSource, /signPublishedMedia/);
  assert.doesNotMatch(dataSource, /signPublishedDestinationImages/);
});

test("the entire destination card remains linked", () => {
  const card = pageParts.slice(
    pageParts.indexOf("export function ItemCard"),
    pageParts.indexOf("export function OfferCard"),
  );
  assert.match(card, /return \(\s*<Link\s+href=\{href\}[\s\S]*<\/Link>\s*\);/);
  assert.match(
    listPage,
    /<ItemCard[\s\S]*?href=\{`\/destinasi\/\$\{encodeURIComponent\(destination\.slug\)\}`\}/,
  );
});

test("destination location summary links to the implemented tourism map", () => {
  assert.match(
    destinationLocationSummary,
    /copy\?\.mapHref \?\? "\/peta-wisata"/,
  );
  assert.match(destinationLocationSummary, /"Lihat peta"/);
  assert.match(destinationLocationSummary, /isValidPublicMapCoordinate/);
  assert.match(
    destinationLocationSummary,
    /getPublicMapNavigationUrl\(destination\)/,
  );
  for (const detail of [
    detailPage,
    read("app/en/destinations/[slug]/page.tsx"),
  ]) {
    assert.match(
      detail,
      /destination\.priceNote[\s\S]*<DestinationLocationSummary[\s\S]*destination\.description[\s\S]*<PhotoGallery/,
    );
  }

  assert.doesNotMatch(
    destinationLocationSummary,
    /milestone berikutnya|peta interaktif akan tersedia/i,
  );

  assert.match(destinationLocationSummary, /destination\.googleMapsUrl/);
  assert.match(destinationLocationSummary, /Buka Google Maps/);
  assert.match(destinationLocationSummary, /target="_blank"/);
});

test("public destination code contains no mutations or service-role secrets", () => {
  const sources = [
    dataSource,
    read("features/public-media/server.ts"),
    listPage,
    detailPage,
  ].join("\n");
  assert.doesNotMatch(sources, /SERVICE_ROLE|service-role|service_role/i);
  assert.doesNotMatch(sources, /\.insert\(|\.update\(|\.delete\(|\.rpc\(/);
  assert.doesNotMatch(sources, /@\/lib\/auth\/admin/);
});

test("above-the-fold destination images receive explicit browser priority", () => {
  assert.match(
    destinationImage,
    /loading=\{highPriority \? "eager" : "lazy"\}/,
  );
  assert.match(
    destinationImage,
    /fetchPriority=\{highPriority \? "high" : "auto"\}/,
  );

  // The opening photo is eager; every other photo waits for it.
  assert.match(photoFrame, /highPriority=\{priority\}/);
  assert.match(
    photoFrame,
    /priority \? image : <AfterLead>\{image\}<\/AfterLead>/,
  );
  for (const name of ["PageHero", "DetailHero"]) {
    const start = pageParts.indexOf(`export function ${name}(`);
    const body = pageParts.slice(start, pageParts.indexOf("\n}\n", start));
    assert.match(body, /<PhotoFrame[\s\S]*?\n\s+priority\n/, name);
  }
  assert.equal(pageParts.match(/\n\s+priority\n/g)?.length, 2);
  assert.match(listPage, /<PageHero[\s\S]*?media: lead\.primaryImage/);
  assert.match(detailPage, /<DetailHero[\s\S]*?destination\.primaryImage/);
});

test("destination detail does not repeat its primary image in the gallery", () => {
  assert.match(
    detailPage,
    /primaryImageId=\{destination\.primaryImage\?\.id \?\? null\}/,
  );

  assert.match(pageParts, /image\.signedUrl && image\.id !== primaryImageId/);
});

async function loadPageParts() {
  const { default: ts } = await import("typescript");
  const jsxRuntime = import.meta.resolve("react/jsx-runtime");
  const react = import.meta.resolve("react");
  const stubs = {
    "lucide-react": `export const Plus = () => null;`,
    "next/link": `import { jsx } from "${jsxRuntime}"; export default ({ href, children, ...props }) => jsx("a", { href, ...props, children });`,
    "@/lib/utils": `export const cn = (...parts) => parts.filter(Boolean).join(" ");`,
    "./accent-text": `export const AccentText = ({ children }) => children;`,
    "./explore.module.css": `export default { item: "item" };`,
    "./photo-frame": `export const PhotoFrame = () => null;`,
    "./pill": `export const pill = () => "pill";`,
  };
  const { outputText } = ts.transpileModule(pageParts, {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const source = outputText
    .replace(/from "react\/jsx-runtime"/g, `from "${jsxRuntime}"`)
    .replace(/from "react"/g, `from "${react}"`)
    .replace(
      /import (\w+|\{[^}]*\}) from "([^"]+)";/g,
      (line, binding, from) =>
        from in stubs
          ? `import ${binding} from "data:text/javascript,${encodeURIComponent(stubs[from])}";`
          : line,
    );
  return import(`data:text/javascript,${encodeURIComponent(source)}`);
}

test("each card link is named by its title only", async () => {
  const { ItemCard } = await loadPageParts();
  const { createElement, Fragment } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const rows = [
    {
      slug: "kampung-adat-karang-bajo",
      title: "Kampung Adat Karang Bajo",
      status: "Budaya",
      meta: "Gratis",
      text: "Ringkasan pertama.",
    },
    {
      slug: "air-terjun-contoh",
      title: "Waterfall Example",
      status: "Nature",
      meta: null,
      text: "Second summary.",
    },
  ];
  const html = renderToStaticMarkup(
    createElement(
      Fragment,
      null,
      rows.map((row) =>
        createElement(ItemCard, {
          key: row.slug,
          ...row,
          image: null,
          href: `/destinasi/${row.slug}`,
        }),
      ),
    ),
  );
  const links = [...html.matchAll(/<a ([^>]*)>/g)].map(([, attrs]) => attrs);
  assert.equal(links.length, rows.length);
  const ids = links.map(
    (attrs) => attrs.match(/aria-labelledby="([^"]+)"/)?.[1],
  );
  assert.equal(new Set(ids).size, rows.length, "title ids must be unique");
  links.forEach((attrs, index) => {
    assert.match(attrs, new RegExp(`href="/destinasi/${rows[index].slug}"`));
    assert.match(attrs, /class="item"/);
    const id = ids[index];
    assert.ok(id, "card link must reference its title");
    assert.doesNotMatch(id, /\s/, "a single title id, not combined card text");
    const title = html.match(
      new RegExp(
        `<h3 id="${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}">([^<]*)</h3>`,
      ),
    );
    assert.equal(title?.[1], rows[index].title);
  });
});
