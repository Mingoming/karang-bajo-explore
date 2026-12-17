import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { getPublicRoute } from "../config/public-routes.ts";

const read = (path) => readFileSync(path, "utf8");

const page = read("app/en/page.tsx");
const dictionary = read("lib/i18n/dictionaries.ts");
const home = read("components/public/home-body.tsx");
const mapEmbed = read("features/public-map/public-map-embed.tsx");

test("English homepage exposes every supported English public route", () => {
  assert.match(page, /<HomeBody\s+locale="en"/);
  for (const [key, path] of [
    ["profile", "/en/village-profile"],
    ["destinations", "/en/destinations"],
    ["tourismPackages", "/en/tourism-packages"],
    ["traditionalHouses", "/en/traditional-houses"],
    ["culturalEvents", "/en/cultural-events"],
    ["homestays", "/en/homestays"],
    ["umkm", "/en/local-businesses"],
    ["tourismMap", "/en/tourism-map"],
  ]) {
    assert.match(home, new RegExp(`(?:route|detail)\\("${key}"`));
    assert.equal(getPublicRoute(key, "en"), path);
  }
  // Every link of the shared body is built for the page's own locale.
  assert.match(home, /getPublicRoute\(key, locale\)/);
  assert.doesNotMatch(home, /href="\//);

  for (const prop of [
    "destinations",
    "profile",
    "houses",
    "event",
    "stays",
    "tourPackage",
    "businesses",
    "markers",
  ]) {
    assert.match(page, new RegExp(`\\b${prop}=\\{`));
  }
  assert.match(page, /profileResult\.kind === "ready"/);
});

test("English homepage uses approved English loaders and fail-closed list results", () => {
  for (const loader of [
    "getPublishedEnglishVillageProfile",
    "getPublishedEnglishDestinations",
    "getPublishedEnglishTourismPackages",
    "getPublishedEnglishTraditionalHouses",
    "getPublishedEnglishCulturalEvents",
    "getPublishedEnglishHomestays",
    "getPublishedEnglishUmkms",
    "getPublishedEnglishTourismMapData",
  ]) {
    assert.match(page, new RegExp(loader));
  }

  assert.match(page, /requireEnglishItems/);
  assert.match(page, /PUBLIC_ENGLISH_HOMEPAGE_[A-Z_]+_UNAVAILABLE/);
  assert.doesNotMatch(
    page,
    /getPublished(?:VillageProfile|Destinations|Homestays|Umkms|TraditionalHouses|CulturalEvents)\(/,
  );
  assert.doesNotMatch(page, /\bOfficialContactCta\b/);
  assert.doesNotMatch(page, /\/kontak|\/paket-wisata|Paket Wisata/);
  assert.doesNotMatch(
    page,
    /from\(["'](?:destinations|traditional_houses|cultural_events|homestays|umkms)["']\)/,
  );
});

test("English homepage leads to destinations before the map without full map UI", () => {
  const profilePosition = home.indexOf('id="profil-desa"');
  const mapPosition = home.indexOf('id="peta-wisata"');
  const destinationsPosition = home.indexOf('id="destinasi"');

  assert.ok(profilePosition >= 0);
  assert.ok(destinationsPosition > profilePosition);
  assert.ok(mapPosition > destinationsPosition);
  assert.match(page, /markers=\{tourismMapResult\.markers\}/);
  assert.match(
    home,
    /<PublicMapEmbed markers=\{markers\} locale=\{locale\} \/>/,
  );
  assert.doesNotMatch(
    page,
    /MAP_ACTION|Open the tourism map|PUBLIC_ENGLISH_TOURISM_MAP_PATH/,
  );
  assert.doesNotMatch(
    mapEmbed,
    /selectedCategory|filterPublicMapMarkersByDestinationCategory|visibleItems|countLabel|listTitle|aria-pressed/,
  );
});

test("English public loaders stay inside their approved projection boundary", () => {
  const loaderSources = [
    [
      "features/public-village-profile/english-data.ts",
      "published_english_village_profiles",
    ],
    [
      "features/public-destinations/english-data.ts",
      "published_english_destinations",
    ],
    [
      "features/public-traditional-houses/english-data.ts",
      "published_english_traditional_houses",
    ],
    [
      "features/public-cultural-events/english-data.ts",
      "published_english_cultural_events",
    ],
    [
      "features/public-homestays/english-data.ts",
      "published_english_homestays",
    ],
    ["features/public-umkms/english-data.ts", "published_english_umkms"],
  ];

  for (const [path, projection] of loaderSources) {
    const source = read(path);
    assert.match(source, new RegExp(projection));
    assert.match(source, /server-only|createClient/);
    assert.doesNotMatch(
      source,
      /\.from\(["'](?:village_profiles|village_profile_translations|destinations|destination_translations|traditional_houses|traditional_house_translations|cultural_events|cultural_event_translations|homestays|homestay_translations|umkms|umkm_translations)["']\)/,
    );
  }
});

test("English homepage has no stale foundation copy or Indonesian card fallback", () => {
  for (const staleCopy of [
    "A carefully prepared English starting point",
    "Verified English tourism information is being prepared",
    "Detailed village and tourism content is not shown here",
    "English information status",
  ]) {
    assert.doesNotMatch(
      `${page}\n${dictionary}\n${home}`,
      new RegExp(staleCopy),
    );
  }

  assert.match(page, /title: item\.name/);
  assert.doesNotMatch(page, /tourPackage\.itinerary/);
  assert.doesNotMatch(
    page,
    /Lihat detail|Profil Desa|Destinasi|Rumah Adat|Acara Budaya/,
  );
  // The shared body takes its wording from the dictionary; the one Indonesian
  // pattern only trims a prefix that the section label already states.
  assert.doesNotMatch(
    home.replace("/^Rumah Adat\\s+/i", ""),
    />\s*[A-Z][a-z]+ [a-z]+[^<{]*<\/|Lihat detail|Profil Desa|Rumah Adat/,
  );
});

test("homepage wording comes from the dictionary of its own locale", () => {
  assert.match(page, /dictionary=\{dictionary\}/);
  assert.match(page, /const dictionary = PUBLIC_DICTIONARIES\.en;/);
  assert.match(home, /const copy = dictionary\.home\.explore;/);
});
