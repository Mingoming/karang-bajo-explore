import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const {
  buildPublicMapMarkers,
  filterPublicMapMarkersByDestinationCategory,
  mergeLinkedPublicMapItems,
} = await import("../features/public-map/model.ts");

const destination = {
  id: "d1",
  entityType: "destination",
  title: "Walin Gumi",
  slug: "walin-gumi",
  href: "/destinasi/walin-gumi",
  categorySlug: "budaya",
  categoryName: "Budaya",
  summary: "Ringkasan destinasi",
  latitude: -8.25,
  longitude: 116.4,
  googleMapsUrl: null,
  thumbnailUrl: null,
};
const house = {
  ...destination,
  id: "h1",
  entityType: "traditional-house",
  title: "Walin Gumi (rumah)",
  slug: "waling-gumi",
  href: "/rumah-adat/waling-gumi",
  categorySlug: null,
  categoryName: null,
  latitude: -8.26,
};
const linked = { id: "h1", href: house.href, linkedDestinationId: "d1" };
const unlinked = { ...linked, linkedDestinationId: null };

test("a linked published pair is one location at the destination point with both pages", () => {
  const items = mergeLinkedPublicMapItems([destination, house], [linked]);

  assert.deepEqual(items, [
    { ...destination, traditionalHouseHref: "/rumah-adat/waling-gumi" },
  ]);
  assert.equal(buildPublicMapMarkers(items).length, 1);
  // The category filter keeps matching exactly what it matched before.
  assert.equal(
    filterPublicMapMarkersByDestinationCategory(
      buildPublicMapMarkers(items),
      "budaya",
    )[0].items.length,
    1,
  );
});

test("three linked pairs beside five other places count as eight locations", () => {
  const place = (id, entityType, latitude) => ({
    ...destination,
    id,
    entityType,
    latitude,
  });
  const pairs = [1, 2, 3];
  const items = mergeLinkedPublicMapItems(
    [
      ...pairs.map((n) => place(`d${n}`, "destination", -8 - n / 100)),
      ...pairs.map((n) => place(`h${n}`, "traditional-house", -8.5 - n / 100)),
      ...[4, 5, 6, 7, 8].map((n) => place(`x${n}`, "homestay", -8 - n / 100)),
    ],
    pairs.map((n) => ({
      id: `h${n}`,
      href: `/rumah-adat/h${n}`,
      linkedDestinationId: `d${n}`,
    })),
  );

  assert.equal(items.length, 8);
  assert.equal(buildPublicMapMarkers(items).length, 8);
});

test("the home page groups places by the link, never by name", () => {
  const home = readFileSync("components/public/home-body.tsx", "utf8");
  assert.match(home, /houseDestinationIds\.includes\(item\.id\)/);
  assert.doesNotMatch(home, /houseTitles|has\(item\.name\)/);
});

test("unlinking a house without its own coordinates warns before and after", () => {
  const section = readFileSync(
    "features/traditional-house-links/destination-link-section.tsx",
    "utf8",
  );
  assert.match(section, /const hasOwnPoint = point\(house\) !== null/);
  assert.ok(
    section.indexOf('id="unlink-warning"') < section.indexOf("Lepas hubungan"),
  );
  assert.match(section, /status === "unlinked" && !hasOwnPoint/);
});

test("a linked house without coordinates still gets its page on the destination", () => {
  const items = mergeLinkedPublicMapItems([destination], [linked]);

  assert.equal(items[0].traditionalHouseHref, house.href);
});

test("only the side published in the active language is shown", () => {
  assert.deepEqual(mergeLinkedPublicMapItems([destination], []), [destination]);
  assert.deepEqual(mergeLinkedPublicMapItems([house], [linked]), [house]);
});

test("unlinked entries stay separate, even on identical coordinates", () => {
  const samePoint = { ...house, latitude: destination.latitude };
  const items = mergeLinkedPublicMapItems([destination, samePoint], [unlinked]);
  const markers = buildPublicMapMarkers(items);

  assert.equal(markers.length, 1);
  assert.equal(markers[0].items.length, 2);
  assert.ok(items.every((item) => !item.traditionalHouseHref));
});

const { applyLinkedLocations, queryLinkedLocations } =
  await import("../features/public-content/linked-location.ts");

const ownHouse = {
  id: "h1",
  name: "Waling Gumi",
  summary: "Ringkasan rumah",
  latitude: -8.26,
  longitude: 116.41,
  google_maps_url: "https://maps.google.com/lama",
};

test("a linked house reads only name, point, and Maps from the destination", () => {
  const link = {
    traditional_house_id: "h1",
    destination_id: "d1",
    name: "Walin Gumi",
    latitude: -8.25,
    longitude: 116.4,
    google_maps_url: null,
  };

  assert.deepEqual(applyLinkedLocations([ownHouse], [link]), [
    {
      ...ownHouse,
      destination_id: "d1",
      name: "Walin Gumi",
      latitude: -8.25,
      longitude: 116.4,
      // Never the house's old link; the same coordinate URL the map uses.
      google_maps_url:
        "https://www.google.com/maps/search/?api=1&query=-8.25,116.4",
    },
  ]);
  assert.equal(ownHouse.name, "Waling Gumi");
});

test("without a public destination the house keeps its own values", async () => {
  assert.deepEqual(applyLinkedLocations([ownHouse], []), [ownHouse]);

  const failing = {
    from: () => ({
      select: () => ({
        overrideTypes: async () => ({ data: null, error: { code: "42P01" } }),
      }),
    }),
  };
  assert.deepEqual(await queryLinkedLocations(failing, "id"), []);
});
