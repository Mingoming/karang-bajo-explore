import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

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
const destinationCard = read("components/public/destination-card.tsx");
const destinationLocationSummary = read(
  "components/public/destination-location-summary.tsx",
);
const destinationGallery = read("components/public/destination-gallery.tsx");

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
  assert.match(destinationImage, /<Image[\s\S]*?unoptimized/);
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
  assert.match(destinationCard, /return \(\s*<Link[\s\S]*?<article/);
  assert.match(destinationCard, /<Link[\s\S]*?href=\{href\}/);
  assert.match(
    listPage,
    /<DestinationCard[\s\S]*?href=\{`\/destinasi\/\$\{encodeURIComponent\(destination\.slug\)\}`\}/,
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
      /destination\.priceNote[\s\S]*<DestinationLocationSummary[\s\S]*destination\.description[\s\S]*<DestinationGallery/,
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

  assert.match(destinationCard, /priority=\{highPriority\}/);

  assert.match(listPage, /destinations\.map\(\(destination, index\) =>/);
  assert.match(listPage, /highPriority=\{index === 0\}/);

  assert.match(detailPage, /<DestinationPhoto/);
  assert.match(
    read("components/public/destination-photo.tsx"),
    /<DestinationImage[\s\S]*?highPriority/,
  );
});

test("destination detail does not repeat its primary image in the gallery", () => {
  assert.match(
    detailPage,
    /primaryImageId=\{destination\.primaryImage\?\.id \?\? null\}/,
  );

  assert.match(destinationGallery, /image\.id !== primaryImageId/);
});

async function loadDestinationCard() {
  const { default: ts } = await import("typescript");
  const jsxRuntime = import.meta.resolve("react/jsx-runtime");
  const react = import.meta.resolve("react");
  const stubs = {
    "next/link": `import { jsx } from "${jsxRuntime}"; export default ({ href, children, ...props }) => jsx("a", { href, ...props, children });`,
    "./destination-photo": `export const DestinationPhoto = () => null;`,
    "./guide.module.css": `export default { row: "row" };`,
  };
  const { outputText } = ts.transpileModule(destinationCard, {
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

test("each destination row link is named by its destination title only", async () => {
  const { DestinationCard } = await loadDestinationCard();
  const { createElement, Fragment } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const rows = [
    {
      slug: "kampung-adat-karang-bajo",
      name: "Kampung Adat Karang Bajo",
      categoryName: "Budaya",
      summary: "Ringkasan pertama.",
    },
    {
      slug: "air-terjun-contoh",
      name: "Waterfall Example",
      categoryName: "Nature",
      summary: "Second summary.",
    },
  ];
  const html = renderToStaticMarkup(
    createElement(
      Fragment,
      null,
      rows.map((destination) =>
        createElement(DestinationCard, {
          key: destination.slug,
          destination: { ...destination, primaryImage: null },
          href: `/destinasi/${destination.slug}`,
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
    assert.match(attrs, /class="row"/);
    const id = ids[index];
    assert.ok(id, "row link must reference its title");
    assert.doesNotMatch(id, /\s/, "a single title id, not combined card text");
    const title = html.match(
      new RegExp(
        `<h2 id="${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}">([^<]*)</h2>`,
      ),
    );
    assert.equal(title?.[1], rows[index].name);
  });
});
