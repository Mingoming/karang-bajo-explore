import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";

import { PUBLIC_DICTIONARIES } from "../lib/i18n/dictionaries.ts";
import {
  isPublicNavigationItemActive,
  getGuideNavigation,
  PUBLIC_NAVIGATION,
} from "../config/public-navigation.ts";
const read = (path) => readFileSync(path, "utf8");
const page = read("app/(public)/page.tsx");
const home = read("components/public/home-body.tsx");
const styles = read("components/public/explore.module.css");
const layout = read("app/(public)/layout.tsx");
const shell = read("components/public/public-shell.tsx");
const rootLayout = read("app/layout.tsx");
const globalStyles = read("app/globals.css");
const header = read("components/public/public-header.tsx");
const languageSwitcher = read("components/public/language-switcher.tsx");
const mobileNavigation = read("components/public/public-mobile-navigation.tsx");
const footer = read("components/public/public-footer.tsx");
const publicSources = [
  page,
  home,
  layout,
  shell,
  header,
  mobileNavigation,
  footer,
].join("\n");

test("homepage is owned by the public route group", () => {
  assert.match(page, /export default (?:async )?function HomePage/);
  assert.equal(existsSync("app/page.tsx"), false);
});

test("public layout provides header, main landmark, footer, and skip link", () => {
  assert.match(layout, /<PublicShell locale="id">/);
  assert.match(shell, /<PublicHeader locale={locale} dictionary={dictionary}/);
  assert.match(shell, /<main[\s\S]*?id={mainContentId}/);
  assert.match(shell, /<PublicFooter/);
  assert.match(shell, /dictionary\.shell\.skipLink/);
  assert.match(shell, /locale === "id" \? "konten-utama" : "main-content"/);
});

test("public navigation exposes the approved foundation labels", () => {
  assert.deepEqual(
    PUBLIC_NAVIGATION.map(({ label }) => label),
    [
      "Beranda",
      "Profil Desa",
      "Destinasi",
      "Paket Wisata",
      "Homestay",
      "UMKM",
      "Rumah Adat",
      "Acara Budaya",
      "Peta Wisata",
      "Kontak",
    ],
  );
});

test("homepage presentation has exactly one primary heading", () => {
  assert.equal([page, home].join("\n").match(/<h1\b/g)?.length, 1);
});

test("homepage only links to and shows populated collections", () => {
  assert.match(page, /<HomeBody[\s\S]*?locale="id"/);
  // The hero offers the destination list only when there is one.
  assert.match(
    home,
    /\{destinations\.length > 0 && \(\s*<Link href=\{route\("destinations"\)\}/,
  );
  for (const [sectionId, condition] of [
    ["profil-desa", "profile &&"],
    ["destinasi", "places.length > 0 &&"],
    ["acara-budaya", "event &&"],
    ["rumah-adat", "houses.length > 0 &&"],
    ["homestay", "stays.length > 0 &&"],
    ["paket-wisata", "tourPackage &&"],
    ["umkm", "businesses.length > 0 &&"],
    ["peta-wisata", "markers.length > 0 &&"],
  ]) {
    const position = home.indexOf(`id="${sectionId}"`);
    assert.ok(position > 0, sectionId);
    assert.ok(
      home.slice(position - 120, position).includes(`{${condition} (`),
      `${sectionId} must be conditional`,
    );
  }
  assert.doesNotMatch(home, /blur-3xl/);
  assert.match(home, /kampung-adat-karang-bajo/);
});

test("homepage category links use the filter each destination list reads", () => {
  for (const [file, list, param] of [
    ["app/(public)/page.tsx", "app/(public)/destinasi/page.tsx", "kategori"],
    ["app/en/page.tsx", "app/en/destinations/page.tsx", "category"],
  ]) {
    assert.match(read(file), new RegExp(`categoryParam="${param}"`));
    assert.match(read(list), new RegExp(`query\\.${param}`));
  }
  assert.match(home, /\?\$\{categoryParam\}=\$\{encodeURIComponent/);
});

test("homepage leads to destinations before the embedded map", () => {
  const profilePosition = home.indexOf('id="profil-desa"');
  const mapPosition = home.indexOf('id="peta-wisata"');
  const destinationsPosition = home.indexOf('id="destinasi"');

  assert.ok(profilePosition >= 0);
  assert.ok(destinationsPosition > profilePosition);
  assert.ok(mapPosition > destinationsPosition);
  assert.match(page, /getPublishedPublicMapData\(\)/);
  assert.match(page, /markers=\{tourismMap\.markers\}/);
  assert.match(
    home,
    /<PublicMapEmbed markers=\{markers\} locale=\{locale\} \/>/,
  );
  // Map links go through the route manifest, never a hard-coded path.
  assert.match(home, /route\("tourismMap"\)/);
  assert.doesNotMatch(home, /"\/peta-wisata"|"\/en\/tourism-map"/);
});

test("public presentation imports neither admin code nor service-role configuration", () => {
  assert.doesNotMatch(
    publicSources,
    /@\/components\/admin|@\/features\/.*actions/,
  );
  assert.doesNotMatch(publicSources, /SERVICE_ROLE|service-role|service_role/i);
});

test("both menus keep every route once with the same priority destinations", () => {
  for (const locale of ["id", "en"]) {
    const dictionary = PUBLIC_DICTIONARIES[locale];
    const { home, priority, groups } = getGuideNavigation(locale, dictionary);
    assert.deepEqual(
      priority.map((i) => i.key),
      ["destinations", "tourismMap", "contact"],
    );
    const items = [
      ...home,
      ...priority,
      ...groups.flatMap((group) => group.items),
    ];
    assert.deepEqual(
      items.map((i) => i.key).sort(),
      PUBLIC_NAVIGATION.map((i) => i.key).sort(),
    );
    for (const item of items)
      assert.equal(item.href.startsWith("/en"), locale === "en");
  }
  const desktop = read("components/public/public-navigation-links.tsx");
  for (const menu of [desktop, mobileNavigation])
    assert.match(menu, /getGuideNavigation\(locale, dictionary\)/);
  assert.match(desktop, /<NavigationMenuTrigger\b/);
  // Both halves of the priority list are rendered, so no route is lost.
  assert.match(desktop, /priority\.slice\(0, 1\)/);
  assert.match(desktop, /priority\.slice\(1\)/);
  assert.match(desktop, /<NavigationMenuContent>/);
  assert.match(mobileNavigation, /<SheetClose asChild>/);
  assert.match(mobileNavigation, /labels\.closeButton/);
});

test("hero opens the destination list and map in the active language", () => {
  assert.match(
    home,
    /const route = \(key: PublicRouteKey\) => getPublicRoute\(key, locale\)/,
  );
  assert.match(
    home,
    /href=\{route\("destinations"\)\}[^>]*>\s*\{copy\.heroPrimary\}/,
  );
  assert.match(
    home,
    /href=\{route\("tourismMap"\)\}[^>]*>\s*\{copy\.heroSecondary\}/,
  );
  assert.equal(
    PUBLIC_DICTIONARIES.id.home.explore.heroSecondary,
    "Buka peta wisata",
  );
  assert.equal(
    PUBLIC_DICTIONARIES.en.home.explore.heroSecondary,
    "Open the tourism map",
  );
  // The hero fee comes from the admin and leads to the page with its notes.
  assert.match(
    home,
    /leadFee && \(\s*<Link\s+href=\{detail\("destinations", lead\.slug\)\}/,
  );
});

test("missing photos and fees have a fallback in both languages", () => {
  const parts = read("components/public/page-parts.tsx");
  assert.match(home, /\{lead && \(\s*<div className=\{styles\.heroPhoto\}>/);
  assert.match(parts, /\{photo\.media && \(/);
  assert.match(
    read("components/public/photo-frame.tsx"),
    /src=\{\s*photo \? [^\n]+ : null\s*\}/,
  );
  assert.match(
    read("components/public/destination-image.tsx"),
    /\{src \? \([\s\S]*\) : \([\s\S]*Karang Bajo Explore/,
  );
  for (const [file, fallback] of [
    [
      "app/(public)/destinasi/[slug]/page.tsx",
      /price \?\?\s*destination\.priceNote \?\?\s*"Informasi biaya belum tersedia/,
    ],
    [
      "app/en/destinations/[slug]/page.tsx",
      /price \?\?\s*destination\.priceNote \?\?[\s\S]{0,60}entranceFeeUnavailable/,
    ],
  ]) {
    assert.match(read(file), /media: destination\.primaryImage/);
    assert.match(read(file), fallback);
  }
});

test("sample price and unlicensed photo labels stay out of the source", () => {
  for (const folder of ["app", "components/public", "lib/i18n"])
    for (const file of readdirSync(folder, { recursive: true }))
      if (/\.tsx?$/.test(String(file)))
        assert.doesNotMatch(
          read(`${folder}/${file}`),
          /40[.,]000|belum berizin|belum terverifikasi|not yet licensed/,
          String(file),
        );
});

test("public actions and coordinates use shadcn primitives", () => {
  const location = read("components/public/destination-location-summary.tsx");
  assert.match(
    read("components/public/pill.ts"),
    /import \{ buttonVariants \} from "@\/components\/ui\/button"[\s\S]*buttonVariants\(\{\s*size: "lg"/,
  );
  for (const source of [home, location])
    assert.match(source, /className=\{pill\(\)\}/);
  // No page styles a button by hand around the shared primitive.
  for (const folder of ["app", "components/public", "features"])
    for (const file of readdirSync(folder, { recursive: true }))
      if (String(file).endsWith(".tsx"))
        assert.doesNotMatch(
          read(`${folder}/${file}`),
          /styles\.pill\b/,
          String(file),
        );
  assert.match(location, /<CollapsibleTrigger asChild>/);
  assert.match(location, /<CollapsibleContent>/);
  assert.doesNotMatch(location, /<details/);
});

test("shared header keeps a complete wordmark, desktop links and one language control", () => {
  assert.equal(header.match(/<LanguageSwitcher\b/g)?.length, 1);
  assert.doesNotMatch(mobileNavigation, /LanguageSwitcher/);
  const brand = read("components/public/public-brand.tsx");
  assert.match(header, /<PublicBrand locale=\{locale\} \/>/);
  // The logo links home and gives the link its accessible name.
  assert.match(brand, /href=\{getPublicRoute\("home", locale\)/);
  assert.match(brand, /alt=\{SITE_CONFIG\.name\}/);
  assert.doesNotMatch(brand, /aria-label/);
  for (const [, path] of brand.matchAll(/"(\/images\/logo\/[^"]+)"/g))
    assert.match(read(`public${path}`), /^<svg /);
  assert.doesNotMatch(header + brand, /truncate|1600px/);
  // Exactly one of the two menus shows at any width.
  assert.match(header, /styles\.links[\s\S]*<PublicNavigationLinks/);
  assert.match(mobileNavigation, /className=\{styles\.menu\}/);
  const [base, wide] = styles.split("@media (min-width: 1200px) {");
  assert.match(base, /\.links \{\s*display: none;/);
  assert.match(wide, /\.links \{\s*display: block;/);
  assert.match(wide, /\.menu \{\s*display: none;/);
  assert.match(mobileNavigation, /<SheetTrigger asChild>/);
  assert.match(languageSwitcher, /aria-label=\{currentLabel\}/);
  assert.match(languageSwitcher, /aria-label=\{targetLabel\}/);
  assert.match(languageSwitcher, /<DialogTrigger asChild>/);
  assert.match(languageSwitcher, /targetLocale\.toUpperCase\(\)/);
  assert.match(languageSwitcher, /locale\.toUpperCase\(\)/);
});

test("public foundation presentation has no migration dependency", () => {
  assert.doesNotMatch(publicSources, /supabase[\\/]migrations|\.sql["']/);
});

test("public shell reserves viewport space and footer copyright meets contrast", () => {
  assert.match(
    shell,
    /className=\{`\$\{publicFonts\} flex min-h-screen min-w-0 flex-col\b/,
  );
  assert.match(shell, /className="[^"]*\bmin-h-screen\b[^"]*\bflex-1\b/);

  // Footer text: sand at 70% over the deep green has to reach 4.5:1.
  const hex = (name) =>
    styles
      .match(new RegExp(`--${name}: #([0-9a-f]{6})`))[1]
      .match(/../g)
      .map((part) => Number.parseInt(part, 16));
  const alpha = Number(
    styles.match(/--faint: rgb\(244 239 228 \/ ([\d.]+)\)/)[1],
  );
  const luminance = (rgb) =>
    rgb
      .map((value) => value / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const deep = hex("deep");
  const text = hex("sand").map((v, i) => v * alpha + deep[i] * (1 - alpha));
  const contrast = (luminance(text) + 0.05) / (luminance(deep) + 0.05);
  assert.ok(contrast >= 4.5, `footer contrast is ${contrast.toFixed(2)}`);
  assert.match(
    styles,
    /\.footer \{[^}]*background: var\(--deep\);\s*color: var\(--faint\);/,
  );
});

test("root layout declares the configured smooth scroll behavior", () => {
  assert.match(globalStyles, /scroll-behavior:\s*smooth/);
  assert.match(rootLayout, /data-scroll-behavior="smooth"/);
});

test("mobile navigation scrolls within the viewport above isolated Leaflet panes", () => {
  assert.match(mobileNavigation, /max-h-dvh/);
  assert.match(mobileNavigation, /overflow-y-auto/);
  assert.match(mobileNavigation, /scroll-py-3/);
  assert.match(
    read("features/public-map/public-map-leaflet.tsx"),
    /className="relative isolate overflow-hidden/,
  );
});

test("homepage filters footer navigation against rendered collections in each locale", () => {
  const css = styles;
  assert.match(footer, /data-route=\{item.key\}/);
  for (const { key } of PUBLIC_NAVIGATION) {
    if (key !== "contact" && key !== "home")
      assert.ok(css.includes(`[data-route="${key}"]`));
  }
  assert.match(css, /:has\(> main \.hero\)/);
});

test("only the matching navigation item is active on nested English routes", () => {
  const { home, priority, groups } = getGuideNavigation(
    "en",
    PUBLIC_DICTIONARIES.en,
  );
  const nav = [...home, ...priority, ...groups.flatMap((group) => group.items)];
  for (const [path, key] of [
    ["/en", "home"],
    ["/en/tourism-map", "tourismMap"],
    ["/en/destinations/kampung-adat-karang-bajo", "destinations"],
  ]) {
    assert.deepEqual(
      nav
        .filter((item) => isPublicNavigationItemActive(path, item.href))
        .map((item) => item.key),
      [key],
    );
  }
});

test("public calls to action use words, not decorative arrows", () => {
  const arrows = /[↗→]|&rarr;|ArrowUpRight|ArrowRight/;
  for (const folder of ["app", "components/public", "features/public-map"]) {
    for (const file of readdirSync(folder, { recursive: true })) {
      if (!String(file).endsWith(".tsx")) continue;
      assert.doesNotMatch(read(`${folder}/${file}`), arrows, String(file));
    }
  }
});

test("WhatsApp shortcut respects the safe area on 404 pages too", () => {
  assert.match(
    read("features/official-contact/official-whatsapp-floating.tsx"),
    /safe-area-inset-right[\s\S]*safe-area-inset-bottom/,
  );
  // Both 404 pages sit in the shared shell, which renders the shortcut once.
  assert.equal(shell.match(/<OfficialWhatsappFloating\b/g)?.length, 1);
  for (const page of ["app/not-found.tsx", "app/en/not-found.tsx"])
    assert.match(read(page), /<PublicShell\s+locale=/);
});
