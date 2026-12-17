"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type Ref } from "react";

import type { PublicLocale } from "@/lib/i18n/locale";

import { ENGLISH_PUBLIC_MAP_COPY, PUBLIC_MAP_COPY_ID } from "./copy";
import type { PublicMapMarker } from "./model";

/** Holds the space of the map, so the page does not move when it appears. */
function MapFrame({ ref }: Readonly<{ ref?: Ref<HTMLDivElement> }>) {
  return (
    <div
      ref={ref}
      className="relative isolate overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm"
    >
      {/* The map's own class, so page styles size both the same. */}
      <div className="leaflet-container h-[28rem] w-full sm:h-[36rem]" />
    </div>
  );
}

const PublicMapLeaflet = dynamic(() => import("./public-map-leaflet"), {
  loading: () => <MapFrame />,
  ssr: false,
});

type PublicMapEmbedProps = Readonly<{
  markers: PublicMapMarker[];
  locale?: PublicLocale;
}>;

export function PublicMapEmbed({
  markers,
  locale = "id",
}: PublicMapEmbedProps) {
  const copy = locale === "en" ? ENGLISH_PUBLIC_MAP_COPY : PUBLIC_MAP_COPY_ID;
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!frame.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "600px" },
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  if (markers.length === 0) {
    return (
      <div
        role="status"
        className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center"
      >
        <p className="font-serif text-2xl font-bold text-slate-950">
          {copy.emptyTitle}
        </p>
        <p className="mt-3 text-slate-600">{copy.emptyDescription}</p>
      </div>
    );
  }

  return near ? (
    <PublicMapLeaflet markers={markers} copy={copy} />
  ) : (
    <MapFrame ref={frame} />
  );
}
