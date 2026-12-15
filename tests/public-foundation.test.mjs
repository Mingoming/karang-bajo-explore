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
  const hero = read("components/public/public-hero.tsx");
  assert.equal([page, hero].join("\n").match(/<h1\b/g)?.length, 1);
});

test("homepage uses a single destination action and only populated collections", () => {
  assert.match(page, /<PublicHero[\s\S]*?locale="id"/);
  for (const sectionId of [
    "profil-desa",
    "destinasi",
    "paket-wisata",
    "homestay",
    "umkm",
    "budaya",
    "peta-wisata",
  ]) {
    assert.match(page, new RegExp(`id="${sectionId}"`));
  }
  const hero = read("components/public/public-hero.tsx");
  assert.match(hero, /destinations\.length > 0/);
  assert.match(hero, /getPublicRoute\("destinations", locale\)/);
  assert.doesNotMatch(hero, /secondaryAction|blur-3xl/);
  assert.match(
    read("components/public/guide-links.tsx"),
    /if \(!items.length\) return null/,
  );
  assert.match(hero, /kampung-adat-karang-bajo/);
});

test("homepage leads to destinations before the embedded map without a duplicate CTA", () => {
  const profilePosition = page.indexOf('id="profil-desa"');
  const mapPosition = page.indexOf('id="peta-wisata"');
  const destinationsPosition = page.indexOf('id="destinasi"');

  assert.ok(profilePosition >= 0);
  assert.ok(destinationsPosition > profilePosition);
  assert.ok(mapPosition > destinationsPosition);
  assert.match(page, /getPublishedPublicMapData\(\)/);
  assert.match(
    page,
    /<PublicMapEmbed[\s\S]*markers=\{tourismMap\.markers\}[\s\S]*locale="id" \/>/,
  );
  assert.doesNotMatch(page, /href="\/peta-wisata"|Buka peta wisata/);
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
  assert.match(desktop, /<NavigationMenuTrigger>/);
  assert.match(desktop, /<NavigationMenuContent>/);
  assert.match(mobileNavigation, /<SheetClose asChild>/);
  assert.match(mobileNavigation, /labels\.closeButton/);
});

test("hero opens the destination list and map in the active language", () => {
  const hero = read("components/public/public-hero.tsx");
  assert.match(hero, /getPublicRoute\("destinations", locale\)/);
  assert.match(hero, /getPublicRoute\("tourismMap", locale\)/);
  assert.match(hero, /<Link href=\{destinationsHref\}>\{copy\.primaryAction\}/);
  assert.match(hero, /<Link href=\{mapHref\}>\{copy\.mapAction\}/);
  assert.equal(PUBLIC_DICTIONARIES.id.home.hero.mapAction, "Lihat peta");
  assert.equal(PUBLIC_DICTIONARIES.en.home.hero.mapAction, "View map");
  // Fees belong to the destination page, next to their notes.
  assert.doesNotMatch(hero, /entranceFee|formatDestinationPrice/);
});

test("missing photos and fees have a fallback in both languages", () => {
  assert.match(
    read("components/public/public-hero.tsx"),
    /primaryImage\?\.signedUrl/,
  );
  assert.match(
    read("components/public/destination-places.tsx"),
    /item\.primaryImage\?\.signedUrl && \(/,
  );
  for (const [file, fallback] of [
    [
      "app/(public)/destinasi/[slug]/page.tsx",
      /Informasi biaya belum tersedia/,
    ],
    ["app/en/destinations/[slug]/page.tsx", /entranceFeeUnavailable/],
  ]) {
    assert.match(read(file), /image\?\.signedUrl && \(/);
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

test("guide actions and coordinates use shadcn primitives", () => {
  const location = read("components/public/destination-location-summary.tsx");
  for (const source of [read("components/public/public-hero.tsx"), location])
    assert.match(source, /<Button asChild size="lg"/);
  assert.match(location, /<CollapsibleTrigger asChild>/);
  assert.match(location, /<CollapsibleContent>/);
  assert.doesNotMatch(location, /<details/);
});

test("shared header keeps a complete wordmark, desktop links and one language control", () => {
  assert.equal(header.match(/<LanguageSwitcher\b/g)?.length, 1);
  assert.doesNotMatch(mobileNavigation, /LanguageSwitcher/);
  assert.match(header, />\s*Karang Bajo Explore\s*<\/Link>/);
  assert.doesNotMatch(header, /truncate|1600px/);
  assert.match(header, /hidden lg:block[\s\S]*<PublicNavigationLinks/);
  assert.match(mobileNavigation, /lg:hidden/);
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

  assert.match(footer, /pt-6\b[^"]*text-sm text-white\/70/);
  assert.doesNotMatch(footer, /pt-6 text-sm text-slate-500/);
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
  const css = read("components/public/guide.module.css");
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
  for (const page of ["app/not-found.tsx", "app/en/not-found.tsx"])
    assert.match(read(page), /<OfficialWhatsappFloating/);
});
