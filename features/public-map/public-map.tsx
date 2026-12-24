"use client";

import { createContext, useContext, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { PublicLocale } from "@/lib/i18n/locale";

import {
  ENGLISH_PUBLIC_MAP_COPY,
  PUBLIC_MAP_COPY_ID,
  type PublicMapCopy,
} from "./copy";
import type { PublicMapDestinationCategory } from "./data";
import {
  filterPublicMapMarkersByDestinationCategory,
  getPublicMapNavigationUrl,
  type PublicMapItem,
  type PublicMapMarker,
} from "./model";

const PublicMapCopyContext = createContext<PublicMapCopy>(PUBLIC_MAP_COPY_ID);

function PublicMapLoading() {
  const copy = useContext(PublicMapCopyContext);

  return (
    <div
      role="status"
      className="flex min-h-[22rem] items-center justify-center bg-muted p-8 text-center text-muted-foreground sm:min-h-[36rem]"
    >
      {copy.loading}
    </div>
  );
}

const PublicMapLeaflet = dynamic(() => import("./public-map-leaflet"), {
  ssr: false,
  loading: PublicMapLoading,
});

type PublicMapProps = {
  markers: PublicMapMarker[];
  destinationCategories: PublicMapDestinationCategory[];
  locale?: PublicLocale;
};

function getEntityLabel(item: PublicMapItem, copy: PublicMapCopy) {
  switch (item.entityType) {
    case "destination": {
      const label = item.categoryName ?? copy.entityLabels.destination;
      return item.traditionalHouseHref
        ? `${label} · ${copy.entityLabels.traditionalHouse}`
        : label;
    }
    case "traditional-house":
      return copy.entityLabels.traditionalHouse;
    case "homestay":
      return copy.entityLabels.homestay;
    case "umkm":
      return item.categoryName ?? copy.entityLabels.umkm;
    case "cultural-event":
      return copy.entityLabels.culturalEvent;
  }
}

export function PublicMap({
  markers,
  destinationCategories,
  locale = "id",
}: PublicMapProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const copy = locale === "en" ? ENGLISH_PUBLIC_MAP_COPY : PUBLIC_MAP_COPY_ID;

  const visibleMarkers = useMemo(
    () =>
      filterPublicMapMarkersByDestinationCategory(markers, selectedCategory),
    [markers, selectedCategory],
  );

  const visibleItems = useMemo(
    () => visibleMarkers.flatMap((marker) => marker.items),
    [visibleMarkers],
  );

  return (
    <PublicMapCopyContext.Provider value={copy}>
      {destinationCategories.length > 1 ? (
        <div
          role="group"
          aria-label={copy.categoryFilterLabel}
          className="map-filters"
        >
          <Button
            type="button"
            variant={selectedCategory === null ? "default" : "outline"}
            size="lg"
            aria-pressed={selectedCategory === null}
            onClick={() => setSelectedCategory(null)}
          >
            {copy.allCategories}
          </Button>
          {destinationCategories.map((category) => {
            const active = selectedCategory === category.slug;
            return (
              <Button
                key={category.slug}
                type="button"
                variant={active ? "default" : "outline"}
                size="lg"
                aria-pressed={active}
                onClick={() => setSelectedCategory(category.slug)}
              >
                {category.name}
              </Button>
            );
          })}
        </div>
      ) : null}

      {visibleMarkers.length > 0 ? (
        <PublicMapLeaflet markers={visibleMarkers} copy={copy} />
      ) : (
        <div role="status" className="map-empty">
          <h2>{copy.emptyTitle}</h2>
          <p>{copy.emptyDescription}</p>
        </div>
      )}

      <section aria-labelledby="daftar-lokasi-peta" className="map-list">
        <div className="map-list-head">
          <h2 id="daftar-lokasi-peta">{copy.listTitle}</h2>
          <p>{copy.countLabel(visibleItems.length)}</p>
        </div>

        {visibleItems.length > 0 ? (
          <ul>
            {visibleItems.map((item) => (
              <li key={`${item.entityType}:${item.id}`}>
                <p>{getEntityLabel(item, copy)}</p>
                <h3>{item.title}</h3>
                {item.summary ? <p>{item.summary}</p> : null}
                <div className="map-actions">
                  <Button asChild variant="outline" size="lg">
                    <Link href={item.href}>
                      {copy.detailsAction}
                      <span className="sr-only">: {item.title}</span>
                    </Link>
                  </Button>
                  {item.traditionalHouseHref ? (
                    <Button asChild variant="outline" size="lg">
                      <Link href={item.traditionalHouseHref}>
                        {copy.traditionalHouseAction}
                        <span className="sr-only">: {item.title}</span>
                      </Link>
                    </Button>
                  ) : null}
                  <Button asChild variant="link" className="px-0 font-bold">
                    <a
                      href={getPublicMapNavigationUrl(item)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {copy.mapsAction}
                      <span className="sr-only">
                        {" "}
                        {item.title}, {copy.newTab}
                      </span>
                    </a>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>{copy.noListItems}</p>
        )}
      </section>
    </PublicMapCopyContext.Provider>
  );
}
